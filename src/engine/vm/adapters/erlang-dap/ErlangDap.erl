%%% Debug Adapter Protocol server for Erlang, running inside the guest.
%%%
%%% The adapter drives OTP's line-level interpreter (the `int' module of the
%%% debugger application) and speaks DAP over stdin/stdout:
%%%
%%%   * the solution module is interpreted instead of executed,
%%%   * the adapter process is the interpreter's *attached process*, so it
%%%     receives break/wait/exit status messages,
%%%   * bindings and call frames are read from the interpreter on demand and
%%%     exposed as DAP scopes and variables,
%%%   * step/next/finish/continue and expression evaluation are forwarded to
%%%     the interpreter.
%%%
%%% Nothing here talks to the host: the debuggee, the interpreter and this
%%% adapter all run in the same Erlang VM inside the unkernel guest.

-module(erlang_dap).

-export([main/0, on_attach/1]).

%% The adapter registers itself so the auto-attach callback (spawned by the
%% interpreter) can find it.
-define(MAIN, erlang_dap_main).

%% DAP traffic always goes to the VM's original io server. The adapter moves
%% its own group leader to stderr so stray OTP output cannot corrupt the
%% protocol, and `standard_io' would follow that group leader.
-define(DAP_IO, user).

%% Variables references below this are stack frame levels; references above
%% it are expanded sub-terms of a variable value.
-define(EXPAND_BASE, 100000).

-define(META_TIMEOUT, 15000).
-define(EVAL_TIMEOUT, 60000).
-define(MAX_CHILDREN, 100).
-define(MAX_VALUE, 400).

-record(state, {
    seq = 1,                 % next DAP sequence number
    file,                    % source path of the debuggee (binary)
    beam_dir,                % directory holding the compiled solution
    module,                  % solution module
    started = false,
    stop_on_entry = false,
    thread,                  % pid of the debuggee
    meta,                    % interpreter meta process
    attached,                % interpreter attached process
    status = idle,           % idle | running | paused | exited
    top = 0,                 % stack pointer of the current frame
    at,                      % {Module, Line} of the current frame
    last_cmd = entry,        % entry | continue | step | pause
    breaks = #{},            % source path => [line]
    applied = #{},           % module => [line]
    refs = #{},              % variablesReference => value
    next_ref = ?EXPAND_BASE,
    resumed = false,         % a resume command was sent since the last stop
    pending = #{}            % DAP request seq => request awaiting a reply
}).

%%====================================================================
%% Entry point
%%====================================================================

main() ->
    setup_io(),
    register(?MAIN, self()),
    loop(#state{}).

%% Keep stdout for DAP: the adapter's own io (including OTP warnings) goes to
%% stderr, and stdin/stdout are handled as raw latin1 bytes so Content-Length
%% counts bytes, not characters.
setup_io() ->
    _ = (catch logger:update_handler_config(default, #{config => #{type => standard_error}})),
    case whereis(standard_error) of
        Pid when is_pid(Pid) -> group_leader(Pid, self());
        _ -> ok
    end,
    _ = io:setopts(?DAP_IO, [binary, {encoding, latin1}]),
    _ = spawn_link(fun reader/0),
    ok.

%%====================================================================
%% DAP framing
%%====================================================================

reader() ->
    case read_message() of
        eof ->
            ?MAIN ! dap_eof;
        Message ->
            ?MAIN ! {dap, Message},
            reader()
    end.

read_message() ->
    case read_header(0) of
        eof ->
            eof;
        Length ->
            case read_exact(Length, <<>>) of
                eof ->
                    eof;
                Body ->
                    try json:decode(Body)
                    catch _:_ -> #{<<"__invalid">> => true}
                    end
            end
    end.

read_header(Length) ->
    case io:get_line(?DAP_IO, "") of
        eof ->
            eof;
        {error, _Reason} ->
            eof;
        Line ->
            read_header_line(to_bin(Line), Length)
    end.

read_header_line(Line, Length) ->
    case string:trim(Line, trailing, "\r\n") of
        <<>> ->
            Length;
        Header ->
            case binary:split(Header, <<":">>) of
                [<<"Content-Length">>, Value] ->
                    try read_header(binary_to_integer(string:trim(Value)))
                    catch _:_ -> read_header(Length)
                    end;
                _ ->
                    read_header(Length)
            end
    end.

read_exact(0, Acc) ->
    Acc;
read_exact(N, Acc) ->
    case io:get_chars(?DAP_IO, "", N) of
        eof ->
            eof;
        {error, _Reason} ->
            eof;
        Chunk when is_binary(Chunk), byte_size(Chunk) > 0 ->
            read_exact(N - byte_size(Chunk), <<Acc/binary, Chunk/binary>>);
        Chunk when is_list(Chunk), Chunk =/= [] ->
            Bin = list_to_binary(Chunk),
            read_exact(N - byte_size(Bin), <<Acc/binary, Bin/binary>>)
    end.

send(State = #state{seq = Seq}, Message) ->
    Body = iolist_to_binary(json:encode(Message#{<<"seq">> => Seq})),
    Header = [<<"Content-Length: ">>, integer_to_binary(byte_size(Body)), <<"\r\n\r\n">>],
    io:put_chars(?DAP_IO, [Header, Body]),
    State#state{seq = Seq + 1}.

respond(State, Request, Body) ->
    send(State, #{
        <<"type">> => <<"response">>,
        <<"request_seq">> => maps:get(<<"seq">>, Request),
        <<"success">> => true,
        <<"command">> => maps:get(<<"command">>, Request),
        <<"body">> => Body
    }).

respond_error(State, Request, Message) ->
    send(State, #{
        <<"type">> => <<"response">>,
        <<"request_seq">> => maps:get(<<"seq">>, Request),
        <<"success">> => false,
        <<"command">> => maps:get(<<"command">>, Request),
        <<"message">> => Message
    }).

event(State, Name, Body) ->
    send(State, #{<<"type">> => <<"event">>, <<"event">> => Name, <<"body">> => Body}).

%%====================================================================
%% Main loop
%%====================================================================

loop(State) ->
    receive
        {dap, Message} ->
            case handle_dap(Message, State) of
                {loop, Next} -> loop(Next);
                {halt, _Next} -> halt(0)
            end;
        {meta_msg, Meta, Message} ->
            loop(handle_meta(Meta, Message, State));
        {attached, Pid, Meta} ->
            loop(State#state{attached = Pid, meta = Meta});
        {eval_result, Seq, Result} ->
            loop(handle_eval_result(Seq, Result, State));
        {debug_output, Text} ->
            loop(send_output(<<"stdout">>, Text, State));
        {'DOWN', _Ref, process, Pid, Reason} ->
            loop(handle_down(Pid, Reason, State));
        dap_eof ->
            halt(0)
    end.

handle_dap(Request, State) when is_map(Request) ->
    case maps:get(<<"type">>, Request, undefined) of
        <<"request">> -> handle_request(Request, State);
        _ -> {loop, State}
    end;
handle_dap(_Other, State) ->
    {loop, State}.

handle_request(Request, State) ->
    case maps:get(<<"command">>, Request, <<>>) of
        <<"initialize">> -> cmd_initialize(Request, State);
        <<"launch">> -> cmd_launch(Request, State);
        <<"attach">> -> cmd_launch(Request, State);
        <<"setBreakpoints">> -> cmd_set_breakpoints(Request, State);
        <<"setExceptionBreakpoints">> -> {loop, respond(State, Request, #{})};
        <<"configurationDone">> -> cmd_configuration_done(Request, State);
        <<"threads">> -> cmd_threads(Request, State);
        <<"stackTrace">> -> cmd_stack_trace(Request, State);
        <<"scopes">> -> cmd_scopes(Request, State);
        <<"variables">> -> cmd_variables(Request, State);
        <<"evaluate">> -> cmd_evaluate(Request, State);
        <<"continue">> -> cmd_resume(Request, State, continue, continue);
        <<"next">> -> cmd_resume(Request, State, next, step);
        <<"stepIn">> -> cmd_resume(Request, State, step, step);
        <<"stepOut">> -> cmd_resume(Request, State, finish, step);
        <<"pause">> -> cmd_pause(Request, State);
        <<"source">> -> cmd_source(Request, State);
        <<"disconnect">> -> cmd_disconnect(Request, State);
        <<"terminate">> -> cmd_disconnect(Request, State);
        _ -> {loop, respond_error(State, Request, <<"Unsupported request">>)}
    end.

%%====================================================================
%% DAP requests
%%====================================================================

cmd_initialize(Request, State) ->
    Capabilities = #{
        <<"supportsConfigurationDoneRequest">> => true,
        <<"supportsEvaluateForHovers">> => true,
        <<"supportsTerminateRequest">> => true,
        <<"supportsSetVariable">> => false,
        <<"exceptionBreakpointFilters">> => []
    },
    State1 = respond(State, Request, Capabilities),
    {loop, event(State1, <<"initialized">>, #{})}.

cmd_launch(Request, State) ->
    Arguments = maps:get(<<"arguments">>, Request, #{}),
    File = maps:get(<<"program">>, Arguments, maps:get(<<"source">>, Arguments, undefined)),
    BeamDir = maps:get(<<"beamDir">>, Arguments, undefined),
    StopOnEntry = maps:get(<<"stopOnEntry">>, Arguments, false),
    State1 = State#state{
        file = File,
        beam_dir = BeamDir,
        stop_on_entry = StopOnEntry =:= true
    },
    {loop, respond(State1, Request, #{})}.

cmd_set_breakpoints(Request, State) ->
    Arguments = maps:get(<<"arguments">>, Request, #{}),
    Source = maps:get(<<"source">>, Arguments, #{}),
    File = maps:get(<<"path">>, Source, <<>>),
    Requested = maps:get(<<"breakpoints">>, Arguments, []),
    Lines = [
        Line
     || Breakpoint <- Requested,
        Line <- [maps:get(<<"line">>, Breakpoint, undefined)],
        Line =/= undefined
    ],
    State1 = State#state{breaks = maps:put(File, Lines, State#state.breaks)},
    State2 = sync_breaks(State1),
    Known = File =:= State2#state.file,
    Body = #{
        <<"breakpoints">> => [
            #{<<"verified">> => Known, <<"line">> => Line}
         || Line <- Lines
        ]
    },
    {loop, respond(State2, Request, Body)}.

cmd_configuration_done(Request, State) ->
    State1 = respond(State, Request, #{}),
    case State1#state.started of
        true ->
            {loop, State1};
        false ->
            try start_session(State1) of
                State2 -> {loop, State2}
            catch
                Class:Reason:Stack ->
                    io:format(standard_error, "erlang-dap start failed: ~tp~n",
                              [{Class, Reason, Stack}]),
                    Message = to_bin(io_lib:format(
                        "Failed to start the Erlang debugger: ~tp", [Reason])),
                    State2 = send_output(<<"stderr">>, Message, State1),
                    {loop, event(State2#state{status = exited}, <<"terminated">>, #{})}
            end
    end.

cmd_threads(Request, State) ->
    Threads =
        case State#state.thread of
            undefined -> [];
            _ -> [#{<<"id">> => 1, <<"name">> => <<"Erlang process">>}]
        end,
    {loop, respond(State, Request, #{<<"threads">> => Threads})}.

cmd_stack_trace(Request, State) ->
    Frames = frames(State),
    Body = #{<<"stackFrames">> => Frames, <<"totalFrames">> => length(Frames)},
    {loop, respond(State, Request, Body)}.

cmd_scopes(Request, State) ->
    Arguments = maps:get(<<"arguments">>, Request, #{}),
    FrameId = maps:get(<<"frameId">>, Arguments, 0),
    Scopes =
        case State#state.status of
            paused when is_integer(FrameId), FrameId > 0 ->
                [#{
                    <<"name">> => <<"Locals">>,
                    <<"variablesReference">> => FrameId,
                    <<"expensive">> => false
                }];
            _ ->
                []
        end,
    {loop, respond(State, Request, #{<<"scopes">> => Scopes})}.

cmd_variables(Request, State) ->
    Arguments = maps:get(<<"arguments">>, Request, #{}),
    Reference = maps:get(<<"variablesReference">>, Arguments, 0),
    case variables(Reference, State) of
        {ok, Variables, State1} ->
            {loop, respond(State1, Request, #{<<"variables">> => Variables})};
        {error, Reason} ->
            {loop, respond_error(State, Request, Reason)}
    end.

cmd_evaluate(Request, State = #state{status = paused, attached = Attached})
  when is_pid(Attached) ->
    Arguments = maps:get(<<"arguments">>, Request, #{}),
    Expression = maps:get(<<"expression">>, Arguments, <<>>),
    Frame = frame_argument(maps:get(<<"frameId">>, Arguments, undefined), State),
    Seq = maps:get(<<"seq">>, Request),
    Module = State#state.module,
    Attached ! {eval, Seq, Module, binary_to_list(Expression), Frame},
    {loop, State#state{pending = maps:put(Seq, Request, State#state.pending)}};
cmd_evaluate(Request, State) ->
    {loop, respond_error(State, Request, <<"The debuggee is not paused">>)}.

frame_argument(Frame, #state{}) when is_integer(Frame), Frame > 0 -> Frame;
frame_argument(_Frame, #state{top = Top}) -> Top.

cmd_resume(Request, State = #state{meta = Meta}, Command, Last)
  when is_pid(Meta) ->
    _ = int:meta(Meta, Command),
    Body =
        case Command of
            continue -> #{<<"allThreadsContinued">> => true};
            _ -> #{}
        end,
    State1 = State#state{
        last_cmd = Last,
        status = running,
        resumed = true,
        refs = #{},
        next_ref = ?EXPAND_BASE
    },
    {loop, respond(State1, Request, Body)};
cmd_resume(Request, State, _Command, _Last) ->
    {loop, respond_error(State, Request, <<"The debugger is not attached">>)}.

cmd_pause(Request, State = #state{meta = Meta}) when is_pid(Meta) ->
    _ = int:meta(Meta, stop),
    {loop, respond(State#state{last_cmd = pause, resumed = true}, Request, #{})};
cmd_pause(Request, State) ->
    {loop, respond_error(State, Request, <<"The debugger is not attached">>)}.

cmd_source(Request, State) ->
    Arguments = maps:get(<<"arguments">>, Request, #{}),
    Source = maps:get(<<"source">>, Arguments, #{}),
    case maps:get(<<"path">>, Source, undefined) of
        undefined ->
            {loop, respond_error(State, Request, <<"No source path">>)};
        Path ->
            case file:read_file(Path) of
                {ok, Content} ->
                    {loop, respond(State, Request, #{<<"content">> => Content})};
                {error, Reason} ->
                    Message = to_bin(io_lib:format("~tp", [Reason])),
                    {loop, respond_error(State, Request, Message)}
            end
    end.

cmd_disconnect(Request, State) ->
    State1 = respond(State, Request, #{}),
    kill_debuggee(State1),
    {halt, State1}.

kill_debuggee(#state{thread = Pid}) when is_pid(Pid) ->
    exit(Pid, kill),
    ok;
kill_debuggee(_State) ->
    ok.

%%====================================================================
%% Session startup
%%====================================================================

start_session(State = #state{file = File, beam_dir = BeamDir})
  when File =/= undefined, BeamDir =/= undefined ->
    BeamPath = binary_to_list(BeamDir),
    true = code:add_patha(BeamPath),
    {Module, Beam} = discover_module(BeamPath),
    Entry = entry_point(Module, Beam),
    _ = int:start(),
    int:stack_trace(all),
    int:auto_attach([init, break, exit], {erlang_dap, on_attach, []}),
    case int:i(Module) of
        {module, Module} -> ok;
        Error -> erlang:error({interpret_failed, Error})
    end,
    State1 = sync_breaks(State#state{module = Module, started = true}),
    Main = self(),
    Io = spawn(fun() -> io_server(Main) end),
    Pid = spawn(fun() ->
        group_leader(Io, self()),
        apply(Module, Entry, [])
    end),
    _ = erlang:monitor(process, Pid),
    State1#state{
        thread = Pid,
        last_cmd = entry,
        status = running
    }.

discover_module(BeamPath) ->
    case filelib:wildcard(filename:join(BeamPath, "*.beam")) of
        [Beam | _] ->
            {list_to_atom(filename:basename(Beam, ".beam")), Beam};
        [] ->
            erlang:error(no_compiled_solution)
    end.

%% The dock's Erlang solutions export one arity-0 entry point; prefer main/0
%% when a solution exports several. Exports are read from the beam file
%% because calling the module after `int:i/1' would be interpreted too.
entry_point(Module, Beam) ->
    {ok, {Module, [{exports, Exports}]}} = beam_lib:chunks(Beam, [exports]),
    Zero = [F || {F, 0} <- Exports, F =/= module_info],
    case Zero of
        [] ->
            erlang:error(no_entry_function);
        _ ->
            case lists:member(main, Zero) of
                true -> main;
                false -> hd(Zero)
            end
    end.

%% Apply the dock's breakpoints to the interpreted module, removing lines the
%% editor no longer has breakpoints on.
sync_breaks(State = #state{started = false}) ->
    State;
sync_breaks(State = #state{module = Module, breaks = Breaks, applied = Applied}) ->
    Wanted = lists:usort(maps:get(State#state.file, Breaks, [])),
    Current = maps:get(Module, Applied, []),
    lists:foreach(fun(Line) -> int:delete_break(Module, Line) end, Current -- Wanted),
    lists:foreach(fun(Line) -> int:break(Module, Line) end, Wanted -- Current),
    State#state{applied = maps:put(Module, Wanted, Applied)}.

%%====================================================================
%% Interpreter messages
%%====================================================================

%% Evaluating an expression re-announces the current break when it finishes,
%% and the interpreter may repeat the announcement; only a break after a
%% resume command is a new stop.
handle_meta(Meta, {break_at, _Module, _Line, _Level},
            State = #state{resumed = false, at = At}) when At =/= undefined ->
    State#state{meta = Meta};
handle_meta(Meta, {break_at, Module, Line, Level}, State) ->
    State1 = State#state{
        meta = Meta,
        status = paused,
        top = Level,
        at = {Module, Line},
        resumed = false,
        refs = #{},
        next_ref = ?EXPAND_BASE
    },
    case stop_reason(State1) of
        skip ->
            State2 = State1#state{last_cmd = continue, status = running, resumed = true},
            _ = int:meta(Meta, continue),
            State2;
        Reason ->
            event(State1, <<"stopped">>, #{
                <<"reason">> => Reason,
                <<"threadId">> => 1,
                <<"allThreadsStopped">> => true
            })
    end;
handle_meta(Meta, {wait_at, Module, Line, Level}, State) ->
    paused_at(Meta, Module, Line, Level, <<"pause">>, State);
handle_meta(Meta, {wait_after_at, Module, Line, Level}, State) ->
    paused_at(Meta, Module, Line, Level, <<"pause">>, State);
handle_meta(_Meta, {exit_at, _Where, Reason, _Level}, State) ->
    finish_session(Reason, State);
handle_meta(_Meta, running, State = #state{resumed = false}) ->
    State;
handle_meta(_Meta, running, State) ->
    State#state{status = running};
handle_meta(_Meta, idle, State = #state{status = exited}) ->
    State;
handle_meta(_Meta, idle, State) ->
    State#state{status = idle};
handle_meta(_Meta, _Message, State) ->
    State.

paused_at(Meta, Module, Line, Level, Reason, State) ->
    State1 = State#state{
        meta = Meta,
        status = paused,
        top = Level,
        at = {Module, Line},
        resumed = false,
        refs = #{}
    },
    event(State1, <<"stopped">>, #{
        <<"reason">> => Reason,
        <<"threadId">> => 1,
        <<"allThreadsStopped">> => true
    }).

stop_reason(#state{last_cmd = entry, stop_on_entry = false}) -> skip;
stop_reason(#state{last_cmd = entry}) -> <<"entry">>;
stop_reason(#state{last_cmd = continue}) -> <<"breakpoint">>;
stop_reason(#state{last_cmd = pause}) -> <<"pause">>;
stop_reason(#state{last_cmd = step}) -> <<"step">>;
stop_reason(_State) -> <<"breakpoint">>.

finish_session(_Reason, State = #state{status = exited}) ->
    State;
finish_session(Reason, State) ->
    State1 =
        case Reason of
            normal -> State;
            shutdown -> State;
            _ ->
                Text = to_bin(io_lib:format(
                    "** The Erlang process exited: ~tp~n", [Reason])),
                send_output(<<"stderr">>, Text, State)
        end,
    event(State1#state{status = exited}, <<"terminated">>, #{}).

handle_down(Pid, Reason, State = #state{thread = Pid}) ->
    finish_session(Reason, State#state{thread = undefined});
handle_down(_Pid, _Reason, State) ->
    State.

%% The attached process forwards interpreter status messages to the adapter.
on_attach(Pid) ->
    case whereis(?MAIN) of
        undefined ->
            ok;
        Main ->
            case int:attached(Pid) of
                {ok, Meta} ->
                    Main ! {attached, self(), Meta},
                    attach_loop(Main, Meta);
                error ->
                    ok
            end
    end.

attach_loop(Main, Meta) ->
    receive
        {eval, Seq, Module, Expression, Frame} ->
            _ = int:meta(Meta, eval, {Module, Expression, Frame}),
            eval_wait(Main, Meta, Seq);
        {From, Message} ->
            Main ! {meta_msg, From, Message},
            case Message of
                {exit_at, _, _, _} -> ok;
                _ -> attach_loop(Main, Meta)
            end;
        stop ->
            ok
    end.

%% The interpreter sends the break echo before the evaluation reply, and both
%% arrive in this mailbox; forwarding in order lets the adapter discard the
%% echo before it answers the evaluate request.
eval_wait(Main, Meta, Seq) ->
    receive
        {Meta, {eval_rsp, Result}} ->
            Main ! {eval_result, Seq, Result},
            attach_loop(Main, Meta);
        {From, Message} ->
            Main ! {meta_msg, From, Message},
            eval_wait(Main, Meta, Seq)
    after ?EVAL_TIMEOUT ->
        Main ! {eval_result, Seq, {error, timeout}},
        attach_loop(Main, Meta)
    end.

%%====================================================================
%% Interpreter queries
%%====================================================================

%% Send one query and wait for its tagged reply in a worker process, so a
%% dead meta process cannot hang the adapter forever.
meta_get(Meta, Tag, Arguments) ->
    Main = self(),
    Worker = spawn(fun() ->
        Result =
            try int:meta(Meta, Tag, Arguments)
            catch Class:Reason -> {error, {Class, Reason}}
            end,
        Main ! {meta_reply, self(), Result}
    end),
    receive
        {meta_reply, Worker, Result} ->
            Result
    after ?META_TIMEOUT ->
        exit(Worker, kill),
        {error, timeout}
    end.

frames(State = #state{status = paused, meta = Meta, top = Top})
  when is_pid(Meta) ->
    Backtrace =
        case meta_get(Meta, backtrace, all) of
            List when is_list(List) -> unique_levels(List);
            _ -> []
        end,
    Levels = [Level || {Level, _} <- Backtrace],
    Lines = line_map(Meta, Top, top_line(State), Levels, length(Backtrace) + 4),
    [frame(Level, Mfa, maps:get(Level, Lines, undefined), State)
     || {Level, Mfa} <- Backtrace];
frames(_State) ->
    [].

unique_levels(Entries) ->
    {Unique, _Seen} = lists:foldr(
        fun({Level, _} = Entry, {Acc, Seen}) ->
            case maps:is_key(Level, Seen) of
                true -> {Acc, Seen};
                false -> {[Entry | Acc], maps:put(Level, true, Seen)}
            end
        end,
        {[], #{}},
        Entries),
    Unique.

top_line(#state{top = Top, at = {Module, Line}}) ->
    #{Top => {Module, Line}};
top_line(_State) ->
    #{}.

line_map(_Meta, _Level, Lines, _Levels, 0) ->
    Lines;
line_map(Meta, Level, Lines, Levels, Remaining) ->
    %% dbg_istk:stack_frame/2 has no clause for walking past the oldest frame,
    %% so only ask when the backtrace shows a frame further out.
    case lists:any(fun(Other) -> Other < Level end, Levels) of
        false ->
            Lines;
        true ->
            case meta_get(Meta, stack_frame, {up, Level}) of
                top ->
                    Lines;
                {Next, {Module, Line}, _Bindings} when is_integer(Next) ->
                    Lines1 =
                        case Module of
                            undefined -> Lines;
                            _ -> maps:put(Next, {Module, Line}, Lines)
                        end,
                    case Next < Level of
                        true -> line_map(Meta, Next, Lines1, Levels, Remaining - 1);
                        false -> Lines1
                    end;
                _ ->
                    Lines
            end
    end.

frame(Level, Mfa, LineInfo, #state{module = Module, file = File}) ->
    {Name, FrameModule} = frame_name(Mfa),
    Frame = #{
        <<"id">> => Level,
        <<"name">> => Name,
        <<"line">> => line_of(LineInfo),
        <<"column">> => 1
    },
    case FrameModule of
        Module ->
            Frame#{
                <<"source">> => #{
                    <<"name">> => filename:basename(File),
                    <<"path">> => File
                }
            };
        _ ->
            Frame
    end.

line_of({_Module, Line}) when is_integer(Line) -> Line;
line_of(_) -> 1.

frame_name({Module, Function, Args}) when is_atom(Module), is_list(Args) ->
    {to_bin(io_lib:format("~tp:~tp/~p", [Module, Function, length(Args)])), Module};
frame_name({Module, Function, Arity}) when is_atom(Module), is_integer(Arity) ->
    {to_bin(io_lib:format("~tp:~tp/~p", [Module, Function, Arity])), Module};
frame_name({Function, Args}) when is_function(Function), is_list(Args) ->
    {to_bin(io_lib:format("~tp/~p", [Function, length(Args)])), undefined};
frame_name(Other) ->
    {to_bin(io_lib:format("~tp", [Other])), undefined}.

%%====================================================================
%% Variables
%%====================================================================

variables(Reference, State) when Reference >= ?EXPAND_BASE ->
    case maps:find(Reference, State#state.refs) of
        {ok, Value} ->
            {Variables, State1} = children(Value, State),
            {ok, Variables, State1};
        error ->
            {error, <<"Unknown variables reference">>}
    end;
variables(Reference, State = #state{status = paused, meta = Meta, top = Top})
  when is_integer(Reference), Reference > 0, is_pid(Meta) ->
    Stack =
        case Reference =:= Top of
            true -> nostack;
            false -> Reference
        end,
    case meta_get(Meta, bindings, Stack) of
        Bindings when is_list(Bindings) ->
            {Variables, State1} = binding_variables(Bindings, State),
            {ok, Variables, State1};
        Other ->
            Message = to_bin(io_lib:format("Could not read bindings: ~tp", [Other])),
            {error, Message}
    end;
variables(_Reference, _State) ->
    {error, <<"The debuggee is not paused">>}.

binding_variables(Bindings, State) ->
    lists:mapfoldl(
        fun({Name, Value}, State0) ->
            {Reference, State1} = maybe_reference(Value, State0),
            Variable = #{
                <<"name">> => to_bin(Name),
                <<"value">> => format_value(Value),
                <<"type">> => type_name(Value),
                <<"variablesReference">> => Reference
            },
            {Variable, State1}
        end,
        State,
        lists:sort(Bindings)).

%% Values the Variables panel can expand get a reference of their own.
maybe_reference(Value, State) ->
    case expandable(Value) of
        true ->
            Reference = State#state.next_ref,
            State1 = State#state{
                next_ref = Reference + 1,
                refs = maps:put(Reference, Value, State#state.refs)
            },
            {Reference, State1};
        false ->
            {0, State}
    end.

expandable(Value) when is_map(Value); is_tuple(Value) -> true;
expandable(Value) when is_list(Value) ->
    not io_lib:printable_list(Value) andalso not io_lib:printable_unicode_list(Value);
expandable(_Value) -> false.

children(Value, State) when is_list(Value) ->
    indexed(Value, 1, State, ?MAX_CHILDREN);
children(Value, State) when is_tuple(Value) ->
    indexed(tuple_to_list(Value), 1, State, ?MAX_CHILDREN);
children(Value, State) when is_map(Value) ->
    Pairs = lists:sublist(lists:sort(maps:to_list(Value)), ?MAX_CHILDREN),
    lists:mapfoldl(
        fun({Key, Item}, State0) ->
            {Reference, State1} = maybe_reference(Item, State0),
            Variable = #{
                <<"name">> => format_value(Key),
                <<"value">> => format_value(Item),
                <<"type">> => type_name(Item),
                <<"variablesReference">> => Reference
            },
            {Variable, State1}
        end,
        State,
        Pairs);
children(_Value, State) ->
    {[], State}.

indexed([], _Index, State, _Remaining) ->
    {[], State};
indexed(_List, _Index, State, 0) ->
    {[], State};
indexed([Item | Rest], Index, State0, Remaining) ->
    {Reference, State1} = maybe_reference(Item, State0),
    {Variables, State2} = indexed(Rest, Index + 1, State1, Remaining - 1),
    Variable = #{
        <<"name">> => integer_to_binary(Index),
        <<"value">> => format_value(Item),
        <<"type">> => type_name(Item),
        <<"variablesReference">> => Reference
    },
    {[Variable | Variables], State2}.

handle_eval_result(Seq, Result, State) ->
    case maps:take(Seq, State#state.pending) of
        {Request, Pending} ->
            Body = #{
                <<"result">> => format_eval(Result),
                <<"variablesReference">> => 0
            },
            respond(State#state{pending = Pending}, Request, Body);
        error ->
            State
    end.

format_eval({error, timeout}) -> <<"Evaluation timed out">>;
format_eval(Result) -> format_value(Result).

format_value(Value) ->
    Text = to_bin(io_lib:format("~tp", [Value])),
    case byte_size(Text) > ?MAX_VALUE of
        true -> <<(binary:part(Text, 0, ?MAX_VALUE))/binary, "...">>;
        false -> Text
    end.

type_name(Value) when is_atom(Value) -> <<"atom">>;
type_name(Value) when is_integer(Value) -> <<"integer">>;
type_name(Value) when is_float(Value) -> <<"float">>;
type_name(Value) when is_bitstring(Value) -> <<"bitstring">>;
type_name(Value) when is_list(Value) -> <<"list">>;
type_name(Value) when is_tuple(Value) -> <<"tuple">>;
type_name(Value) when is_map(Value) -> <<"map">>;
type_name(Value) when is_pid(Value) -> <<"pid">>;
type_name(Value) when is_port(Value) -> <<"port">>;
type_name(Value) when is_reference(Value) -> <<"reference">>;
type_name(Value) when is_function(Value) -> <<"function">>;
type_name(_Value) -> <<"term">>.

%%====================================================================
%% Debuggee io
%%====================================================================

%% Group leader of the debuggee: interpreter output is routed to the adapter
%% as DAP output events instead of corrupting the DAP stream on stdout.
io_server(Owner) ->
    receive
        {io_request, From, ReplyAs, Request} ->
            Reply = io_request(Request, Owner),
            From ! {io_reply, ReplyAs, Reply},
            io_server(Owner);
        _Other ->
            io_server(Owner)
    end.

io_request({put_chars, Encoding, Chars}, Owner) ->
    Owner ! {debug_output, encode(Encoding, Chars)},
    ok;
io_request({put_chars, Encoding, Module, Function, Arguments}, Owner) ->
    Owner ! {debug_output, encode(Encoding, apply(Module, Function, Arguments))},
    ok;
io_request({put_chars, Chars}, Owner) ->
    Owner ! {debug_output, to_bin(Chars)},
    ok;
io_request({setopts, _Options}, _Owner) ->
    ok;
io_request({get_geometry, _}, _Owner) ->
    {error, enotsup};
io_request({get_chars, _Encoding, _Prompt, _Count}, _Owner) ->
    eof;
io_request({get_line, _Encoding, _Prompt}, _Owner) ->
    eof;
io_request({get_until, _Encoding, _Prompt, _Module, _Function, _Arguments}, _Owner) ->
    eof;
io_request({requests, Requests}, Owner) ->
    lists:foreach(fun(Request) -> _ = io_request(Request, Owner) end, Requests),
    ok;
io_request(_Other, _Owner) ->
    {error, request}.

encode(unicode, Chars) ->
    case unicode:characters_to_binary(Chars) of
        Bin when is_binary(Bin) -> Bin;
        _ -> to_bin(io_lib:format("~tp", [Chars]))
    end;
encode(_Encoding, Chars) -> to_bin(Chars).

to_bin(Value) when is_atom(Value) -> atom_to_binary(Value, utf8);
to_bin(Value) when is_binary(Value) -> Value;
to_bin(Value) -> unicode:characters_to_binary(Value).

send_output(Category, Text, State) ->
    event(State, <<"output">>, #{<<"category">> => Category, <<"output">> => Text}).
