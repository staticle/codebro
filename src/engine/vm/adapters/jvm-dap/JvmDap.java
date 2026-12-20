/*
 * codebro's JVM DAP adapter.
 *
 * Speaks the Debug Adapter Protocol on stdin/stdout and debugs a JVM program
 * with the Java Debug Interface (JDI), which ships with the JDK. The adapter
 * launches the debuggee itself through JDI's command-line connector, so the
 * whole session (adapter and debuggee) runs inside the unkernel guest.
 *
 * The adapter is deliberately language-neutral: Java, Kotlin and Scala only
 * differ in how their sources are compiled and which main class is launched.
 *
 * Only the DAP surface the codebro debug dock uses is implemented: launch,
 * breakpoints (with conditions and log messages), continue/step, threads,
 * stack frames, scopes, variables (with lazy expansion) and evaluate.
 */

import com.sun.jdi.AbsentInformationException;
import com.sun.jdi.ArrayReference;
import com.sun.jdi.BooleanValue;
import com.sun.jdi.Bootstrap;
import com.sun.jdi.Field;
import com.sun.jdi.IncompatibleThreadStateException;
import com.sun.jdi.LocalVariable;
import com.sun.jdi.Location;
import com.sun.jdi.ObjectReference;
import com.sun.jdi.PrimitiveValue;
import com.sun.jdi.ReferenceType;
import com.sun.jdi.StackFrame;
import com.sun.jdi.StringReference;
import com.sun.jdi.ThreadReference;
import com.sun.jdi.Value;
import com.sun.jdi.VirtualMachine;
import com.sun.jdi.VMDisconnectedException;
import com.sun.jdi.connect.Connector;
import com.sun.jdi.connect.LaunchingConnector;
import com.sun.jdi.connect.VMStartException;
import com.sun.jdi.event.BreakpointEvent;
import com.sun.jdi.event.ClassPrepareEvent;
import com.sun.jdi.event.Event;
import com.sun.jdi.event.EventQueue;
import com.sun.jdi.event.EventSet;
import com.sun.jdi.event.StepEvent;
import com.sun.jdi.event.VMDeathEvent;
import com.sun.jdi.event.VMDisconnectEvent;
import com.sun.jdi.event.VMStartEvent;
import com.sun.jdi.request.BreakpointRequest;
import com.sun.jdi.request.ClassPrepareRequest;
import com.sun.jdi.request.EventRequest;
import com.sun.jdi.request.EventRequestManager;
import com.sun.jdi.request.StepRequest;
import com.sun.jdi.request.VMDeathRequest;
import com.sun.tools.example.debug.expr.ExpressionParser;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;

public final class JvmDap {
  private JvmDap() {}

  public static void main(String[] args) throws Exception {
    DapIo io = new DapIo();
    Session session = new Session(io);
    try {
      for (;;) {
        Map<String, Object> request = io.read();
        if (request == null) return;
        session.handle(request);
      }
    } finally {
      session.shutdown();
    }
  }
}

/* --------------------------------- JSON ---------------------------------- */

/** Minimal JSON codec: enough for DAP messages, no external dependencies. */
final class Json {
  private Json() {}

  static Object parse(String text) {
    Parser parser = new Parser(text);
    Object value = parser.value();
    parser.whitespace();
    if (!parser.done()) throw new IllegalArgumentException("Trailing data in JSON");
    return value;
  }

  static String write(Object value) {
    StringBuilder out = new StringBuilder();
    writeValue(out, value);
    return out.toString();
  }

  private static void writeValue(StringBuilder out, Object value) {
    if (value == null) {
      out.append("null");
    } else if (value instanceof String) {
      writeString(out, (String) value);
    } else if (value instanceof Boolean || value instanceof Number) {
      out.append(value);
    } else if (value instanceof Map) {
      out.append('{');
      boolean first = true;
      for (Map.Entry<?, ?> entry : ((Map<?, ?>) value).entrySet()) {
        if (!first) out.append(',');
        first = false;
        writeString(out, String.valueOf(entry.getKey()));
        out.append(':');
        writeValue(out, entry.getValue());
      }
      out.append('}');
    } else if (value instanceof Iterable) {
      out.append('[');
      boolean first = true;
      for (Object item : (Iterable<?>) value) {
        if (!first) out.append(',');
        first = false;
        writeValue(out, item);
      }
      out.append(']');
    } else {
      writeString(out, value.toString());
    }
  }

  private static void writeString(StringBuilder out, String text) {
    out.append('"');
    for (int i = 0; i < text.length(); i++) {
      char c = text.charAt(i);
      switch (c) {
        case '"': out.append("\\\""); break;
        case '\\': out.append("\\\\"); break;
        case '\n': out.append("\\n"); break;
        case '\r': out.append("\\r"); break;
        case '\t': out.append("\\t"); break;
        case '\b': out.append("\\b"); break;
        case '\f': out.append("\\f"); break;
        default:
          if (c < 0x20) out.append(String.format("\\u%04x", (int) c));
          else out.append(c);
      }
    }
    out.append('"');
  }

  private static final class Parser {
    private final String text;
    private int pos;

    Parser(String text) {
      this.text = text;
    }

    boolean done() {
      return pos >= text.length();
    }

    void whitespace() {
      while (pos < text.length() && Character.isWhitespace(text.charAt(pos))) pos++;
    }

    Object value() {
      whitespace();
      if (done()) throw new IllegalArgumentException("Unexpected end of JSON");
      char c = text.charAt(pos);
      switch (c) {
        case '{': return object();
        case '[': return array();
        case '"': return string();
        case 't': literal("true"); return Boolean.TRUE;
        case 'f': literal("false"); return Boolean.FALSE;
        case 'n': literal("null"); return null;
        default: return number();
      }
    }

    private void literal(String word) {
      if (!text.startsWith(word, pos)) throw new IllegalArgumentException("Bad JSON literal at " + pos);
      pos += word.length();
    }

    private Map<String, Object> object() {
      Map<String, Object> result = new LinkedHashMap<>();
      pos++;
      whitespace();
      if (!done() && text.charAt(pos) == '}') { pos++; return result; }
      for (;;) {
        whitespace();
        String key = string();
        whitespace();
        expect(':');
        result.put(key, value());
        whitespace();
        if (!done() && text.charAt(pos) == ',') { pos++; continue; }
        expect('}');
        return result;
      }
    }

    private List<Object> array() {
      List<Object> result = new ArrayList<>();
      pos++;
      whitespace();
      if (!done() && text.charAt(pos) == ']') { pos++; return result; }
      for (;;) {
        result.add(value());
        whitespace();
        if (!done() && text.charAt(pos) == ',') { pos++; continue; }
        expect(']');
        return result;
      }
    }

    private String string() {
      expect('"');
      StringBuilder out = new StringBuilder();
      while (!done()) {
        char c = text.charAt(pos++);
        if (c == '"') return out.toString();
        if (c != '\\') { out.append(c); continue; }
        char escape = text.charAt(pos++);
        switch (escape) {
          case '"': out.append('"'); break;
          case '\\': out.append('\\'); break;
          case '/': out.append('/'); break;
          case 'b': out.append('\b'); break;
          case 'f': out.append('\f'); break;
          case 'n': out.append('\n'); break;
          case 'r': out.append('\r'); break;
          case 't': out.append('\t'); break;
          case 'u':
            out.append((char) Integer.parseInt(text.substring(pos, pos + 4), 16));
            pos += 4;
            break;
          default: throw new IllegalArgumentException("Bad JSON escape \\" + escape);
        }
      }
      throw new IllegalArgumentException("Unterminated JSON string");
    }

    private Object number() {
      int start = pos;
      while (pos < text.length() && "+-0123456789.eE".indexOf(text.charAt(pos)) >= 0) pos++;
      String token = text.substring(start, pos);
      if (token.isEmpty()) throw new IllegalArgumentException("Bad JSON value at " + start);
      if (token.indexOf('.') >= 0 || token.indexOf('e') >= 0 || token.indexOf('E') >= 0) {
        return Double.parseDouble(token);
      }
      return Long.parseLong(token);
    }

    private void expect(char c) {
      if (done() || text.charAt(pos) != c) throw new IllegalArgumentException("Expected '" + c + "' at " + pos);
      pos++;
    }
  }
}

/* ------------------------------ DAP channel -------------------------------- */

/** Content-Length framed DAP messages over stdin/stdout. */
final class DapIo {
  private final InputStream in = System.in;
  private final OutputStream out = System.out;
  private final Object writeLock = new Object();
  private final AtomicLong sequence = new AtomicLong(1);

  long nextSeq() {
    return sequence.getAndIncrement();
  }

  Map<String, Object> read() throws IOException {
    int length = -1;
    for (;;) {
      String line = readLine();
      if (line == null) return null;
      if (line.isEmpty()) break;
      int colon = line.indexOf(':');
      if (colon > 0 && line.substring(0, colon).trim().equalsIgnoreCase("Content-Length")) {
        length = Integer.parseInt(line.substring(colon + 1).trim());
      }
    }
    if (length < 0) return null;
    byte[] body = in.readNBytes(length);
    if (body.length != length) return null;
    Object parsed = Json.parse(new String(body, StandardCharsets.UTF_8));
    if (!(parsed instanceof Map)) throw new IOException("DAP message is not a JSON object");
    @SuppressWarnings("unchecked")
    Map<String, Object> message = (Map<String, Object>) parsed;
    return message;
  }

  private String readLine() throws IOException {
    ByteArrayOutputStream buffer = new ByteArrayOutputStream();
    int c;
    while ((c = in.read()) >= 0) {
      if (c == '\n') break;
      if (c != '\r') buffer.write(c);
    }
    if (c < 0 && buffer.size() == 0) return null;
    return buffer.toString(StandardCharsets.UTF_8);
  }

  void write(Map<String, Object> message) {
    byte[] body = Json.write(message).getBytes(StandardCharsets.UTF_8);
    synchronized (writeLock) {
      try {
        out.write(("Content-Length: " + body.length + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(body);
        out.flush();
      } catch (IOException error) {
        throw new RuntimeException("Could not write a DAP message", error);
      }
    }
  }
}

/* ------------------------------ DAP session -------------------------------- */

/** One requested breakpoint, kept so it can bind when its class loads. */
final class BpSpec {
  final String file;
  final int line;
  final String condition;
  final String logMessage;
  BreakpointRequest request;

  BpSpec(String file, int line, String condition, String logMessage) {
    this.file = file;
    this.line = line;
    this.condition = condition;
    this.logMessage = logMessage;
  }
}

/** A variable name and its JDI value, captured when a scope is read. */
final class NamedValue {
  final String name;
  final Value value;

  NamedValue(String name, Value value) {
    this.name = name;
    this.value = value;
  }
}

final class Session {
  private final DapIo io;
  private final Object lock = new Object();

  private VirtualMachine vm;
  private EventRequestManager requests;
  private EventQueue queue;

  private final Map<Integer, StackFrame> frames = new LinkedHashMap<>();
  private final Map<Integer, Object> handles = new HashMap<>();
  private int nextFrameId = 1;
  private int nextHandle = 1;

  private final Map<String, List<BpSpec>> breakpointsByFile = new HashMap<>();
  private final Map<BreakpointRequest, BpSpec> breakpointSpecs = new HashMap<>();
  private final Map<String, BreakpointRequest> breakpointLocations = new HashMap<>();

  private ThreadReference stoppedThread;
  private EventSet stoppedSet;
  private StepRequest activeStep;
  private EventSet startupSet;
  private String launchProgram;
  private boolean configured;
  private boolean terminated;

  Session(DapIo io) {
    this.io = io;
  }

  /* ------------------------------- requests ------------------------------ */

  void handle(Map<String, Object> request) {
    Object commandValue = request.get("command");
    String command = commandValue == null ? "" : String.valueOf(commandValue);
    Map<String, Object> arguments = map(request.get("arguments"));
    try {
      switch (command) {
        case "initialize":
          initialize(request);
          break;
        case "launch":
          launch(request, arguments);
          break;
        case "configurationDone":
          configurationDone(request);
          break;
        case "setBreakpoints":
          setBreakpoints(request, arguments);
          break;
        case "setExceptionBreakpoints":
          respond(request, object());
          break;
        case "threads":
          threads(request);
          break;
        case "stackTrace":
          stackTrace(request, arguments);
          break;
        case "scopes":
          scopes(request, arguments);
          break;
        case "variables":
          variables(request, arguments);
          break;
        case "evaluate":
          evaluate(request, arguments);
          break;
        case "continue":
          resume(request, "continue", StepRequest.STEP_OVER);
          break;
        case "next":
          resume(request, "next", StepRequest.STEP_OVER);
          break;
        case "stepIn":
          resume(request, "stepIn", StepRequest.STEP_INTO);
          break;
        case "stepOut":
          resume(request, "stepOut", StepRequest.STEP_OUT);
          break;
        case "pause":
          pause(request);
          break;
        case "disconnect":
        case "terminate":
          disconnect(request);
          break;
        default:
          respondError(request, "Unsupported request: " + command);
      }
    } catch (Exception error) {
      respondError(request, describe(error));
    }
  }

  private void initialize(Map<String, Object> request) {
    respond(
        request,
        object(
            "supportsConfigurationDoneRequest", true,
            "supportsEvaluateForHovers", true,
            "supportsConditionalBreakpoints", true,
            "supportsLogPoints", true,
            "supportsTerminateRequest", true,
            "supportTerminateDebuggee", true,
            "supportsDelayedStackTraceLoading", false,
            "exceptionBreakpointFilters", new ArrayList<>()));
  }

  private void launch(Map<String, Object> request, Map<String, Object> arguments) {
    String mainClass = text(arguments.get("mainClass"));
    String classpath = text(arguments.get("classpath"));
    launchProgram = text(arguments.get("program"));
    if (mainClass == null || mainClass.isEmpty()) {
      respondError(request, "launch is missing a main class");
      event("initialized", object());
      return;
    }
    LaunchingConnector connector = Bootstrap.virtualMachineManager().defaultConnector();
    Map<String, Connector.Argument> defaults = connector.defaultArguments();
    defaults.get("main").setValue(mainClass);
    StringBuilder options = new StringBuilder();
    if (classpath != null && !classpath.isEmpty()) options.append("-cp ").append(classpath).append(' ');
    options.append("-Dfile.encoding=UTF-8");
    defaults.get("options").setValue(options.toString());
    defaults.get("suspend").setValue("true");

    VirtualMachine launched;
    try {
      launched = connector.launch(defaults);
    } catch (Exception error) {
      respondError(request, "Could not launch " + mainClass + ": " + describeLaunch(error));
      // The client waits for `initialized` before sending configurationDone,
      // so still send it; the failed launch response ends the session.
      event("initialized", object());
      return;
    }

    synchronized (lock) {
      vm = launched;
      requests = launched.eventRequestManager();
      queue = launched.eventQueue();
    }

    ClassPrepareRequest prepare = requests.createClassPrepareRequest();
    prepare.setSuspendPolicy(EventRequest.SUSPEND_ALL);
    prepare.enable();
    VMDeathRequest death = requests.createVMDeathRequest();
    death.setSuspendPolicy(EventRequest.SUSPEND_ALL);
    death.enable();

    startOutputPumps(launched.process());
    Thread events = new Thread(this::eventLoop, "jdi-events");
    events.setDaemon(true);
    events.start();

    respond(request, object());
    event("initialized", object());
  }

  private void configurationDone(Map<String, Object> request) {
    EventSet startup;
    synchronized (lock) {
      configured = true;
      startup = startupSet;
      startupSet = null;
    }
    respond(request, object());
    if (startup != null) resumeSet(startup);
    else {
      VirtualMachine machine = machine();
      if (machine != null) {
        try {
          machine.resume();
        } catch (RuntimeException ignored) {
          // The VM is already running or gone.
        }
      }
    }
  }

  private void setBreakpoints(Map<String, Object> request, Map<String, Object> arguments) {
    String file = sourcePath(arguments.get("source"));
    if (file == null) {
      respondError(request, "setBreakpoints is missing a source path");
      return;
    }
    List<BpSpec> specs = new ArrayList<>();
    for (Object entry : list(arguments.get("breakpoints"))) {
      Map<String, Object> breakpoint = map(entry);
      specs.add(
          new BpSpec(
              file,
              integer(breakpoint.get("line"), 0),
              text(breakpoint.get("condition")),
              text(breakpoint.get("logMessage"))));
    }

    synchronized (lock) {
      List<BpSpec> previous = breakpointsByFile.put(file, specs);
      if (previous != null) removeSpecs(previous);
    }

    List<ReferenceType> classes = classes();
    for (ReferenceType type : classes) {
      if (!matchesSource(type, file)) continue;
      for (BpSpec spec : specs) resolve(spec, type);
    }

    boolean loaded = false;
    for (ReferenceType type : classes) {
      if (matchesSource(type, file)) {
        loaded = true;
        break;
      }
    }
    List<Object> results = new ArrayList<>();
    for (BpSpec spec : specs) {
      Map<String, Object> entry = object("line", spec.line);
      if (spec.request != null || !loaded) {
        entry.put("verified", true);
      } else {
        entry.put("verified", false);
        entry.put("message", "No executable code at line " + spec.line + " in " + file);
      }
      results.add(entry);
    }
    respond(request, object("breakpoints", results));
  }

  private void threads(Map<String, Object> request) {
    List<Object> entries = new ArrayList<>();
    for (ThreadReference thread : threads()) {
      try {
        entries.add(object("id", thread.uniqueID(), "name", thread.name()));
      } catch (RuntimeException ignored) {
        // A thread that died between listing and reading its name.
      }
    }
    respond(request, object("threads", entries));
  }

  private void stackTrace(Map<String, Object> request, Map<String, Object> arguments) {
    ThreadReference thread = thread(integer(arguments.get("threadId"), -1));
    if (thread == null) {
      respondError(request, "Unknown thread");
      return;
    }
    List<StackFrame> trace;
    try {
      trace = thread.frames();
    } catch (IncompatibleThreadStateException error) {
      respondError(request, "Thread is not suspended");
      return;
    } catch (RuntimeException error) {
      respondError(request, describe(error));
      return;
    }
    int start = Math.max(0, integer(arguments.get("startFrame"), 0));
    int levels = integer(arguments.get("levels"), 0);
    int end = levels > 0 ? Math.min(trace.size(), start + levels) : trace.size();
    List<Object> stackFrames = new ArrayList<>();
    synchronized (lock) {
      frames.clear();
      nextFrameId = 1;
      for (int index = start; index < end; index++) {
        StackFrame frame = trace.get(index);
        int id = nextFrameId++;
        frames.put(id, frame);
        Location location = frame.location();
        Map<String, Object> source = new LinkedHashMap<>();
        source.put("name", sourceName(location));
        String path = sourcePath(location);
        if (path != null) source.put("path", displaySourcePath(path));
        stackFrames.add(
            object(
                "id", id,
                "name", location.method().name(),
                "line", location.lineNumber(),
                "column", 1,
                "source", source));
      }
    }
    respond(request, object("stackFrames", stackFrames, "totalFrames", trace.size()));
  }

  private void scopes(Map<String, Object> request, Map<String, Object> arguments) {
    StackFrame frame = frame(integer(arguments.get("frameId"), -1));
    if (frame == null) {
      respondError(request, "Unknown stack frame");
      return;
    }
    List<Object> scopes = new ArrayList<>();
    try {
      List<LocalVariable> locals = frame.visibleVariables();
      List<NamedValue> values = new ArrayList<>();
      for (LocalVariable local : locals) {
        values.add(new NamedValue(local.name(), frame.getValue(local)));
      }
      scopes.add(
          object(
              "name", "Locals",
              "variablesReference", addHandle(values),
              "expensive", false));
    } catch (AbsentInformationException ignored) {
      // Compiled without local variable debug info; `this` may still work.
    } catch (RuntimeException ignored) {
      // The frame became invalid.
    }
    try {
      ObjectReference self = frame.thisObject();
      if (self != null) {
        scopes.add(
            object(
                "name", "this",
                "variablesReference", addHandle(self),
                "expensive", false));
      }
    } catch (RuntimeException ignored) {
      // Static frame or invalid frame.
    }
    respond(request, object("scopes", scopes));
  }

  private void variables(Map<String, Object> request, Map<String, Object> arguments) {
    Object target;
    synchronized (lock) {
      target = handles.get(integer(arguments.get("variablesReference"), 0));
    }
    List<Object> variables = new ArrayList<>();
    if (target instanceof List) {
      for (Object entry : (List<?>) target) {
        NamedValue named = (NamedValue) entry;
        variables.add(variable(named.name, named.value));
      }
    } else if (target instanceof Value) {
      variables.addAll(children((Value) target));
    }
    respond(request, object("variables", variables));
  }

  private void evaluate(Map<String, Object> request, Map<String, Object> arguments) {
    StackFrame frame = frame(integer(arguments.get("frameId"), -1));
    if (frame == null) {
      synchronized (lock) {
        for (StackFrame candidate : frames.values()) {
          frame = candidate;
          break;
        }
      }
    }
    if (frame == null) {
      respondError(request, "No paused stack frame to evaluate in");
      return;
    }
    String expression = text(arguments.get("expression"));
    try {
      Value value = evaluateExpression(expression, frame);
      respond(
          request,
          object(
              "result", format(value),
              "type", value == null ? "void" : value.type().name(),
              "variablesReference", expandable(value) ? addHandle(value) : 0));
    } catch (Exception error) {
      respond(
          request,
          object(
              "result", "Error: " + describe(error),
              "type", "error",
              "variablesReference", 0));
    }
  }

  private void resume(Map<String, Object> request, String command, int depth) {
    ThreadReference thread;
    EventSet set;
    synchronized (lock) {
      thread = stoppedThread;
      set = stoppedSet;
      stoppedSet = null;
      stoppedThread = null;
      frames.clear();
      handles.clear();
      if (activeStep != null && requests != null) {
        requests.deleteEventRequest(activeStep);
        activeStep = null;
      }
    }
    if (thread == null) {
      respondError(request, "The debuggee is not paused");
      return;
    }
    if (!command.equals("continue")) {
      synchronized (lock) {
        if (requests != null) {
          StepRequest step = requests.createStepRequest(thread, StepRequest.STEP_LINE, depth);
          step.addCountFilter(1);
          step.setSuspendPolicy(EventRequest.SUSPEND_ALL);
          step.enable();
          activeStep = step;
        }
      }
    }
    respond(request, object());
    event("continued", object("threadId", thread.uniqueID(), "allThreadsContinued", true));
    if (set != null) {
      resumeSet(set);
    } else {
      VirtualMachine machine = machine();
      if (machine != null) {
        try {
          machine.resume();
        } catch (RuntimeException ignored) {
          // The VM is already running or gone.
        }
      }
    }
  }

  private void pause(Map<String, Object> request) {
    VirtualMachine machine = machine();
    if (machine == null) {
      respondError(request, "The debuggee is not running");
      return;
    }
    machine.suspend();
    ThreadReference thread = pickThread();
    synchronized (lock) {
      stoppedSet = null;
      stoppedThread = thread;
      frames.clear();
      handles.clear();
    }
    respond(request, object());
    if (thread != null) {
      event(
          "stopped",
          object(
              "reason", "pause",
              "threadId", thread.uniqueID(),
              "allThreadsStopped", true));
    }
  }

  private void disconnect(Map<String, Object> request) {
    VirtualMachine machine = machine();
    if (machine != null) {
      try {
        machine.exit(0);
      } catch (RuntimeException ignored) {
        // Already terminated.
      }
    }
    respond(request, object());
    synchronized (lock) {
      terminated = true;
    }
  }

  /* ------------------------------- JDI events ----------------------------- */

  private void eventLoop() {
    while (true) {
      EventSet set;
      try {
        set = queue.remove();
      } catch (InterruptedException error) {
        return;
      } catch (RuntimeException error) {
        finish();
        return;
      }
      boolean resume = true;
      try {
        for (Event event : set) {
          if (event instanceof VMStartEvent) {
            synchronized (lock) {
              if (!configured) {
                startupSet = set;
                resume = false;
              }
            }
          } else if (event instanceof ClassPrepareEvent) {
            classPrepared(((ClassPrepareEvent) event).referenceType());
          } else if (event instanceof BreakpointEvent) {
            resume = breakpointHit(set, (BreakpointEvent) event);
          } else if (event instanceof StepEvent) {
            resume = stepHit(set, (StepEvent) event);
          } else if (event instanceof VMDeathEvent || event instanceof VMDisconnectEvent) {
            finish();
            return;
          }
        }
      } catch (RuntimeException error) {
        finish();
        return;
      }
      if (resume) {
        try {
          set.resume();
        } catch (VMDisconnectedException error) {
          finish();
          return;
        } catch (RuntimeException ignored) {
          // Already resumed (configurationDone may have resumed startup).
        }
      }
    }
  }

  private void classPrepared(ReferenceType type) {
    List<Map.Entry<String, List<BpSpec>>> entries;
    synchronized (lock) {
      entries = new ArrayList<>(breakpointsByFile.entrySet());
    }
    for (Map.Entry<String, List<BpSpec>> entry : entries) {
      if (!matchesSource(type, entry.getKey())) continue;
      for (BpSpec spec : entry.getValue()) resolve(spec, type);
    }
  }

  private boolean breakpointHit(EventSet set, BreakpointEvent event) {
    BpSpec spec;
    synchronized (lock) {
      spec = breakpointSpecs.get(event.request());
    }
    if (spec == null) {
      stop(set, event.thread(), "breakpoint");
      return false;
    }
    if (spec.condition != null && !spec.condition.isBlank()) {
      boolean hit;
      try {
        hit = truthy(evaluateExpression(spec.condition, event.thread().frame(0)));
      } catch (Exception error) {
        output("stderr", "Breakpoint condition failed: " + describe(error) + "\n");
        hit = true;
      }
      if (!hit) return true;
    }
    if (spec.logMessage != null) {
      output("stdout", interpolate(spec.logMessage, event.thread()) + "\n");
      return true;
    }
    stop(set, event.thread(), "breakpoint");
    return false;
  }

  private boolean stepHit(EventSet set, StepEvent event) {
    synchronized (lock) {
      if (requests != null && activeStep != null) {
        requests.deleteEventRequest(activeStep);
        activeStep = null;
      }
    }
    stop(set, event.thread(), "step");
    return false;
  }

  private void stop(EventSet set, ThreadReference thread, String reason) {
    synchronized (lock) {
      stoppedSet = set;
      stoppedThread = thread;
      frames.clear();
      handles.clear();
      nextFrameId = 1;
      nextHandle = 1;
    }
    event(
        "stopped",
        object(
            "reason", reason,
            "threadId", thread.uniqueID(),
            "allThreadsStopped", true));
  }

  private void finish() {
    boolean announce;
    synchronized (lock) {
      announce = !terminated;
      terminated = true;
    }
    if (announce) event("terminated", object());
  }

  /* ------------------------------- variables ------------------------------ */

  private Map<String, Object> variable(String name, Value value) {
    Map<String, Object> entry = object("name", name, "value", format(value));
    if (value != null) entry.put("type", value.type().name());
    entry.put("variablesReference", expandable(value) ? addHandle(value) : 0);
    return entry;
  }

  private List<Object> children(Value value) {
    List<Object> children = new ArrayList<>();
    try {
      if (value instanceof ArrayReference) {
        ArrayReference array = (ArrayReference) value;
        List<Value> values = array.getValues();
        for (int index = 0; index < values.size(); index++) {
          children.add(variable("[" + index + "]", values.get(index)));
        }
      } else if (value instanceof ObjectReference) {
        ObjectReference object = (ObjectReference) value;
        for (Field field : object.referenceType().allFields()) {
          try {
            Value fieldValue = object.getValue(field);
            String name =
                field.isStatic()
                    ? field.declaringType().name() + "." + field.name()
                    : field.name();
            children.add(variable(name, fieldValue));
          } catch (RuntimeException ignored) {
            // A field that cannot be read right now.
          }
        }
      }
    } catch (RuntimeException ignored) {
      // The object became invalid.
    }
    return children;
  }

  private int addHandle(Object target) {
    synchronized (lock) {
      int reference = nextHandle++;
      handles.put(reference, target);
      return reference;
    }
  }

  private static boolean expandable(Value value) {
    return value instanceof ObjectReference && !(value instanceof StringReference);
  }

  private static String format(Value value) {
    if (value == null) return "null";
    String text;
    if (value instanceof StringReference) {
      text = Json.write(((StringReference) value).value());
    } else if (value instanceof ArrayReference) {
      ArrayReference array = (ArrayReference) value;
      text = array.referenceType().name() + " (length " + array.length() + ")";
    } else if (value instanceof ObjectReference) {
      text = value.type().name() + " @" + ((ObjectReference) value).uniqueID();
    } else {
      text = value.toString();
    }
    text = text.replace("\n", "\\n").replace("\r", "\\r");
    return text.length() > 240 ? text.substring(0, 237) + "..." : text;
  }

  private static boolean truthy(Value value) {
    if (value == null) return false;
    if (value instanceof BooleanValue) return ((BooleanValue) value).value();
    if (value instanceof PrimitiveValue) {
      return !String.valueOf(value).equals("0") && !String.valueOf(value).equals("false");
    }
    return true;
  }

  /**
   * Evaluates a Java expression in a frame with the expression parser the JDK
   * ships for jdb (jdk.jdi's com.sun.tools.example.debug.expr, enabled with
   * --add-exports). It understands locals, fields, indexing, calls, casts and
   * arithmetic, which is far more than a hand-written JDI evaluator would.
   */
  private static Value evaluateExpression(String expression, StackFrame frame) throws Exception {
    return ExpressionParser.evaluate(expression, frame.virtualMachine(), () -> frame);
  }

  private String interpolate(String template, ThreadReference thread) {
    StringBuilder out = new StringBuilder();
    int index = 0;
    while (index < template.length()) {
      int open = template.indexOf('{', index);
      int close = open < 0 ? -1 : template.indexOf('}', open + 1);
      if (open < 0 || close < 0) {
        out.append(template, index, template.length());
        break;
      }
      out.append(template, index, open);
      String expression = template.substring(open + 1, close);
      try {
        out.append(format(evaluateExpression(expression, thread.frame(0))));
      } catch (Exception error) {
        out.append('<').append(describe(error)).append('>');
      }
      index = close + 1;
    }
    return out.toString();
  }

  /* ------------------------------- helpers -------------------------------- */

  private void resolve(BpSpec spec, ReferenceType type) {
    synchronized (lock) {
      if (requests == null) return;
      try {
        for (Location location : type.locationsOfLine(spec.line)) {
          String key = locationKey(location);
          BreakpointRequest request = breakpointLocations.get(key);
          if (request == null) {
            request = requests.createBreakpointRequest(location);
            request.setSuspendPolicy(EventRequest.SUSPEND_ALL);
            request.enable();
            breakpointLocations.put(key, request);
            breakpointSpecs.put(request, spec);
          }
          if (spec.request == null) spec.request = request;
        }
      } catch (AbsentInformationException ignored) {
        // No line table for this class.
      } catch (RuntimeException ignored) {
        // The class went away while binding.
      }
    }
  }

  private void removeSpecs(List<BpSpec> specs) {
    Set<BreakpointRequest> doomed = new HashSet<>();
    for (BpSpec spec : specs) {
      if (spec.request == null) continue;
      doomed.add(spec.request);
      spec.request = null;
    }
    for (BreakpointRequest request : doomed) {
      if (requests != null) {
        try {
          requests.deleteEventRequest(request);
        } catch (RuntimeException ignored) {
          // Already gone with the VM.
        }
      }
      breakpointSpecs.remove(request);
      breakpointLocations.values().removeIf(candidate -> candidate == request);
    }
  }

  private static String locationKey(Location location) {
    return location.method().declaringType().name()
        + "#"
        + location.method().name()
        + "@"
        + location.codeIndex();
  }

  private static boolean matchesSource(ReferenceType type, String file) {
    String name = file.substring(file.lastIndexOf('/') + 1);
    try {
      for (String path : type.sourcePaths(null)) {
        if (path.equals(file) || path.endsWith("/" + name)) return true;
      }
    } catch (AbsentInformationException ignored) {
      // Fall back to the source name.
    }
    try {
      String source = type.sourceName();
      return source != null && source.equals(name);
    } catch (AbsentInformationException ignored) {
      return false;
    }
  }

  private static String sourceName(Location location) {
    try {
      return location.sourceName();
    } catch (AbsentInformationException ignored) {
      return location.method().declaringType().name();
    }
  }

  private static String sourcePath(Location location) {
    try {
      return location.sourcePath();
    } catch (AbsentInformationException ignored) {
      return null;
    }
  }

  /** Frames report the class file's source name; show the real file when known. */
  private String displaySourcePath(String path) {
    if (path == null || path.startsWith("/")) return path;
    String program = launchProgram;
    if (program != null && (program.equals(path) || program.endsWith("/" + path))) return program;
    return path;
  }

  private VirtualMachine machine() {
    synchronized (lock) {
      return vm;
    }
  }

  private List<ReferenceType> classes() {
    VirtualMachine machine = machine();
    if (machine == null) return List.of();
    try {
      return machine.allClasses();
    } catch (RuntimeException ignored) {
      return List.of();
    }
  }

  private List<ThreadReference> threads() {
    VirtualMachine machine = machine();
    if (machine == null) return List.of();
    try {
      return machine.allThreads();
    } catch (RuntimeException ignored) {
      return List.of();
    }
  }

  private ThreadReference thread(long id) {
    for (ThreadReference thread : threads()) {
      if (thread.uniqueID() == id) return thread;
    }
    return null;
  }

  private ThreadReference pickThread() {
    ThreadReference first = null;
    for (ThreadReference thread : threads()) {
      if (first == null) first = thread;
      try {
        if ("main".equals(thread.name())) return thread;
      } catch (RuntimeException ignored) {
        // Keep looking.
      }
    }
    return first;
  }

  private StackFrame frame(int id) {
    synchronized (lock) {
      return frames.get(id);
    }
  }

  private void startOutputPumps(Process process) {
    if (process == null) return;
    pump(process.getInputStream(), "stdout");
    pump(process.getErrorStream(), "stderr");
  }

  private void pump(InputStream stream, String category) {
    Thread thread =
        new Thread(
            () -> {
              byte[] buffer = new byte[4096];
              try (InputStream input = stream) {
                int count;
                while ((count = input.read(buffer)) >= 0) {
                  if (count == 0) continue;
                  output(category, new String(buffer, 0, count, StandardCharsets.UTF_8));
                }
              } catch (IOException ignored) {
                // The debuggee exited.
              }
            },
            "jdi-" + category);
    thread.setDaemon(true);
    thread.start();
  }

  private void output(String category, String text) {
    if (text.isEmpty()) return;
    event("output", object("category", category, "output", text));
  }

  private void resumeSet(EventSet set) {
    try {
      set.resume();
    } catch (RuntimeException ignored) {
      // Already resumed or the VM is gone.
    }
  }

  void shutdown() {
    VirtualMachine machine = machine();
    if (machine == null) return;
    try {
      machine.exit(0);
    } catch (RuntimeException ignored) {
      // Already gone.
    }
    try {
      machine.dispose();
    } catch (RuntimeException ignored) {
      // Already gone.
    }
  }

  private void respond(Map<String, Object> request, Object body) {
    Map<String, Object> message = new LinkedHashMap<>();
    message.put("seq", io.nextSeq());
    message.put("type", "response");
    message.put("request_seq", request.get("seq"));
    message.put("success", true);
    message.put("command", request.get("command"));
    if (body != null) message.put("body", body);
    io.write(message);
  }

  private void respondError(Map<String, Object> request, String message) {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("seq", io.nextSeq());
    response.put("type", "response");
    response.put("request_seq", request.get("seq"));
    response.put("success", false);
    response.put("command", request.get("command"));
    response.put("message", message);
    io.write(response);
  }

  private void event(String name, Object body) {
    Map<String, Object> message = new LinkedHashMap<>();
    message.put("seq", io.nextSeq());
    message.put("type", "event");
    message.put("event", name);
    message.put("body", body);
    io.write(message);
  }

  private static Map<String, Object> object(Object... pairs) {
    Map<String, Object> result = new LinkedHashMap<>();
    for (int index = 0; index + 1 < pairs.length; index += 2) {
      result.put(String.valueOf(pairs[index]), pairs[index + 1]);
    }
    return result;
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> map(Object value) {
    return value instanceof Map ? (Map<String, Object>) value : Map.of();
  }

  private static List<?> list(Object value) {
    return value instanceof List ? (List<?>) value : List.of();
  }

  private static String text(Object value) {
    return value == null ? null : String.valueOf(value);
  }

  private static int integer(Object value, int fallback) {
    return value instanceof Number ? ((Number) value).intValue() : fallback;
  }

  private static String sourcePath(Object source) {
    if (!(source instanceof Map)) return null;
    return text(((Map<?, ?>) source).get("path"));
  }

  private static String describe(Throwable error) {
    String message = error.getMessage();
    return message == null || message.isEmpty()
        ? error.getClass().getSimpleName()
        : error.getClass().getSimpleName() + ": " + message;
  }

  private static String describeLaunch(Exception error) {
    if (!(error instanceof VMStartException)) return describe(error);
    VMStartException start = (VMStartException) error;
    Process process = start.process();
    StringBuilder detail = new StringBuilder(describe(error));
    try {
      process.waitFor(2, TimeUnit.SECONDS);
      String stderr = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8).trim();
      String stdout = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).trim();
      if (!stdout.isEmpty()) detail.append(": ").append(stdout);
      if (!stderr.isEmpty()) detail.append(": ").append(stderr);
    } catch (IOException | InterruptedException ignored) {
      // Best effort only.
    }
    return detail.toString();
  }
}
