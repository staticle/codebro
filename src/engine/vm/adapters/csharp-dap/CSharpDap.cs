// CSharpDap.cs - in-guest Debug Adapter Protocol server for C# on Mono.
//
// The adapter runs on the guest's Mono runtime and debugs another Mono
// process through the soft debugger (SDB, Mono.Debugger.Soft). Everything -
// the debuggee, this adapter and the SDB connection over loopback TCP - runs
// inside the unkernel guest; nothing is bridged to the host.
//
// DAP arrives on stdin/stdout with Content-Length framing. Requests are
// handled on the main thread, SDB events on a second thread: while the
// debuggee runs that thread blocks in GetNextEventSet(); when it stops, it
// publishes the stopped thread/frames, sends the DAP `stopped` event and
// waits until a resume request arrives. Requests that inspect a paused
// program (stackTrace, scopes, variables, evaluate) run on the main thread
// while the event thread waits, so the two never talk to SDB at once.

using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using Mono.Debugger.Soft;
using StackFrame = Mono.Debugger.Soft.StackFrame;

namespace Codebro.CSharpDap {

/** Entry point: speaks DAP on stdin/stdout for the whole process lifetime. */
static class Program {
  public static int Main(string[] args) {
    return new DapServer().Run();
  }
}

/* ================================ JSON ================================ */

/**
 * The small JSON subset DAP needs: objects, arrays, strings, numbers,
 * booleans and null. Objects become Dictionary<string, object>, arrays
 * List<object>, integral numbers long and fractional ones double.
 */
static class Json {
  public static object Parse(string text) {
    var parser = new Parser(text);
    object value = parser.ParseValue();
    parser.SkipWhitespace();
    if (!parser.AtEnd) throw new FormatException("Trailing characters after the JSON value");
    return value;
  }

  public static string Stringify(object value) {
    var builder = new StringBuilder();
    Write(builder, value);
    return builder.ToString();
  }

  private static void Write(StringBuilder builder, object value) {
    if (value == null) {
      builder.Append("null");
      return;
    }
    var text = value as string;
    if (text != null) {
      WriteString(builder, text);
      return;
    }
    if (value is bool) {
      builder.Append((bool) value ? "true" : "false");
      return;
    }
    if (value is int || value is long || value is short || value is byte || value is uint) {
      builder.Append(Convert.ToString(value, CultureInfo.InvariantCulture));
      return;
    }
    if (value is double) {
      builder.Append(((double) value).ToString("R", CultureInfo.InvariantCulture));
      return;
    }
    if (value is float) {
      builder.Append(((float) value).ToString("R", CultureInfo.InvariantCulture));
      return;
    }
    var map = value as IDictionary<string, object>;
    if (map != null) {
      builder.Append('{');
      bool first = true;
      foreach (var pair in map) {
        if (!first) builder.Append(',');
        first = false;
        WriteString(builder, pair.Key);
        builder.Append(':');
        Write(builder, pair.Value);
      }
      builder.Append('}');
      return;
    }
    var list = value as IEnumerable;
    if (list != null) {
      builder.Append('[');
      bool first = true;
      foreach (var item in list) {
        if (!first) builder.Append(',');
        first = false;
        Write(builder, item);
      }
      builder.Append(']');
      return;
    }
    WriteString(builder, Convert.ToString(value, CultureInfo.InvariantCulture));
  }

  private static void WriteString(StringBuilder builder, string text) {
    builder.Append('"');
    foreach (char c in text) {
      switch (c) {
        case '"': builder.Append("\\\""); break;
        case '\\': builder.Append("\\\\"); break;
        case '\b': builder.Append("\\b"); break;
        case '\f': builder.Append("\\f"); break;
        case '\n': builder.Append("\\n"); break;
        case '\r': builder.Append("\\r"); break;
        case '\t': builder.Append("\\t"); break;
        default:
          if (c < 0x20) builder.Append("\\u").Append(((int) c).ToString("x4"));
          else builder.Append(c);
          break;
      }
    }
    builder.Append('"');
  }

  private sealed class Parser {
    private readonly string text;
    private int position;

    public Parser(string text) {
      this.text = text;
    }

    public bool AtEnd {
      get { return position >= text.Length; }
    }

    public void SkipWhitespace() {
      while (position < text.Length && char.IsWhiteSpace(text[position])) position++;
    }

    public object ParseValue() {
      SkipWhitespace();
      if (AtEnd) throw new FormatException("Unexpected end of JSON");
      char c = text[position];
      switch (c) {
        case '{': return ParseObject();
        case '[': return ParseArray();
        case '"': return ParseString();
        case 't': Expect("true"); return true;
        case 'f': Expect("false"); return false;
        case 'n': Expect("null"); return null;
        default: return ParseNumber();
      }
    }

    private Dictionary<string, object> ParseObject() {
      var result = new Dictionary<string, object>();
      position++; // {
      SkipWhitespace();
      if (!AtEnd && text[position] == '}') { position++; return result; }
      while (true) {
        SkipWhitespace();
        if (AtEnd || text[position] != '"') throw new FormatException("Expected an object key");
        string key = ParseString();
        SkipWhitespace();
        if (AtEnd || text[position] != ':') throw new FormatException("Expected ':'");
        position++;
        result[key] = ParseValue();
        SkipWhitespace();
        if (AtEnd) throw new FormatException("Unterminated object");
        if (text[position] == ',') { position++; continue; }
        if (text[position] == '}') { position++; return result; }
        throw new FormatException("Expected ',' or '}'");
      }
    }

    private List<object> ParseArray() {
      var result = new List<object>();
      position++; // [
      SkipWhitespace();
      if (!AtEnd && text[position] == ']') { position++; return result; }
      while (true) {
        result.Add(ParseValue());
        SkipWhitespace();
        if (AtEnd) throw new FormatException("Unterminated array");
        if (text[position] == ',') { position++; continue; }
        if (text[position] == ']') { position++; return result; }
        throw new FormatException("Expected ',' or ']'");
      }
    }

    private string ParseString() {
      var builder = new StringBuilder();
      position++; // opening quote
      while (true) {
        if (AtEnd) throw new FormatException("Unterminated string");
        char c = text[position++];
        if (c == '"') return builder.ToString();
        if (c != '\\') { builder.Append(c); continue; }
        if (AtEnd) throw new FormatException("Unterminated escape");
        char escape = text[position++];
        switch (escape) {
          case '"': builder.Append('"'); break;
          case '\\': builder.Append('\\'); break;
          case '/': builder.Append('/'); break;
          case 'b': builder.Append('\b'); break;
          case 'f': builder.Append('\f'); break;
          case 'n': builder.Append('\n'); break;
          case 'r': builder.Append('\r'); break;
          case 't': builder.Append('\t'); break;
          case 'u':
            if (position + 4 > text.Length) throw new FormatException("Bad unicode escape");
            builder.Append((char) int.Parse(text.Substring(position, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
            position += 4;
            break;
          default: throw new FormatException("Unknown escape \\" + escape);
        }
      }
    }

    private object ParseNumber() {
      int start = position;
      while (position < text.Length && "+-0123456789.eE".IndexOf(text[position]) >= 0) position++;
      string literal = text.Substring(start, position - start);
      long integral;
      if (literal.IndexOf('.') < 0 && literal.IndexOf('e') < 0 && literal.IndexOf('E') < 0 &&
          long.TryParse(literal, NumberStyles.Integer, CultureInfo.InvariantCulture, out integral)) {
        return integral;
      }
      return double.Parse(literal, CultureInfo.InvariantCulture);
    }

    private void Expect(string word) {
      if (string.CompareOrdinal(text, position, word, 0, word.Length) != 0) {
        throw new FormatException("Expected " + word);
      }
      position += word.Length;
    }
  }
}

/* ============================ DAP plumbing ============================ */

/** Builds a JSON object from alternating key/value arguments. */
static class Dap {
  public static Dictionary<string, object> Obj(params object[] pairs) {
    var map = new Dictionary<string, object>();
    for (int i = 0; i + 1 < pairs.Length; i += 2) map[(string) pairs[i]] = pairs[i + 1];
    return map;
  }
}

/** One parsed DAP request. */
sealed class DapRequest {
  public long Seq;
  public string Command;
  public Dictionary<string, object> Arguments;

  public static DapRequest From(Dictionary<string, object> message) {
    var request = new DapRequest();
    request.Seq = ToLong(message, "seq");
    request.Command = message.ContainsKey("command") ? message["command"] as string : null;
    object arguments;
    request.Arguments = message.TryGetValue("arguments", out arguments)
      ? arguments as Dictionary<string, object> ?? new Dictionary<string, object>()
      : new Dictionary<string, object>();
    return request;
  }

  public static long ToLong(Dictionary<string, object> map, string key) {
    object value;
    if (!map.TryGetValue(key, out value) || value == null) return 0;
    if (value is long) return (long) value;
    if (value is double) return (long) (double) value;
    if (value is int) return (int) value;
    return 0;
  }

  public static long ToLong(object value) {
    if (value is long) return (long) value;
    if (value is int) return (int) value;
    if (value is double) return (long) (double) value;
    return 0;
  }
}

/* ============================= the server ============================= */

sealed class DapServer {
  /** Variables references start here; frame ids are small and separate. */
  private const int ReferenceBase = 100000;
  private const int MaxChildren = 200;
  private const int MaxText = 400;

  private readonly object outputLock = new object();
  private readonly Stream output;
  private long sequence;

  private readonly object vmLock = new object();
  private VirtualMachine vm;

  private readonly ManualResetEventSlim configured = new ManualResetEventSlim(false);
  private readonly ManualResetEventSlim resumeSignal = new ManualResetEventSlim(false);

  private volatile bool shuttingDown;
  private volatile bool paused;
  /** True when the event thread published the stop and waits for the resume signal. */
  private volatile bool eventStop;
  private bool vmTerminated;
  private string pendingResume;

  private ThreadMirror stoppedThread;
  private StackFrame[] stoppedFrames = new StackFrame[0];
  private StepEventRequest stepRequest;
  private string lastStopKey;
  private string lastStepAction;
  private int stepSkips;

  private readonly Dictionary<int, object> references = new Dictionary<int, object>();
  private int nextReference = ReferenceBase;

  private readonly Dictionary<string, List<int>> breakpointLines = new Dictionary<string, List<int>>();
  private readonly Dictionary<string, TypeLoadEventRequest> typeRequests = new Dictionary<string, TypeLoadEventRequest>();
  private readonly List<TypeMirror> loadedTypes = new List<TypeMirror>();
  private readonly HashSet<string> loadedTypeKeys = new HashSet<string>();
  private readonly HashSet<string> loadedFiles = new HashSet<string>();

  public DapServer() {
    output = Console.OpenStandardOutput();
  }

  /* ------------------------------ main loop ------------------------------ */

  public int Run() {
    Stream input = new BufferedStream(Console.OpenStandardInput(), 16384);
    while (!shuttingDown) {
      string header = ReadHeader(input);
      if (header == null) break;
      int length = ContentLength(header);
      if (length < 0) continue;
      byte[] body = ReadExactly(input, length);
      if (body == null) break;
      Dictionary<string, object> message;
      try {
        message = Json.Parse(Encoding.UTF8.GetString(body)) as Dictionary<string, object>;
      } catch (Exception error) {
        Log("dropped an unparseable DAP message: " + error.Message);
        continue;
      }
      if (message == null) continue;
      var request = DapRequest.From(message);
      try {
        Dispatch(request);
      } catch (Exception error) {
        Log("request '" + request.Command + "' failed: " + error);
        RespondError(request, error.Message);
      }
    }
    Cleanup();
    return 0;
  }

  private static string ReadHeader(Stream input) {
    var buffer = new List<byte>();
    while (true) {
      int b = input.ReadByte();
      if (b < 0) return buffer.Count == 0 ? null : Encoding.ASCII.GetString(buffer.ToArray());
      buffer.Add((byte) b);
      int n = buffer.Count;
      if (n >= 4 && buffer[n - 4] == 13 && buffer[n - 3] == 10 && buffer[n - 2] == 13 && buffer[n - 1] == 10) {
        return Encoding.ASCII.GetString(buffer.ToArray(), 0, n - 4);
      }
    }
  }

  private static int ContentLength(string header) {
    foreach (string line in header.Split('\n')) {
      string trimmed = line.Trim();
      int colon = trimmed.IndexOf(':');
      if (colon <= 0) continue;
      if (!trimmed.Substring(0, colon).Trim().Equals("Content-Length", StringComparison.OrdinalIgnoreCase)) continue;
      int length;
      if (int.TryParse(trimmed.Substring(colon + 1).Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out length)) {
        return length;
      }
    }
    return -1;
  }

  private static byte[] ReadExactly(Stream input, int length) {
    var buffer = new byte[length];
    int offset = 0;
    while (offset < length) {
      int read = input.Read(buffer, offset, length - offset);
      if (read <= 0) return null;
      offset += read;
    }
    return buffer;
  }

  /* ------------------------------ transport ------------------------------ */

  private void Send(Dictionary<string, object> message) {
    message["seq"] = ++sequence;
    byte[] body = Encoding.UTF8.GetBytes(Json.Stringify(message));
    byte[] header = Encoding.ASCII.GetBytes("Content-Length: " + body.Length + "\r\n\r\n");
    lock (outputLock) {
      output.Write(header, 0, header.Length);
      output.Write(body, 0, body.Length);
      output.Flush();
    }
  }

  private void Respond(DapRequest request, object body) {
    var message = Dap.Obj("type", "response", "request_seq", request.Seq, "success", true, "command", request.Command);
    if (body != null) message["body"] = body;
    Send(message);
  }

  private void RespondError(DapRequest request, string message) {
    Send(Dap.Obj(
      "type", "response", "request_seq", request.Seq, "success", false,
      "command", request.Command, "message", message ?? "request failed"));
  }

  private void SendEvent(string name, object body) {
    var message = Dap.Obj("type", "event", "event", name);
    if (body != null) message["body"] = body;
    Send(message);
  }

  private void SendOutput(string category, string text) {
    SendEvent("output", Dap.Obj("category", category, "output", text));
  }

  private static void Log(string message) {
    try {
      Console.Error.WriteLine("[csharp-dap] " + message);
      Console.Error.Flush();
    } catch {
      // stderr may be gone while shutting down.
    }
  }

  /* ------------------------------ dispatch ------------------------------ */

  private void Dispatch(DapRequest request) {
    switch (request.Command) {
      case "initialize": Respond(request, Capabilities()); break;
      case "launch": HandleLaunch(request); break;
      case "configurationDone": HandleConfigurationDone(request); break;
      case "setBreakpoints": HandleSetBreakpoints(request); break;
      case "setExceptionBreakpoints": Respond(request, null); break;
      case "threads": Respond(request, HandleThreads()); break;
      case "stackTrace": Respond(request, HandleStackTrace(request)); break;
      case "scopes": Respond(request, HandleScopes(request)); break;
      case "variables": Respond(request, HandleVariables(request)); break;
      case "evaluate": Respond(request, HandleEvaluate(request)); break;
      case "continue":
      case "next":
      case "stepIn":
      case "stepOut":
        HandleResume(request);
        break;
      case "pause": HandlePause(request); break;
      case "disconnect":
      case "terminate":
        HandleDisconnect(request);
        break;
      default:
        // Unknown requests (source, setVariable, ...) are answered so the
        // client never hangs; unsupported features simply return no body.
        Respond(request, null);
        break;
    }
  }

  private static Dictionary<string, object> Capabilities() {
    return Dap.Obj(
      "supportsConfigurationDoneRequest", true,
      "supportsEvaluateForHovers", true,
      "supportsTerminateRequest", true,
      "supportsSingleThreadExecutionRequests", false,
      "exceptionBreakpointFilters", new object[0]);
  }

  /* ------------------------------- launch ------------------------------- */

  private void HandleLaunch(DapRequest request) {
    string program = request.Arguments.ContainsKey("program") ? request.Arguments["program"] as string : null;
    if (string.IsNullOrEmpty(program)) throw new InvalidOperationException("launch needs a 'program' argument");
    string cwd = request.Arguments.ContainsKey("cwd") ? request.Arguments["cwd"] as string : "/work";

    var info = new ProcessStartInfo("mono");
    info.Arguments = Quote(program);
    info.WorkingDirectory = cwd;
    info.UseShellExecute = false;
    info.RedirectStandardOutput = true;
    info.RedirectStandardError = true;

    VirtualMachine machine = VirtualMachineManager.Launch(info);
    lock (vmLock) vm = machine;
    PumpOutput(machine.StandardOutput, "stdout");
    PumpOutput(machine.StandardError, "stderr");

    var eventThread = new Thread(EventLoop);
    eventThread.Name = "csharp-dap events";
    eventThread.IsBackground = true;
    eventThread.Start();

    SendEvent("initialized", null);
    Respond(request, null);
  }

  private static string Quote(string word) {
    if (word.IndexOf(' ') < 0 && word.IndexOf('"') < 0) return word;
    return "\"" + word.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\"";
  }

  /** Streams the debuggee's console into DAP output events. */
  private void PumpOutput(TextReader reader, string category) {
    if (reader == null) return;
    var thread = new Thread(delegate() {
      try {
        string line;
        while ((line = reader.ReadLine()) != null) SendOutput(category, line + "\n");
      } catch {
        // The pipe closed with the process.
      }
    });
    thread.Name = "csharp-dap " + category;
    thread.IsBackground = true;
    thread.Start();
  }

  private void HandleConfigurationDone(DapRequest request) {
    configured.Set();
    Respond(request, null);
  }

  /* ----------------------------- SDB events ----------------------------- */

  /**
   * Reads SDB events until the debuggee exits. A stop event is handled
   * inline: the event thread waits for the resume request, so it never races
   * with the main thread over the debuggee.
   */
  private void EventLoop() {
    while (!shuttingDown) {
      EventSet set;
      try {
        set = vm.GetNextEventSet();
      } catch (VMDisconnectedException) {
        return;
      } catch (Exception error) {
        if (!shuttingDown) Log("event loop ended: " + error.Message);
        return;
      }

      bool resume = true;
      Event stop = null;
      foreach (Event e in set.Events) {
        if (e is VMStartEvent) {
          configured.Wait(120000);
        } else if (e is TypeLoadEvent) {
          var type = ((TypeLoadEvent) e).Type;
          lock (vmLock) {
            AddType(type);
            ApplyBreakpointsLocked();
          }
        } else if (e is BreakpointEvent || e is StepEvent || e is UserBreakEvent) {
          stop = e;
          resume = false;
          break;
        } else if (e is VMDeathEvent) {
          HandleVmDeath((VMDeathEvent) e);
          return;
        } else if (e is VMDisconnectEvent) {
          vmTerminated = true;
          return;
        }
      }

      if (stop != null) {
        if (stop is UserBreakEvent && paused) continue; // already paused explicitly
        if (stop is StepEvent && SkipUnmovedStep((StepEvent) stop)) continue;
        HandleStop(stop);
        continue;
      }
      if (!resume) continue;
      try {
        lock (vmLock) vm.Resume();
      } catch (Exception) {
        return;
      }
    }
  }

  private void HandleVmDeath(VMDeathEvent death) {
    vmTerminated = true;
    try {
      SendEvent("terminated", null);
      SendEvent("exited", Dap.Obj("exitCode", death.ExitCode));
    } catch (Exception) {
      // The DAP channel may already be closed.
    }
  }

  /**
   * Identity of a frame location for step de-duplication: a step that lands
   * on the same source line of the same method (the `if` condition has several
   * sequence points on one line) is treated as not having moved.
   */
  private static string LocationKey(StackFrame frame) {
    int line = frame.LineNumber;
    return frame.Method.DeclaringType.FullName + ":" + frame.Method.Name + ":" +
      (line > 0 ? "line" + line : "il" + frame.ILOffset);
  }

  /**
   * A step request can report the instruction it started from before moving
   * on. Re-arm the same step and resume instead of showing the client a stop
   * that did not go anywhere; bounded so a pathological target cannot loop.
   */
  private bool SkipUnmovedStep(StepEvent step) {
    ThreadMirror thread = step.Thread;
    if (thread == null || lastStepAction == null || stepSkips >= 10) return false;
    try {
      StackFrame[] frames = thread.GetFrames();
      if (frames.Length == 0 || LocationKey(frames[0]) != lastStopKey) return false;
      // The old step request stays enabled until disabled; otherwise every
      // skip would add another request and multiply the events.
      if (stepRequest != null) {
        try { stepRequest.Disable(); } catch (Exception) { }
        stepRequest = null;
      }
      var again = vm.CreateStepRequest(thread);
      again.Depth = StepDepthFor(lastStepAction);
      again.Size = StepSize.Line;
      again.Filter = StepFilter.DebuggerHidden | StepFilter.DebuggerStepThrough | StepFilter.DebuggerNonUserCode;
      again.Enable();
      stepRequest = again;
      stepSkips++;
      vm.Resume();
      return true;
    } catch (Exception) {
      return false;
    }
  }

  private static StepDepth StepDepthFor(string action) {
    if (action == "next") return StepDepth.Over;
    if (action == "stepIn") return StepDepth.Into;
    return StepDepth.Out;
  }

  /** Publishes the stop, then blocks until the client asks to resume. */
  private void HandleStop(Event stop) {
    ThreadMirror thread = stop.Thread;
    lock (vmLock) {
      try {
        if (stepRequest != null) {
          try { stepRequest.Disable(); } catch { }
          stepRequest = null;
        }
        if (thread != null) {
          stoppedThread = thread;
          stoppedFrames = thread.GetFrames();
          references.Clear();
          nextReference = ReferenceBase;
          foreach (string file in breakpointLines.Keys.ToArray()) DiscoverTypesLocked(file);
          ApplyBreakpointsLocked();
        }
      } catch (Exception error) {
        Log("could not inspect the stopped thread: " + error.Message);
        stoppedFrames = new StackFrame[0];
      }
    }

    stepSkips = 0;
    try {
      lastStopKey = stoppedFrames.Length > 0 ? LocationKey(stoppedFrames[0]) : null;
    } catch (Exception) {
      lastStopKey = null;
    }
    resumeSignal.Reset();
    pendingResume = null;
    eventStop = true;
    paused = true;
    SendEvent("stopped", Dap.Obj(
      "reason", stop is StepEvent ? "step" : stop is UserBreakEvent ? "pause" : "breakpoint",
      "threadId", thread != null ? (int) thread.Id : 1,
      "allThreadsStopped", true));

    resumeSignal.Wait();
    eventStop = false;
    paused = false;
    resumeSignal.Reset();
    string action = pendingResume;
    pendingResume = null;
    PerformResume(action);
  }

  /** Resumes (or starts a single step) after a stop. */
  private void PerformResume(string action) {
    lock (vmLock) {
      if (vm == null || vmTerminated) return;
      try {
        if (action == "next" || action == "stepIn" || action == "stepOut") {
          var step = vm.CreateStepRequest(stoppedThread);
          step.Depth = StepDepthFor(action);
          step.Size = StepSize.Line;
          step.Filter = StepFilter.DebuggerHidden | StepFilter.DebuggerStepThrough | StepFilter.DebuggerNonUserCode;
          step.Enable();
          stepRequest = step;
          lastStepAction = action;
          stepSkips = 0;
        } else {
          lastStepAction = null;
        }
        vm.Resume();
      } catch (Exception error) {
        Log("could not resume: " + error.Message);
        SendOutput("stderr", "could not resume: " + error.Message + "\n");
      }
    }
  }

  /* ---------------------------- breakpoints ----------------------------- */

  private void HandleSetBreakpoints(DapRequest request) {
    var source = request.Arguments.ContainsKey("source")
      ? request.Arguments["source"] as Dictionary<string, object>
      : null;
    string path = source != null && source.ContainsKey("path") ? source["path"] as string : null;
    var lines = new List<int>();
    object raw;
    if (request.Arguments.TryGetValue("breakpoints", out raw)) {
      var entries = raw as IEnumerable;
      if (entries != null) {
        foreach (object entry in entries) {
          var map = entry as Dictionary<string, object>;
          if (map != null && map.ContainsKey("line")) lines.Add((int) DapRequest.ToLong(map["line"]));
        }
      }
    }
    if (path == null) {
      Respond(request, Dap.Obj("breakpoints", new object[0]));
      return;
    }
    breakpointLines[path] = lines;

    lock (vmLock) {
      EnsureTypeRequestLocked(path);
      if (paused) {
        DiscoverTypesLocked(path);
        ApplyBreakpointsLocked();
      }
    }

    var result = new List<object>();
    foreach (int line in lines) result.Add(BreakpointStatus(path, line));
    Respond(request, Dap.Obj("breakpoints", result));
  }

  private Dictionary<string, object> BreakpointStatus(string file, int line) {
    bool resolved = false;
    if (loadedFiles.Contains(file)) {
      foreach (TypeMirror type in loadedTypes.ToArray()) {
        if (HasLocation(type, file, line)) { resolved = true; break; }
      }
    }
    var status = Dap.Obj("line", line, "verified", resolved || !loadedFiles.Contains(file));
    if (!resolved && loadedFiles.Contains(file)) status["message"] = "no sequence point at line " + line;
    return status;
  }

  /** Starts a filtered type-load request so new types can receive breakpoints. */
  private void EnsureTypeRequestLocked(string file) {
    if (vm == null || vmTerminated || typeRequests.ContainsKey(file)) return;
    try {
      TypeLoadEventRequest typeRequest = vm.CreateTypeLoadRequest();
      typeRequest.SourceFileFilter = new[] { file };
      typeRequest.Enable();
      typeRequests[file] = typeRequest;
    } catch (Exception error) {
      Log("could not watch types for " + file + ": " + error.Message);
    }
  }

  private void AddType(TypeMirror type) {
    if (type == null) return;
    string key;
    try {
      key = type.Module.ModuleVersionId + ":" + type.MetadataToken;
    } catch (Exception) {
      key = type.FullName;
    }
    if (!loadedTypeKeys.Add(key)) return;
    loadedTypes.Add(type);
  }

  /** Types already loaded when a breakpoint is set later (e.g. while paused). */
  private void DiscoverTypesLocked(string file) {
    if (vm == null || vmTerminated) return;
    try {
      foreach (TypeMirror type in vm.GetTypesForSourceFile(file, false)) AddType(type);
    } catch (Exception) {
      // The runtime may not know the file yet; type-load events still cover it.
    }
  }

  private bool HasLocation(TypeMirror type, string file, int line) {
    try {
      foreach (MethodMirror method in type.GetMethods()) {
        foreach (Location location in method.Locations) {
          if (location.SourceFile == file && location.LineNumber == line) return true;
        }
      }
    } catch (Exception) {
      return false;
    }
    return false;
  }

  /** Rebuilds the SDB breakpoint set from every requested file and line. */
  private void ApplyBreakpointsLocked() {
    if (vm == null || vmTerminated) return;
    try {
      vm.ClearAllBreakpoints();
    } catch (Exception) {
      return;
    }
    foreach (var pair in breakpointLines) {
      string file = pair.Key;
      List<int> lines = pair.Value;
      if (lines.Count == 0) continue;
      foreach (TypeMirror type in loadedTypes.ToArray()) {
        MethodMirror[] methods;
        try {
          methods = type.GetMethods();
        } catch (Exception) {
          continue; // a type whose debug info cannot be read
        }
        foreach (MethodMirror method in methods) {
          // A line can have several sequence points in one method (an `if`
          // condition, for example); one breakpoint per method and line is
          // enough and avoids stopping twice on the same line.
          var pendingLines = new HashSet<int>(lines);
          IList<Location> locations;
          try {
            locations = method.Locations;
          } catch (Exception) {
            continue;
          }
          foreach (Location location in locations) {
            if (location.SourceFile != file) continue;
            if (!pendingLines.Remove(location.LineNumber)) continue;
            loadedFiles.Add(file);
            try {
              vm.SetBreakpoint(method, location.ILOffset);
            } catch (Exception error) {
              Log("breakpoint at " + file + ":" + location.LineNumber + " failed: " + error.Message);
            }
          }
        }
      }
    }
  }

  /* ------------------------- inspection requests ------------------------ */

  private StackFrame FrameById(long id) {
    int index = (int) id - 1;
    if (index < 0 || index >= stoppedFrames.Length) {
      throw new InvalidOperationException("Unknown stack frame " + id);
    }
    return stoppedFrames[index];
  }

  private Dictionary<string, object> HandleThreads() {
    var threads = new List<object>();
    ThreadMirror[] mirrors;
    try {
      lock (vmLock) mirrors = vm.GetThreads().ToArray();
    } catch (Exception) {
      mirrors = stoppedThread != null ? new[] { stoppedThread } : new ThreadMirror[0];
    }
    foreach (ThreadMirror thread in mirrors) {
      threads.Add(Dap.Obj("id", (int) thread.Id, "name", thread.Name ?? ("thread " + thread.Id)));
    }
    return Dap.Obj("threads", threads);
  }

  private Dictionary<string, object> HandleStackTrace(DapRequest request) {
    long threadId = request.Arguments.ContainsKey("threadId")
      ? DapRequest.ToLong(request.Arguments["threadId"])
      : 0;
    StackFrame[] frames = stoppedFrames;
    if (stoppedThread == null || stoppedThread.Id != threadId) {
      lock (vmLock) {
        foreach (ThreadMirror thread in vm.GetThreads()) {
          if (thread.Id == threadId) { frames = thread.GetFrames(); break; }
        }
      }
    }
    var result = new List<object>();
    for (int i = 0; i < frames.Length; i++) {
      StackFrame frame = frames[i];
      var entry = Dap.Obj(
        "id", i + 1,
        "name", frame.Method.FullName,
        "line", frame.LineNumber,
        "column", frame.ColumnNumber);
      string file = frame.FileName;
      if (!string.IsNullOrEmpty(file)) {
        entry["source"] = Dap.Obj("name", Path.GetFileName(file), "path", file);
      }
      result.Add(entry);
    }
    return Dap.Obj("stackFrames", result, "totalFrames", frames.Length);
  }

  private Dictionary<string, object> HandleScopes(DapRequest request) {
    long frameId = request.Arguments.ContainsKey("frameId")
      ? DapRequest.ToLong(request.Arguments["frameId"])
      : 1;
    StackFrame frame = FrameById(frameId);
    int reference = nextReference++;
    references[reference] = frame;
    return Dap.Obj("scopes", new List<object> {
      Dap.Obj("name", "Locals", "variablesReference", reference, "expensive", false),
    });
  }

  private Dictionary<string, object> HandleVariables(DapRequest request) {
    long reference = request.Arguments.ContainsKey("variablesReference")
      ? DapRequest.ToLong(request.Arguments["variablesReference"])
      : 0;
    var variables = new List<object>();
    object target;
    if (references.TryGetValue((int) reference, out target)) {
      var frame = target as StackFrame;
      if (frame != null) CollectFrameVariables(frame, variables);
      else {
        var value = target as Value;
        if (value != null) CollectChildren(value, variables);
      }
    }
    return Dap.Obj("variables", variables);
  }

  private void CollectFrameVariables(StackFrame frame, List<object> variables) {
    var seen = new HashSet<string>();
    try {
      foreach (ParameterInfoMirror parameter in frame.Method.GetParameters()) {
        if (parameter.IsRetval) continue;
        string name = parameter.Name ?? ("arg" + parameter.Position);
        try {
          AddVariable(variables, name, frame.GetValue(parameter), parameter.ParameterType);
          seen.Add(name);
        } catch (Exception) {
          // A parameter that is not live at this offset.
        }
      }
      if (!frame.Method.IsStatic) {
        try {
          Value self = frame.GetThis();
          if (self != null && !(self is PrimitiveValue && ((PrimitiveValue) self).Value == null)) {
            AddVariable(variables, "this", self, frame.Method.DeclaringType);
            seen.Add("this");
          }
        } catch (Exception) {
          // Static-ish frame without a this pointer.
        }
      }
      foreach (LocalVariable local in frame.GetVisibleVariables()) {
        if (local.Name == null || seen.Contains(local.Name)) continue;
        try {
          AddVariable(variables, local.Name, frame.GetValue(local), local.Type);
        } catch (Exception) {
          // A local that is not live at this offset.
        }
      }
    } catch (Exception error) {
      Log("could not read frame variables: " + error.Message);
    }
  }

  private void CollectChildren(Value value, List<object> variables) {
    var array = value as ArrayMirror;
    if (array != null) {
      int count = Math.Min(array.Length, MaxChildren);
      for (int i = 0; i < count; i++) {
        try {
          AddVariable(variables, "[" + i + "]", array[i], ElementType(array.Type));
        } catch (Exception) {
          variables.Add(PlainVariable("[" + i + "]", "<unavailable>", null));
        }
      }
      if (array.Length > count) variables.Add(PlainVariable("...", (array.Length - count) + " more", null));
      return;
    }

    var structure = value as StructMirror;
    if (structure != null) {
      FieldInfoMirror[] declared = structure.Type.GetFields();
      for (int i = 0; i < declared.Length; i++) {
        if (declared[i].IsStatic) continue;
        try {
          Value child = i < structure.Fields.Length ? structure.Fields[i] : structure[declared[i].Name];
          AddVariable(variables, declared[i].Name, child, declared[i].FieldType);
        } catch (Exception) {
          variables.Add(PlainVariable(declared[i].Name, "<unavailable>", null));
        }
      }
      return;
    }

    var mirror = value as ObjectMirror;
    if (mirror != null) {
      foreach (FieldInfoMirror field in InstanceFields(mirror.Type)) {
        try {
          AddVariable(variables, field.Name, mirror.GetValue(field), field.FieldType);
        } catch (Exception) {
          variables.Add(PlainVariable(field.Name, "<unavailable>", null));
        }
      }
    }
  }

  /** Declared instance fields of a type and its bases, without duplicates. */
  private static List<FieldInfoMirror> InstanceFields(TypeMirror type) {
    var fields = new List<FieldInfoMirror>();
    var names = new HashSet<string>();
    TypeMirror current = type;
    for (int depth = 0; current != null && depth < 32; depth++, current = current.BaseType) {
      foreach (FieldInfoMirror field in current.GetFields()) {
        if (field.IsStatic || !names.Add(field.Name)) continue;
        fields.Add(field);
      }
    }
    return fields;
  }

  private static TypeMirror ElementType(TypeMirror arrayType) {
    try {
      return arrayType.HasElementType ? arrayType.GetElementType() : null;
    } catch (Exception) {
      return null;
    }
  }

  private void AddVariable(List<object> variables, string name, Value value, TypeMirror declaredType) {
    var entry = Dap.Obj("name", name, "value", Describe(value), "type", TypeName(value, declaredType));
    int reference = ReferenceFor(value);
    entry["variablesReference"] = reference;
    variables.Add(entry);
  }

  private static Dictionary<string, object> PlainVariable(string name, string value, string type) {
    return Dap.Obj("name", name, "value", value, "type", type ?? "", "variablesReference", 0);
  }

  /** Allocates a variablesReference for an expandable value, 0 otherwise. */
  private int ReferenceFor(Value value) {
    if (!IsExpandable(value)) return 0;
    int reference = nextReference++;
    references[reference] = value;
    return reference;
  }

  private static bool IsExpandable(Value value) {
    if (value == null) return false;
    var array = value as ArrayMirror;
    if (array != null) return array.Length > 0;
    if (value is StringMirror) return false;
    var structure = value as StructMirror;
    if (structure != null) return structure.Type.GetFields().Any(field => !field.IsStatic);
    var mirror = value as ObjectMirror;
    if (mirror != null) return InstanceFields(mirror.Type).Count > 0;
    return false;
  }

  /* ------------------------------ display ------------------------------- */

  private static string Describe(Value value) {
    if (value == null) return "null";
    var primitive = value as PrimitiveValue;
    if (primitive != null) return FormatPrimitive(primitive.Value);
    var text = value as StringMirror;
    if (text != null) return QuoteText(text.Value);
    var enumeration = value as EnumMirror;
    if (enumeration != null) return enumeration.Type.Name + "." + enumeration.StringValue;
    var array = value as ArrayMirror;
    if (array != null) return Trim(array.Type.Name + " [" + array.Length + "]");
    var structure = value as StructMirror;
    if (structure != null) return Trim(structure.Type.Name + " " + Brace(structure));
    var mirror = value as ObjectMirror;
    if (mirror != null) return Trim(mirror.Type.Name);
    return Trim(Convert.ToString(value, CultureInfo.InvariantCulture));
  }

  private static string Brace(StructMirror structure) {
    var parts = new List<string>();
    FieldInfoMirror[] fields = structure.Type.GetFields();
    for (int i = 0; i < fields.Length && parts.Count < 4; i++) {
      if (fields[i].IsStatic) continue;
      try {
        parts.Add(fields[i].Name + "=" + Describe(i < structure.Fields.Length ? structure.Fields[i] : null));
      } catch (Exception) {
        parts.Add(fields[i].Name + "=?");
      }
    }
    return "{" + string.Join(", ", parts.ToArray()) + "}";
  }

  private static string TypeName(Value value, TypeMirror declared) {
    if (declared != null) return declared.Name;
    if (value == null) return "null";
    var primitive = value as PrimitiveValue;
    if (primitive != null) return primitive.Value == null ? "null" : primitive.Value.GetType().Name;
    var text = value as StringMirror;
    if (text != null) return "string";
    var mirror = value as ObjectMirror;
    if (mirror != null) return mirror.Type.Name;
    var structure = value as StructMirror;
    if (structure != null) return structure.Type.Name;
    return value.GetType().Name;
  }

  private static string FormatPrimitive(object value) {
    if (value == null) return "null";
    if (value is string) return QuoteText((string) value);
    if (value is char) return "'" + value + "'";
    if (value is bool) return (bool) value ? "true" : "false";
    if (value is double) return ((double) value).ToString("R", CultureInfo.InvariantCulture);
    if (value is float) return ((float) value).ToString("R", CultureInfo.InvariantCulture);
    return Convert.ToString(value, CultureInfo.InvariantCulture);
  }

  private static string QuoteText(string text) {
    if (text == null) return "null";
    var builder = new StringBuilder("\"");
    foreach (char c in text) {
      switch (c) {
        case '"': builder.Append("\\\""); break;
        case '\\': builder.Append("\\\\"); break;
        case '\n': builder.Append("\\n"); break;
        case '\r': builder.Append("\\r"); break;
        case '\t': builder.Append("\\t"); break;
        default: builder.Append(c); break;
      }
      if (builder.Length >= MaxText) break;
    }
    if (builder.Length >= MaxText || text.Length > builder.Length) builder.Append("...");
    builder.Append('"');
    return builder.ToString();
  }

  private static string Trim(string text) {
    if (text == null) return "";
    return text.Length <= MaxText ? text : text.Substring(0, MaxText) + "...";
  }

  /* ------------------------------ evaluate ------------------------------ */

  private Dictionary<string, object> HandleEvaluate(DapRequest request) {
    string expression = request.Arguments.ContainsKey("expression")
      ? request.Arguments["expression"] as string
      : "";
    long frameId = request.Arguments.ContainsKey("frameId")
      ? DapRequest.ToLong(request.Arguments["frameId"])
      : 1;
    StackFrame frame = FrameById(frameId);
    object result;
    try {
      result = new Evaluator(frame, stoppedThread).Evaluate(expression);
    } catch (EvalException error) {
      throw new InvalidOperationException(error.Message);
    }
    var value = result as Value;
    var response = Dap.Obj(
      "result", value != null ? Describe(value) : FormatPrimitive(result),
      "type", value != null ? TypeName(value, null) : result == null ? "null" : result.GetType().Name,
      "variablesReference", 0);
    if (value != null) response["variablesReference"] = ReferenceFor(value);
    return response;
  }

  /* ------------------------------- resume ------------------------------- */

  private void HandleResume(DapRequest request) {
    if (paused) {
      if (eventStop) {
        pendingResume = request.Command;
        resumeSignal.Set();
      } else {
        paused = false;
        PerformResume(request.Command);
      }
    }
    Respond(request, Dap.Obj("allThreadsContinued", true));
  }

  private void HandlePause(DapRequest request) {
    if (!paused && vm != null && !vmTerminated) {
      bool suspended = false;
      lock (vmLock) {
        try {
          // Mono's soft debugger answers VM_Suspend but sends no event for
          // it, so this thread publishes the stop itself.
          vm.Suspend();
          ThreadMirror thread = PickThreadLocked();
          stoppedThread = thread;
          stoppedFrames = thread != null ? thread.GetFrames() : new StackFrame[0];
          references.Clear();
          nextReference = ReferenceBase;
          eventStop = false;
          paused = true;
          suspended = true;
        } catch (Exception error) {
          Log("could not pause: " + error.Message);
        }
      }
      if (suspended) {
        SendEvent("stopped", Dap.Obj(
          "reason", "pause",
          "threadId", stoppedThread != null ? (int) stoppedThread.Id : 1,
          "allThreadsStopped", true));
      }
    }
    Respond(request, null);
  }

  /** The first thread with managed frames, for an explicit pause. */
  private ThreadMirror PickThreadLocked() {
    try {
      foreach (ThreadMirror thread in vm.GetThreads()) {
        try {
          if (thread.GetFrames().Length > 0) return thread;
        } catch (Exception) {
          // A thread without inspectable frames.
        }
      }
    } catch (Exception) {
      // Fall through to no thread.
    }
    return null;
  }

  /* ------------------------------- teardown ----------------------------- */

  private void HandleDisconnect(DapRequest request) {
    shuttingDown = true;
    try {
      Process process = vm != null ? vm.Process : null;
      if (process != null && !process.HasExited) process.Kill();
    } catch (Exception) {
      // The process may already be gone.
    }
    try {
      if (vm != null) vm.Detach();
    } catch (Exception) {
      // The connection may already be closed.
    }
    resumeSignal.Set();
    configured.Set();
    Respond(request, null);
  }

  private void Cleanup() {
    shuttingDown = true;
    resumeSignal.Set();
    configured.Set();
    try {
      if (vm != null && !vmTerminated) vm.Detach();
    } catch (Exception) {
      // Already detached.
    }
  }
}

/* ============================= evaluator ============================== */

sealed class EvalException : Exception {
  public EvalException(string message) : base(message) { }
}

/**
 * Evaluates the expression box against one frame: identifiers resolve to
 * parameters, `this` and live locals; member access reads fields, array and
 * string Length, and property getters (run client-side by the IL interpreter,
 * so the debuggee is never re-entered); operators work on primitive values.
 */
sealed class Evaluator {
  private readonly StackFrame frame;
  private readonly ThreadMirror thread;
  private readonly List<Token> tokens;
  private int position;

  public Evaluator(StackFrame frame, ThreadMirror thread) {
    this.frame = frame;
    this.thread = thread;
    this.tokens = new List<Token>();
  }

  public object Evaluate(string expression) {
    if (string.IsNullOrEmpty(expression) || expression.Trim().Length == 0) {
      throw new EvalException("The expression is empty");
    }
    Lex(expression);
    tokens.Add(new Token { Kind = TokenKind.End, Text = "" });
    position = 0;
    object value = ParseOr();
    if (Current.Kind != TokenKind.End) throw new EvalException("Unexpected '" + Current.Text + "'");
    return value;
  }

  /* -------------------------------- lexer -------------------------------- */

  private enum TokenKind { End, Number, String, Char, Identifier, Operator }
  private sealed class Token {
    public TokenKind Kind;
    public string Text;
    public object Literal;
  }

  private void Lex(string text) {
    int i = 0;
    while (i < text.Length) {
      char c = text[i];
      if (char.IsWhiteSpace(c)) { i++; continue; }
      if (char.IsDigit(c) || (c == '.' && i + 1 < text.Length && char.IsDigit(text[i + 1]))) {
        int start = i;
        while (i < text.Length && "0123456789.eE+-".IndexOf(text[i]) >= 0) {
          // A sign only belongs to the number after an exponent.
          if ((text[i] == '+' || text[i] == '-') && !(i > start && (text[i - 1] == 'e' || text[i - 1] == 'E'))) break;
          i++;
        }
        string literal = text.Substring(start, i - start);
        object number;
        long integral;
        if (literal.IndexOf('.') < 0 && literal.IndexOf('e') < 0 && literal.IndexOf('E') < 0 &&
            long.TryParse(literal, NumberStyles.Integer, CultureInfo.InvariantCulture, out integral)) {
          number = integral;
        } else {
          number = double.Parse(literal, CultureInfo.InvariantCulture);
        }
        tokens.Add(new Token { Kind = TokenKind.Number, Text = literal, Literal = number });
        continue;
      }
      if (c == '"' || c == '\'') {
        int start = ++i;
        var builder = new StringBuilder();
        while (i < text.Length && text[i] != c) {
          if (text[i] == '\\' && i + 1 < text.Length) {
            i++;
            switch (text[i]) {
              case 'n': builder.Append('\n'); break;
              case 't': builder.Append('\t'); break;
              case 'r': builder.Append('\r'); break;
              case '\\': builder.Append('\\'); break;
              case '"': builder.Append('"'); break;
              case '\'': builder.Append('\''); break;
              default: builder.Append(text[i]); break;
            }
          } else {
            builder.Append(text[i]);
          }
          i++;
        }
        if (i >= text.Length) throw new EvalException("Unterminated literal");
        i++; // closing quote
        tokens.Add(new Token {
          Kind = c == '"' ? TokenKind.String : TokenKind.Char,
          Text = text.Substring(start - 1, i - start + 1),
          Literal = c == '"' ? (object) builder.ToString() : builder.Length > 0 ? builder[0] : '\0',
        });
        continue;
      }
      if (char.IsLetter(c) || c == '_' || c == '@') {
        int start = i;
        while (i < text.Length && (char.IsLetterOrDigit(text[i]) || text[i] == '_' || text[i] == '@')) i++;
        tokens.Add(new Token { Kind = TokenKind.Identifier, Text = text.Substring(start, i - start) });
        continue;
      }
      string two = i + 1 < text.Length ? text.Substring(i, 2) : "";
      if (two == "==" || two == "!=" || two == "<=" || two == ">=" || two == "&&" || two == "||") {
        tokens.Add(new Token { Kind = TokenKind.Operator, Text = two });
        i += 2;
        continue;
      }
      if ("+-*/%<>=!.,()[]".IndexOf(c) >= 0) {
        tokens.Add(new Token { Kind = TokenKind.Operator, Text = c.ToString() });
        i++;
        continue;
      }
      throw new EvalException("Unexpected character '" + c + "'");
    }
  }

  private Token Current {
    get { return tokens[position]; }
  }

  private bool Accept(string text) {
    if (Current.Kind == TokenKind.End || Current.Text != text) return false;
    position++;
    return true;
  }

  private void Expect(string text) {
    if (!Accept(text)) throw new EvalException("Expected '" + text + "'");
  }

  /* ------------------------------- parser -------------------------------- */

  private object ParseOr() {
    object left = ParseAnd();
    while (Accept("||")) left = Binary("||", left, ParseAnd());
    return left;
  }

  private object ParseAnd() {
    object left = ParseEquality();
    while (Accept("&&")) left = Binary("&&", left, ParseEquality());
    return left;
  }

  private object ParseEquality() {
    object left = ParseRelational();
    while (true) {
      if (Accept("==")) left = Binary("==", left, ParseRelational());
      else if (Accept("!=")) left = Binary("!=", left, ParseRelational());
      else return left;
    }
  }

  private object ParseRelational() {
    object left = ParseAdditive();
    while (true) {
      if (Accept("<")) left = Binary("<", left, ParseAdditive());
      else if (Accept(">")) left = Binary(">", left, ParseAdditive());
      else if (Accept("<=")) left = Binary("<=", left, ParseAdditive());
      else if (Accept(">=")) left = Binary(">=", left, ParseAdditive());
      else return left;
    }
  }

  private object ParseAdditive() {
    object left = ParseMultiplicative();
    while (true) {
      if (Accept("+")) left = Binary("+", left, ParseMultiplicative());
      else if (Accept("-")) left = Binary("-", left, ParseMultiplicative());
      else return left;
    }
  }

  private object ParseMultiplicative() {
    object left = ParseUnary();
    while (true) {
      if (Accept("*")) left = Binary("*", left, ParseUnary());
      else if (Accept("/")) left = Binary("/", left, ParseUnary());
      else if (Accept("%")) left = Binary("%", left, ParseUnary());
      else return left;
    }
  }

  private object ParseUnary() {
    if (Accept("-")) return Unary("-", ParseUnary());
    if (Accept("!")) return Unary("!", ParseUnary());
    if (Accept("+")) return ParseUnary();
    return ParsePostfix();
  }

  private object ParsePostfix() {
    object value = ParsePrimary();
    while (true) {
      if (Accept(".")) {
        Token name = Current;
        if (name.Kind != TokenKind.Identifier) throw new EvalException("Expected a member name");
        position++;
        value = Member(value, name.Text);
      } else if (Accept("[")) {
        object index = ParseOr();
        Expect("]");
        value = Index(value, index);
      } else {
        return value;
      }
    }
  }

  private object ParsePrimary() {
    Token token = Current;
    switch (token.Kind) {
      case TokenKind.Number:
      case TokenKind.String:
      case TokenKind.Char:
        position++;
        return token.Literal;
      case TokenKind.Identifier:
        position++;
        if (token.Text == "true") return true;
        if (token.Text == "false") return false;
        if (token.Text == "null") return null;
        return ResolveName(token.Text);
      case TokenKind.Operator:
        if (Accept("(")) {
          object inner = ParseOr();
          Expect(")");
          return inner;
        }
        break;
    }
    throw new EvalException("Unexpected '" + token.Text + "'");
  }

  /* ----------------------------- evaluation ------------------------------ */

  private object ResolveName(string name) {
    if (name == "this") {
      if (frame.Method.IsStatic) throw new EvalException("'this' is not available in a static method");
      return frame.GetThis();
    }
    try {
      LocalVariable local = frame.GetVisibleVariableByName(name);
      if (local != null) return frame.GetValue(local);
    } catch (AbsentInformationException) {
      // No locals at this offset; arguments below may still match.
    }
    foreach (ParameterInfoMirror parameter in frame.Method.GetParameters()) {
      if (!parameter.IsRetval && parameter.Name == name) return frame.GetValue(parameter);
    }
    throw new EvalException("Unknown identifier '" + name + "'");
  }

  private object Member(object target, string name) {
    if (target == null) throw new EvalException("Cannot read '" + name + "' from null");
    var array = target as ArrayMirror;
    if (array != null) {
      if (name == "Length") return (long) array.Length;
      if (name == "Rank") return (long) array.Rank;
    }
    var text = target as StringMirror;
    if (text != null && name == "Length") return (long) text.Length;

    var value = target as Value;
    if (value == null) throw new EvalException("'" + name + "' is not a member of a primitive value");
    TypeMirror type = MirrorType(value);
    if (type == null) throw new EvalException("'" + name + "' is not a member of this value");

    FieldInfoMirror field = FindField(type, name);
    if (field != null) return ReadField(value, field);

    PropertyInfoMirror property = FindProperty(type, name);
    if (property != null) {
      MethodMirror getter = property.GetGetMethod();
      if (getter == null) throw new EvalException("Property '" + name + "' has no getter");
      try {
        return getter.Evaluate(value, new Value[0]);
      } catch (Exception) {
        // The client-side IL interpreter only covers a subset of IL;
        // fall back to running the getter in the (suspended) debuggee.
        var instance = value as ObjectMirror;
        if (instance != null && thread != null) {
          try {
            return instance.InvokeMethod(thread, getter, new Value[0]);
          } catch (Exception invokeError) {
            throw new EvalException("Cannot evaluate property '" + name + "': " + invokeError.Message);
          }
        }
        throw new EvalException("Cannot evaluate property '" + name + "' without a stopped thread");
      }
    }
    throw new EvalException("No field or property '" + name + "' on " + type.Name);
  }

  private static TypeMirror MirrorType(Value value) {
    var mirror = value as ObjectMirror;
    if (mirror != null) return mirror.Type;
    var structure = value as StructMirror;
    if (structure != null) return structure.Type;
    var enumeration = value as EnumMirror;
    if (enumeration != null) return enumeration.Type;
    return null;
  }

  private static FieldInfoMirror FindField(TypeMirror type, string name) {
    TypeMirror current = type;
    for (int depth = 0; current != null && depth < 32; depth++, current = current.BaseType) {
      foreach (FieldInfoMirror field in current.GetFields()) {
        if (field.Name == name) return field;
      }
    }
    return null;
  }

  private static PropertyInfoMirror FindProperty(TypeMirror type, string name) {
    TypeMirror current = type;
    for (int depth = 0; current != null && depth < 32; depth++, current = current.BaseType) {
      foreach (PropertyInfoMirror property in current.GetProperties()) {
        if (property.Name == name) return property;
      }
    }
    return null;
  }

  private static object ReadField(Value target, FieldInfoMirror field) {
    var structure = target as StructMirror;
    if (structure != null) {
      FieldInfoMirror[] fields = structure.Type.GetFields();
      for (int i = 0; i < fields.Length && i < structure.Fields.Length; i++) {
        if (fields[i].Name == field.Name) return structure.Fields[i];
      }
      return structure[field.Name];
    }
    var mirror = target as ObjectMirror;
    if (mirror != null) return mirror.GetValue(field);
    throw new EvalException("Cannot read field '" + field.Name + "' from this value");
  }

  private object Index(object target, object index) {
    index = Unwrap(index);
    var array = target as ArrayMirror;
    if (array != null) {
      int i = (int) ToLong(index, "array index");
      if (i < 0 || i >= array.Length) throw new EvalException("Array index " + i + " is out of range");
      return array[i];
    }
    var text = target as StringMirror;
    if (text != null) {
      int i = (int) ToLong(index, "string index");
      if (i < 0 || i >= text.Length) throw new EvalException("String index " + i + " is out of range");
      return text.GetChars(i, 1)[0];
    }
    throw new EvalException("This value cannot be indexed");
  }

  private object Unary(string op, object value) {
    object plain = Unwrap(value);
    if (op == "!") return !ToBool(plain);
    if (op == "-") {
      if (plain is double || plain is float) return -ToDouble(plain);
      return -ToLong(plain, "operand");
    }
    throw new EvalException("Unsupported operator " + op);
  }

  private object Binary(string op, object left, object right) {
    object a = Unwrap(left);
    object b = Unwrap(right);

    if (op == "==") return AreEqual(a, b);
    if (op == "!=") return !AreEqual(a, b);
    if (op == "&&") return ToBool(a) && ToBool(b);
    if (op == "||") return ToBool(a) || ToBool(b);

    if (op == "+" && (a is string || b is string)) {
      return Format(a) + Format(b);
    }

    bool floating = a is double || a is float || b is double || b is float;
    if (floating) {
      double x = ToDouble(a);
      double y = ToDouble(b);
      switch (op) {
        case "+": return x + y;
        case "-": return x - y;
        case "*": return x * y;
        case "/": return y == 0 ? (object) double.NaN : x / y;
        case "%": return y == 0 ? (object) double.NaN : x % y;
        case "<": return x < y;
        case ">": return x > y;
        case "<=": return x <= y;
        case ">=": return x >= y;
      }
    } else if (IsIntegral(a) && IsIntegral(b)) {
      long x = ToLong(a, "operand");
      long y = ToLong(b, "operand");
      switch (op) {
        case "+": return x + y;
        case "-": return x - y;
        case "*": return x * y;
        case "/": return y == 0 ? (object) null : x / y;
        case "%": return y == 0 ? (object) null : x % y;
        case "<": return x < y;
        case ">": return x > y;
        case "<=": return x <= y;
        case ">=": return x >= y;
      }
    } else if (a is string && b is string) {
      int compare = string.CompareOrdinal((string) a, (string) b);
      switch (op) {
        case "<": return compare < 0;
        case ">": return compare > 0;
        case "<=": return compare <= 0;
        case ">=": return compare >= 0;
      }
    }
    throw new EvalException("Operator '" + op + "' cannot be applied to these values");
  }

  /** Primitive mirrors become plain CLR values; other mirrors stay as they are. */
  private static object Unwrap(object value) {
    var primitive = value as PrimitiveValue;
    if (primitive != null) return primitive.Value;
    var text = value as StringMirror;
    if (text != null) return text.Value;
    return value;
  }

  private static bool AreEqual(object a, object b) {
    if (a == null || b == null) return a == null && b == null;
    if (IsNumeric(a) && IsNumeric(b)) {
      if (a is double || a is float || b is double || b is float) return ToDouble(a) == ToDouble(b);
      return ToLong(a, "operand") == ToLong(b, "operand");
    }
    var objectA = a as ObjectMirror;
    var objectB = b as ObjectMirror;
    if (objectA != null && objectB != null) return objectA.Address == objectB.Address;
    return a.Equals(b);
  }

  private static bool IsIntegral(object value) {
    return value is long || value is int || value is short || value is byte || value is char || value is bool;
  }

  private static bool IsNumeric(object value) {
    return IsIntegral(value) || value is double || value is float || value is decimal;
  }

  private static long ToLong(object value, string what) {
    var primitive = value as PrimitiveValue;
    if (primitive != null) return ToLong(primitive.Value, what);
    if (value is long) return (long) value;
    if (value is int) return (int) value;
    if (value is short) return (short) value;
    if (value is byte) return (byte) value;
    if (value is char) return (char) value;
    if (value is bool) return (bool) value ? 1 : 0;
    if (value is double) return (long) (double) value;
    if (value is float) return (long) (float) value;
    if (value is EnumMirror) return ToLong(((EnumMirror) value).Value, what);
    throw new EvalException("'" + Format(value) + "' is not a " + what);
  }

  private static double ToDouble(object value) {
    if (value is double) return (double) value;
    if (value is float) return (float) value;
    if (value is decimal) return (double) (decimal) value;
    return ToLong(value, "number");
  }

  private static bool ToBool(object value) {
    if (value is bool) return (bool) value;
    throw new EvalException("'" + Format(value) + "' is not a boolean");
  }

  private static string Format(object value) {
    if (value == null) return "null";
    if (value is string) return (string) value;
    if (value is bool) return (bool) value ? "true" : "false";
    if (value is double) return ((double) value).ToString("R", CultureInfo.InvariantCulture);
    if (value is float) return ((float) value).ToString("R", CultureInfo.InvariantCulture);
    return Convert.ToString(value, CultureInfo.InvariantCulture);
  }
}

}
