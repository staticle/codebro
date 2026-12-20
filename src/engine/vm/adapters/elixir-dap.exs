# codebro's Elixir DAP adapter.
#
# Runs on the guest's Elixir and speaks the Debug Adapter Protocol on
# stdin/stdout. The program is executed as a script: its module definitions are
# compiled, loaded and interpreted with OTP's `:int`, then the remaining
# top-level expressions run, so breakpoints inside the module bodies hit.
#
# stdout carries DAP only. The adapter moves its own group leader to a server
# that forwards text to stderr, and the debuggee gets an IO server that turns
# its output into DAP `output` events.
#
# Only the DAP surface the codebro debug dock uses is implemented.

defmodule CodebroDap.Transport do
  @moduledoc false

  @doc "Reads one Content-Length framed DAP message from an IO device."
  def read_message(device) do
    case read_headers(device, []) do
      :eof -> :eof
      {:ok, length} -> read_body(device, length, <<>>)
    end
  end

  defp read_headers(device, acc) do
    case IO.binread(device, :line) do
      :eof ->
        :eof

      {:error, _reason} ->
        :eof

      line ->
        text = line |> to_string() |> String.trim()
        if text == "", do: finish_headers(acc), else: read_headers(device, [text | acc])
    end
  end

  defp finish_headers(acc) do
    length =
      acc
      |> Enum.reverse()
      |> Enum.find_value(fn line ->
        case Regex.run(~r/Content-Length:\s*(\d+)/i, line) do
          [_, value] -> String.to_integer(value)
          _ -> nil
        end
      end)
    if is_integer(length) and length > 0, do: {:ok, length}, else: :eof
  end

  defp read_body(_device, 0, acc), do: decode(acc)

  defp read_body(device, remaining, acc) do
    case IO.binread(device, remaining) do
      :eof -> :eof
      {:error, _reason} -> :eof
      "" -> :eof
      data -> read_body(device, remaining - byte_size(data), acc <> data)
    end
  end

  defp decode(body) do
    case JSON.decode(body) do
      {:ok, message} -> {:ok, message}
      {:error, _reason} -> :error
    end
  end
end

defmodule CodebroDap.Wire do
  @moduledoc false

  @doc "Writes one DAP message with Content-Length framing."
  def write(device, message) do
    body = JSON.encode!(message)
    IO.binwrite(device, ["Content-Length: ", Integer.to_string(byte_size(body)), "\r\n\r\n", body])
  end
end

defmodule CodebroDap.Output do
  @moduledoc false

  # A minimal IO server. The adapter's own output is tagged :stderr and goes to
  # the real stderr; the debuggee's output is tagged :output and becomes DAP
  # `output` events.
  def start(owner, tag) do
    spawn(fn -> loop(owner, tag) end)
  end

  defp loop(owner, tag) do
    receive do
      {:io_request, from, reply_as, request} ->
        reply = handle(request, owner, tag)
        send(from, {:io_reply, reply_as, reply})
        loop(owner, tag)

      _other ->
        loop(owner, tag)
    end
  end

  defp handle({:put_chars, chars}, owner, tag), do: emit(owner, tag, chars)
  defp handle({:put_chars, _encoding, chars}, owner, tag), do: emit(owner, tag, chars)

  defp handle({:put_chars, module, function, args}, owner, tag) do
    emit(owner, tag, apply(module, function, args))
  end

  defp handle({:requests, requests}, owner, tag) do
    Enum.each(requests, fn request -> handle(request, owner, tag) end)
    :ok
  end

  defp handle({:getopts}, _owner, _tag), do: []
  defp handle({:get_geometry}, _owner, _tag), do: {:error, :enotsup}
  defp handle(_request, _owner, _tag), do: :ok

  defp emit(owner, tag, chars) do
    text = to_text(chars)
    if text != "", do: send(owner, {tag, text})
    :ok
  end

  defp to_text(chars) do
    IO.chardata_to_string(chars)
  rescue
    _error -> inspect(chars)
  end
end

defmodule CodebroDap.Bindings do
  @moduledoc false

  # The interpreter reports compiler-versioned names such as `_x@1`. Map them
  # back to the names a user can type, keeping the newest version of each.
  def normalize(bindings) do
    bindings
    |> Enum.group_by(fn {key, _value} -> classic(key) end)
    |> Enum.reject(fn {key, _versions} ->
      key |> Atom.to_string() |> String.starts_with?("_")
    end)
    |> Enum.map(fn {key, versions} ->
      {_versioned, value} = Enum.max_by(versions, fn {versioned, _value} -> versioned end)
      {key, value}
    end)
  end

  defp classic(key) do
    key
    |> Atom.to_string()
    |> String.replace(~r/_(.*)@\d+/, "\\1")
    |> String.to_atom()
  end
end

defmodule CodebroDap.Values do
  @moduledoc false

  @max_children 100

  def describe(term), do: inspect(term, limit: 50, printable_limit: 200, width: 120)

  def type_name(%{__struct__: module}), do: inspect(module)
  def type_name(term) when is_map(term), do: "map"
  def type_name(term) when is_tuple(term), do: "tuple"
  def type_name(term) when is_list(term), do: "list"
  def type_name(term) when is_binary(term), do: "binary"
  def type_name(term) when is_bitstring(term), do: "bitstring"
  def type_name(term) when is_integer(term), do: "integer"
  def type_name(term) when is_float(term), do: "float"
  def type_name(term) when is_atom(term), do: "atom"
  def type_name(term) when is_pid(term), do: "pid"
  def type_name(term) when is_function(term), do: "function"
  def type_name(term) when is_port(term), do: "port"
  def type_name(term) when is_reference(term), do: "reference"
  def type_name(_term), do: "term"

  def expandable?(term) when is_map(term), do: map_size(term) > 0
  def expandable?(term) when is_tuple(term), do: tuple_size(term) > 0
  def expandable?(term) when is_list(term), do: term != []
  def expandable?(_term), do: false

  def children(%{__struct__: _module} = term) do
    term
    |> Map.from_struct()
    |> Enum.take(@max_children)
    |> Enum.map(fn {key, value} -> {inspect(key), value} end)
  end

  def children(term) when is_map(term) do
    term
    |> Enum.take(@max_children)
    |> Enum.map(fn {key, value} -> {inspect(key), value} end)
  end

  def children(term) when is_tuple(term) do
    term
    |> Tuple.to_list()
    |> Enum.with_index()
    |> Enum.take(@max_children)
    |> Enum.map(fn {value, index} -> {Integer.to_string(index), value} end)
  end

  def children(term) when is_list(term), do: list_children(term, 0, [])

  def children(_term), do: []

  defp list_children([head | tail], index, acc) when index < @max_children do
    list_children(tail, index + 1, [{Integer.to_string(index), head} | acc])
  end

  defp list_children([], _index, acc), do: Enum.reverse(acc)

  defp list_children(tail, _index, acc), do: Enum.reverse([{"tail", tail} | acc])
end

defmodule CodebroDap.Hook do
  @moduledoc false

  # The interpreter spawns these functions when an interpreted process stops.
  def on_break(pid, owner), do: send(owner, {:int_stop, pid})
  def on_attach(pid, owner), do: send(owner, {:int_attach, pid})
end

defmodule CodebroDap.Session do
  @moduledoc false

  alias CodebroDap.{Bindings, Hook, Output, Transport, Values, Wire}

  defstruct stdio: nil,
            file: nil,
            source: "",
            modules: [],
            script_forms: [],
            breakpoints: %{},
            frames: %{},
            vars: %{},
            paused: %{},
            threads: %{},
            thread_pids: %{},
            sources: %{},
            debuggee: nil,
            seq: 0,
            next_id: 1,
            next_thread: 1,
            current_thread: nil

  @beams_dir "/work/.codebro/elixir-dap/beams"

  def main do
    Process.flag(:trap_exit, true)
    stdio = Process.group_leader()
    stderr = Output.start(self(), :stderr)
    Process.group_leader(self(), stderr)

    owner = self()
    spawn(fn -> read_loop(stdio, owner) end)
    loop(%__MODULE__{stdio: stdio})
  end

  defp read_loop(device, owner) do
    case Transport.read_message(device) do
      :eof ->
        send(owner, :dap_eof)

      {:ok, message} ->
        send(owner, {:dap, message})
        read_loop(device, owner)

      :error ->
        read_loop(device, owner)
    end
  end

  defp loop(state) do
    receive do
      {:dap, request} -> loop(dispatch(request, state))
      :dap_eof -> :ok
      {:int_stop, pid} -> loop(on_stop(state, pid, :breakpoint))
      {:int_attach, pid} -> loop(on_stop(state, pid, :pause))
      {:output, text} -> loop(output_event(state, "stdout", text))
      {:stderr, text} -> write_stderr(text); loop(state)
      {:DOWN, ref, :process, _pid, reason} -> loop(on_debuggee_down(state, ref, reason))
      _other -> loop(state)
    end
  end

  defp write_stderr(text) do
    IO.write(:stderr, text)
  rescue
    _error -> :ok
  end

  # ------------------------------ dispatch ------------------------------

  defp dispatch(%{"type" => "request"} = request, state) do
    command = request["command"] || ""
    arguments = request["arguments"] || %{}

    try do
      handle(command, arguments, request, state)
    rescue
      error -> respond_error(state, request, Exception.message(error))
    catch
      kind, reason ->
        respond_error(state, request, Exception.format(kind, reason, __STACKTRACE__))
    end
  end

  defp dispatch(_message, state), do: state

  defp handle("initialize", _arguments, request, state) do
    respond(state, request, %{
      "supportsConfigurationDoneRequest" => true,
      "supportsEvaluateForHovers" => true,
      "supportsTerminateRequest" => true,
      "exceptionBreakpointFilters" => []
    })
  end

  defp handle("launch", arguments, request, state) do
    case setup(state, arguments) do
      {:ok, state} ->
        # Breakpoints may have been recorded before launch; the modules are
        # interpreted only now.
        state = apply_breakpoints(state, [], Map.get(state.breakpoints, state.file || "", []))
        state |> respond(request, %{}) |> event("initialized", %{})

      {:error, message, state} ->
        state |> output_event("stderr", message <> "\n") |> respond_error(request, message)
    end
  end

  defp handle("configurationDone", _arguments, request, state) do
    state = respond(state, request, %{})
    if state.file, do: start_debuggee(state), else: state
  end

  defp handle("setBreakpoints", arguments, request, state) do
    path = get_in(arguments, ["source", "path"]) || state.file || ""

    lines =
      for breakpoint <- arguments["breakpoints"] || [],
          line = breakpoint["line"],
          is_integer(line),
          do: line

    previous = Map.get(state.breakpoints, path, [])
    state = %{state | breakpoints: Map.put(state.breakpoints, path, lines)}
    state = apply_breakpoints(state, previous, lines)

    verified = state.modules != []

    results =
      for line <- lines do
        if verified do
          %{"verified" => true, "line" => line}
        else
          %{
            "verified" => false,
            "line" => line,
            "message" => "No interpreted module was loaded from #{path}"
          }
        end
      end

    respond(state, request, %{"breakpoints" => results})
  end

  defp handle("setExceptionBreakpoints", _arguments, request, state) do
    respond(state, request, %{})
  end

  defp handle("setFunctionBreakpoints", _arguments, request, state) do
    respond(state, request, %{"breakpoints" => []})
  end

  defp handle("threads", _arguments, request, state) do
    threads =
      state.paused
      |> Map.keys()
      |> Enum.sort()
      |> Enum.map(fn id -> %{"id" => id, "name" => "process #{id}"} end)

    threads =
      if threads == [] and state.debuggee != nil do
        [%{"id" => 1, "name" => "debuggee"}]
      else
        threads
      end

    respond(state, request, %{"threads" => threads})
  end

  defp handle("stackTrace", arguments, request, state) do
    frames =
      case state.paused[arguments["threadId"]] do
        nil ->
          []

        paused ->
          for frame <- paused.frames do
            %{
              "id" => frame.id,
              "name" => frame.name,
              "line" => frame.line,
              "column" => 1,
              "source" => %{"name" => Path.basename(frame.file), "path" => frame.file}
            }
          end
      end

    respond(state, request, %{"stackFrames" => frames, "totalFrames" => length(frames)})
  end

  defp handle("scopes", arguments, request, state) do
    case state.frames[arguments["frameId"]] do
      nil ->
        respond(state, request, %{"scopes" => []})

      frame ->
        bindings = frame_bindings(state, frame)
        {state, reference} = reference(state, {:bindings, bindings})

        respond(state, request, %{
          "scopes" => [
            %{
              "name" => "Locals",
              "presentationHint" => "locals",
              "variablesReference" => reference,
              "expensive" => false
            }
          ]
        })
    end
  end

  defp handle("variables", arguments, request, state) do
    case state.vars[arguments["variablesReference"]] do
      nil ->
        respond(state, request, %{"variables" => []})

      entry ->
        {state, variables} = children(state, entry)
        respond(state, request, %{"variables" => variables})
    end
  end

  defp handle("evaluate", arguments, request, state) do
    expression = arguments["expression"] || ""

    case frame_for(state, arguments["frameId"]) do
      nil ->
        respond_error(state, request, "No stack frame is paused")

      frame ->
        bindings = frame_bindings(state, frame)

        try do
          {value, _binding} =
            Code.eval_string(expression, bindings, file: frame.file, line: frame.line)

          {state, reference} =
            if Values.expandable?(value), do: reference(state, {:value, value}), else: {state, 0}

          respond(state, request, %{
            "result" => Values.describe(value),
            "type" => Values.type_name(value),
            "variablesReference" => reference
          })
        rescue
          error -> respond_error(state, request, Exception.message(error))
        end
    end
  end

  defp handle("pause", _arguments, request, state) do
    case state.debuggee do
      {pid, _reference} ->
        try do
          :int.attach(pid, {Hook, :on_attach, [self()]})
          respond(state, request, %{})
        catch
          _kind, _reason -> respond_error(state, request, "The debuggee is not running interpreted code")
        end

      nil ->
        respond_error(state, request, "No debuggee is running")
    end
  end

  defp handle(command, arguments, request, state)
       when command in ["continue", "next", "stepIn", "stepOut"] do
    thread = arguments["threadId"] || state.current_thread

    case state.paused[thread] do
      nil ->
        respond(state, request, %{"allThreadsContinued" => false})

      paused ->
        action =
          case command do
            "continue" -> :continue
            "next" -> :next
            "stepIn" -> :step
            "stepOut" -> :finish
          end

        safely(fn -> apply(:int, action, [paused.pid]) end)
        state = drop_paused(state, thread)
        respond(state, request, %{"allThreadsContinued" => false})
    end
  end

  defp handle("source", arguments, request, state) do
    path = get_in(arguments, ["source", "path"]) || state.file

    case File.read(path) do
      {:ok, content} ->
        respond(state, request, %{"content" => content})

      {:error, reason} ->
        respond_error(state, request, "Cannot read #{path}: #{to_string(:file.format_error(reason))}")
    end
  end

  defp handle(command, _arguments, request, state) when command in ["disconnect", "terminate"] do
    state = respond(state, request, %{})
    cleanup(state)
    System.halt(0)
  end

  defp handle("attach", _arguments, request, state) do
    respond_error(state, request, "Attaching is not supported; launch the debugger instead")
  end

  defp handle(command, _arguments, request, state) do
    respond_error(state, request, "Unsupported request: #{command}")
  end

  # ------------------------------- setup --------------------------------

  defp setup(state, arguments) do
    file = arguments["program"] || arguments["source"] || "/work/solution.ex"

    with {:ok, source} <- read_source(file),
         {:ok, forms} <- parse_source(source, file) do
      {module_forms, script_forms} = Enum.split_with(forms, &module_form?/1)

      case load_modules(module_forms, file) do
        {:ok, modules} ->
          safely(fn -> :int.auto_attach([:break], {Hook, :on_break, [self()]}) end)

          {:ok,
           %{
             state
             | file: file,
               source: source,
               modules: modules,
               script_forms: script_forms
           }}

        {:error, message} ->
          {:error, message, state}
      end
    else
      {:error, message} -> {:error, message, state}
    end
  end

  defp read_source(file) do
    case File.read(file) do
      {:ok, source} ->
        {:ok, source}

      {:error, reason} ->
        {:error, "Cannot read #{file}: #{to_string(:file.format_error(reason))}"}
    end
  end

  defp parse_source(source, file) do
    case Code.string_to_quoted(source, file: file) do
      {:ok, ast} ->
        {:ok, top_level_forms(ast)}

      {:error, {meta, message, token}} ->
        line = if is_list(meta), do: Keyword.get(meta, :line, 1), else: 1
        detail = if token == "", do: message, else: "#{message} #{inspect(token)}"
        {:error, "Cannot parse #{file}:#{line}: #{detail}"}
    end
  end

  defp top_level_forms({:__block__, _meta, forms}), do: forms
  defp top_level_forms(nil), do: []
  defp top_level_forms(form), do: [form]

  defp module_form?({:defmodule, _meta, _args}), do: true
  defp module_form?({:defprotocol, _meta, _args}), do: true
  defp module_form?({:defimpl, _meta, _args}), do: true
  defp module_form?(_form), do: false

  defp load_modules([], _file), do: {:ok, []}

  defp load_modules(forms, file) do
    compiled = Code.compile_quoted({:__block__, [], forms}, file)
    File.mkdir_p!(@beams_dir)
    Code.prepend_path(@beams_dir)

    for {module, beam} <- compiled do
      File.write!(Path.join(@beams_dir, "#{module}.beam"), beam)
      :code.purge(module)
      :code.delete(module)
      {:module, ^module} = :code.load_file(module)
      {:module, ^module} = :int.i(module)
    end

    {:ok, Enum.map(compiled, fn {module, _beam} -> module end)}
  rescue
    error ->
      {:error,
       "Could not prepare the Elixir debugger: #{Exception.format(:error, error, __STACKTRACE__)}"}
  end

  # ------------------------------- running ------------------------------

  defp start_debuggee(%__MODULE__{debuggee: nil} = state) do
    owner = self()
    output = Output.start(owner, :output)
    forms = state.script_forms
    file = state.file

    {pid, reference} =
      spawn_monitor(fn ->
        Process.group_leader(self(), output)

        try do
          Code.eval_quoted({:__block__, [], forms}, [], file: file)
        rescue
          error -> exit({:debuggee_error, Exception.format(:error, error, __STACKTRACE__)})
        catch
          kind, reason ->
            exit({:debuggee_error, Exception.format(kind, reason, __STACKTRACE__)})
        end
      end)

    %{state | debuggee: {pid, reference}}
  end

  defp start_debuggee(state), do: state

  defp on_debuggee_down(state, reference, reason) do
    case state.debuggee do
      {_pid, ^reference} ->
        state = %{state | debuggee: nil}

        state =
          case reason do
            :normal ->
              state

            {:debuggee_error, message} ->
              output_event(state, "stderr", message <> "\n")

            other ->
              output_event(state, "stderr", "The debuggee exited: #{inspect(other)}\n")
          end

        state = event(state, "terminated", %{})
        event(state, "exited", %{"exitCode" => 0})

      _other ->
        state
    end
  end

  defp cleanup(state) do
    safely(fn -> :int.auto_attach(false) end)
    safely(fn -> :int.no_break() end)

    for module <- state.modules do
      safely(fn -> :int.n(module) end)
    end
  end

  # ------------------------------- stops --------------------------------

  defp on_stop(state, pid, reason) do
    case inspect_stop(pid) do
      nil ->
        safely(fn -> :int.continue(pid) end)
        output_event(state, "stderr", "Could not inspect the paused process #{inspect(pid)}\n")

      {meta, backtrace, line} ->
        {state, thread} = thread_id(state, pid)
        {state, frames} = build_frames(state, pid, backtrace, line)
        paused = %{pid: pid, meta: meta, frames: frames}

        state = %{
          state
          | paused: Map.put(state.paused, thread, paused),
            current_thread: thread
        }

        stop_reason = stop_reason(reason, frames, state.breakpoints)
        event(state, "stopped", %{"reason" => stop_reason, "threadId" => thread, "allThreadsStopped" => false})
    end
  end

  defp inspect_stop(pid) do
    with_meta(
      fn ->
        {:ok, meta} = :dbg_iserver.safe_call({:get_meta, pid})
        backtrace = :int.meta(meta, :backtrace, :all)
        {meta, backtrace, break_line(pid)}
      end,
      nil
    )
  end

  defp break_line(pid) do
    :int.snapshot()
    |> Enum.find_value(fn
      {^pid, _function, :break, {_module, line}} -> line
      _entry -> nil
    end)
  rescue
    _error -> nil
  end

  defp build_frames(state, pid, backtrace, line) do
    {state, frames} =
      Enum.reduce(backtrace, {state, []}, fn {level, {module, function, arguments}}, {state, acc} ->
        {state, file} = module_source(state, module)
        id = state.next_id
        arity = if is_list(arguments), do: length(arguments), else: 0

        frame = %{
          id: id,
          pid: pid,
          level: level,
          module: module,
          function: function,
          file: file,
          line: if(acc == [], do: line || 1, else: 1),
          name: "#{inspect(module)}.#{function}/#{arity}"
        }

        state = %{
          state
          | next_id: id + 1,
            frames: Map.put(state.frames, id, frame)
        }

        {state, [frame | acc]}
      end)

    {state, Enum.reverse(frames)}
  end

  defp module_source(state, module) do
    case state.sources[module] do
      nil ->
        source =
          try do
            module.module_info(:compile)[:source] |> to_string()
          rescue
            _error -> "unknown"
          end

        {%{state | sources: Map.put(state.sources, module, source)}, source}

      source ->
        {state, source}
    end
  end

  defp stop_reason(:pause, _frames, _breakpoints), do: "pause"

  defp stop_reason(_reason, [top | _rest], breakpoints) do
    if top.line in Map.get(breakpoints, top.file, []), do: "breakpoint", else: "step"
  end

  defp stop_reason(_reason, [], _breakpoints), do: "breakpoint"

  defp thread_id(state, pid) do
    case state.threads[pid] do
      nil ->
        id = state.next_thread

        {%{
           state
           | next_thread: id + 1,
             threads: Map.put(state.threads, pid, id),
             thread_pids: Map.put(state.thread_pids, id, pid)
         }, id}

      id ->
        {state, id}
    end
  end

  defp drop_paused(state, thread) do
    case state.paused[thread] do
      nil ->
        state

      paused ->
        frame_ids = Enum.map(paused.frames, fn frame -> frame.id end)

        %{
          state
          | paused: Map.delete(state.paused, thread),
            frames: Map.drop(state.frames, frame_ids)
        }
    end
  end

  # ----------------------------- variables ------------------------------

  defp frame_for(state, frame_id) do
    case state.frames[frame_id] do
      nil ->
        paused = state.paused[state.current_thread]
        if paused, do: List.first(paused.frames), else: nil

      frame ->
        frame
    end
  end

  defp frame_bindings(state, frame) do
    case state.paused |> Enum.find(fn {_thread, paused} -> paused.pid == frame.pid end) do
      {_thread, paused} ->
        with_meta(
          fn ->
            :int.meta(paused.meta, :bindings, frame.level)
            |> Bindings.normalize()
          end,
          []
        )

      nil ->
        []
    end
  end

  defp reference(state, value) do
    id = state.next_id
    {%{state | next_id: id + 1, vars: Map.put(state.vars, id, value)}, id}
  end

  defp children(state, {:bindings, bindings}) do
    Enum.reduce(bindings, {state, []}, fn {name, value}, {state, acc} ->
      {state, variable} = variable(state, Atom.to_string(name), value)
      {state, [variable | acc]}
    end)
    |> then(fn {state, variables} -> {state, Enum.reverse(variables)} end)
  end

  defp children(state, {:value, value}) do
    value
    |> Values.children()
    |> Enum.reduce({state, []}, fn {name, child}, {state, acc} ->
      {state, variable} = variable(state, name, child)
      {state, [variable | acc]}
    end)
    |> then(fn {state, variables} -> {state, Enum.reverse(variables)} end)
  end

  defp variable(state, name, value) do
    {state, reference} =
      if Values.expandable?(value), do: reference(state, {:value, value}), else: {state, 0}

    {state,
     %{
       "name" => name,
       "value" => Values.describe(value),
       "type" => Values.type_name(value),
       "variablesReference" => reference
     }}
  end

  # ----------------------------- transport ------------------------------

  defp respond(state, request, body) do
    message = %{
      "seq" => state.seq,
      "type" => "response",
      "request_seq" => request["seq"],
      "success" => true,
      "command" => request["command"],
      "body" => body
    }

    Wire.write(state.stdio, message)
    %{state | seq: state.seq + 1}
  end

  defp respond_error(state, request, message) do
    error = %{
      "seq" => state.seq,
      "type" => "response",
      "request_seq" => request["seq"],
      "success" => false,
      "command" => request["command"],
      "message" => message
    }

    Wire.write(state.stdio, error)
    %{state | seq: state.seq + 1}
  end

  defp event(state, name, body) do
    message = %{"seq" => state.seq, "type" => "event", "event" => name, "body" => body}
    Wire.write(state.stdio, message)
    %{state | seq: state.seq + 1}
  end

  defp output_event(state, category, text) do
    event(state, "output", %{"category" => category, "output" => text})
  end

  # ------------------------------- helpers ------------------------------

  defp apply_breakpoints(state, previous, lines) do
    Enum.reduce(state.modules, state, fn module, state ->
      for line <- previous -- lines, do: safely(fn -> :int.delete_break(module, line) end)
      for line <- lines -- previous, do: safely(fn -> :int.break(module, line) end)
      state
    end)
  end

  defp safely(fun) do
    try do
      fun.()
    rescue
      _error -> :ok
    catch
      _kind, _reason -> :ok
    end
  end

  # Interpreter queries block until the meta process answers; a broken meta
  # must not wedge the whole adapter.
  defp with_meta(fun, fallback, timeout \\ 10_000) do
    task = Task.async(fun)

    case Task.yield(task, timeout) || Task.shutdown(task, :brutal_kill) do
      {:ok, value} -> value
      _other -> fallback
    end
  end
end

CodebroDap.Session.main()
