/**
 * Curated lesson guides for the Erlang CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson with an overview card, then teaches one concept per
 * card in plain language with a small sample, and the lesson's multiple-choice
 * exercises check them. Content is static and client-side, like the exercises
 * themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const ERLANG_GUIDES: Record<string, CodeLingoGuide> = {
  'erlang-overview': [
    {
      title: 'In this lesson',
      body: `This lesson opens the Erlang track: what kind of language Erlang is, where it runs, and the runtime ideas - the BEAM, lightweight processes and immutable values - that every later lesson builds on.`,
    },
    {
      title: 'Built for systems that keep running',
      body: `Erlang was created at Ericsson for telephone switches, where downtime is unacceptable. Today it powers messaging brokers, databases and distributed services. The language and its OTP libraries are tuned for fault tolerance and concurrency rather than raw numeric speed.`,
      code: `% a supervision tree restarts crashed children
{ok, Pid} = my_sup:start_link().`,
    },
    {
      title: 'Types live on values',
      body: `Erlang is dynamically typed: a variable is a name bound to a term, and the term carries its type. The compiler checks syntax and some patterns, but a mismatch usually appears at runtime as a badmatch or function_clause error. Pattern matching is how you assert shape.`,
      code: `X = {ok, 42},
{ok, N} = X.  % N = 42`,
    },
    {
      title: 'The BEAM runs many small processes',
      body: `The BEAM is the Erlang virtual machine, the runtime that executes compiled modules. It schedules millions of lightweight processes itself, each with a small heap and mailbox, instead of mapping each one to an OS thread. Spawning is cheap, so designs favor many small processes that talk by messages.`,
      code: `Pid = spawn(fun() -> receive ping -> io:format("pong~n") end end),
Pid ! ping.`,
    },
    {
      title: 'Values never change',
      body: `Data is immutable: binding a variable or passing a list to a function never edits the original. A "change" produces a new value, and processes share nothing, so there are no data races. This is what makes concurrency safe by default.`,
      code: `L = [1, 2],
L2 = [0 | L].  % L is still [1, 2]`,
    },
    {
      title: 'Hot code and supervision',
      body: `Two features set Erlang apart. Modules can be reloaded while the system runs (hot code loading), and supervision trees restart failed processes instead of catching every error. Together they let a system be upgraded and repaired without a full restart.`,
      code: `% load a new module version while the VM runs
code:load_file(my_module).`,
    },
  ],
  'erlang-basics': [
    {
      title: 'In this lesson',
      body: `This lesson covers the shape of Erlang terms and the match operator: what a value is, how a variable gets bound, and how to choose between alternatives. These are the rules every later lesson assumes.`,
    },
    {
      title: '= matches, and variables bind once',
      body: `In Erlang \`=\` is a match, not an assignment: the left side is a pattern and the right side a value. A fresh variable takes the value, but matching an already-bound variable only succeeds when both sides are exactly equal - otherwise you get a \`badmatch\` error. Variables are single-assignment within a clause, which is why loops are written as recursion.`,
      code: `X = 10,  % binds X
X = 10,  % matches: ok
X = 20.  % badmatch`,
    },
    {
      title: 'A string is a list of code points',
      body: `A double-quoted string such as "hello" is shorthand for a list of integers, one per character (code point). Ordinary list functions therefore work on it: \`length/1\`, \`++\`, comprehensions. Binaries written \`<<"hello">>\` are the compact alternative for bytes and UTF-8 text.`,
      code: `"hello" =:= [104, 101, 108, 108, 111].  % true
<<"hello">>.                          % <<"hello">>`,
    },
    {
      title: 'Binaries are the compact alternative',
      body: `A binary is a sequence of bytes written \`<<"...">>\` and measured with \`byte_size/1\`; it does not store one integer per character. For text, \`unicode:characters_to_binary/1\` encodes a string as UTF-8. Use a binary for I/O and network data, and a list when you want easy character processing.`,
      code: `<<"hello">>.                          % 5 bytes
unicode:characters_to_binary("hé").  % UTF-8 bytes`,
    },
    {
      title: 'case picks the first matching clause',
      body: `\`case\` tries its clauses top-down and runs the first whose pattern matches, binding that clause's variables. Later clauses are never tried, so put specific patterns before general ones. If none match, the expression raises a \`case_clause\` error.`,
      code: `case {ok, 42} of
    {ok, Value} -> Value;  % 42
    error -> 0
end.`,
    },
    {
      title: 'There is no null',
      body: `Erlang has no null type. The atom \`undefined\` marks a missing field, and tagged tuples such as \`{error, not_found}\` make absence explicit so callers must match on it. That pushes handling into the code instead of letting a nil slip through.`,
      code: `maps:get(name, #{}, undefined).  % undefined
{error, not_found}.`,
    },
  ],
  'erlang-fundamentals-values': [
    {
      title: 'In this lesson',
      body: `Two values can look equal and still be different: 1 and 1.0, or an integer key and its float twin. This lesson separates numeric equality from exact equality and shows where the difference bites.`,
    },
    {
      title: '== compares numerically, =:= exactly',
      body: `\`==\` converts between integer and float before comparing, so \`1 == 1.0\` is true. \`=:=\` requires both the type and the value to match, so the same comparison is false. The negations are \`/=\` and \`=/=\`; prefer \`=:=\` unless numeric coercion is what you mean.`,
      code: `1 == 1.0.   % true
1 =:= 1.0.  % false`,
    },
    {
      title: 'Terms have a total order',
      body: `Erlang can compare any two terms, even of different types, so sorting never fails. Numbers compare numerically, atoms compare alphabetically, and between types the order is number < atom < reference < fun < port < pid < tuple < map < nil < list < binary. That fixed sequence is called Erlang's term order.`,
      code: `lists:sort([b, 2, a, 1]).  % [1, 2, a, b]
1 < a.                    % true`,
    },
    {
      title: 'Matching is exact',
      body: `\`=\` matches with \`=:=\` semantics, so binding \`X\` to 1 and later matching \`X = 1.0\` raises \`badmatch\`. Pattern matching never coerces a float to an integer, even though \`1 == 1.0\` is true. Mixing the two notions is a common source of confusion.`,
      code: `X = 1,
X = 1.0.  % badmatch`,
    },
    {
      title: 'Map keys compare exactly too',
      body: `Map keys use \`=:=\` as well, so \`maps:get(1.0, #{1 => one})\` misses the integer key 1. Keys arriving from JSON or from division may be floats where you expect integers. Normalize with \`round/1\` or \`trunc/1\` before storing them.`,
      code: `maps:get(1.0, #{1 => one}, missing).  % missing`,
    },
  ],
  'erlang-fundamentals-errors': [
    {
      title: 'In this lesson',
      body: `Erlang errors are ordinary values you can catch, but the class tells you what kind of event it is. This lesson covers the three classes, the try/catch shape and the cleanup clause.`,
    },
    {
      title: 'Exceptions have a class',
      body: `Every exception carries one of three classes: \`error\` for runtime faults and bad input, \`throw\` for a deliberate non-local return, and \`exit\` for a process that is stopping. \`catch\` matches the class and reason separately, as in \`error:badarg\`. The class decides who is expected to handle it.`,
      code: `catch error(badarg).  % {'EXIT', {badarg, _Stack}}`,
    },
    {
      title: 'try turns an exception into a value',
      body: `\`try Expr of ... catch Class:Reason -> ... end\` runs Expr and routes any exception to a matching catch clause. The \`of\` section only runs on success, so it can pattern match the normal result safely. Without try, an uncaught exception crashes the process.`,
      code: `try maps:get(missing, #{}) of
    Value -> Value
catch
    error:Reason -> {error, Reason}  % {error, {badkey, missing}}
end.`,
    },
    {
      title: 'throw, error and exit signal different intents',
      body: `\`throw\` means "handle this nearby" and is meant for control flow that your own code catches. \`error\` means a bug or invalid input and usually should crash, while \`exit\` means "stop" and is what supervisors watch. Catching an \`error\` without a good reason hides real failures.`,
      code: `throw({retry, 3}).  % caught by your code
error(badarg).      % a bug
exit(normal).       % process stops`,
    },
    {
      title: 'after always runs',
      body: `The \`after\` clause is like \`finally\`: it runs whether the body succeeds, raises or exits. It is where you release a file handle, socket or lock. It does not swallow the exception, and a crash inside \`after\` would replace the original one.`,
      code: `try
    open_and_use()
after
    file:close(F)
end.`,
    },
  ],
  'erlang-primitive-types': [
    {
      title: 'In this lesson',
      body: `Erlang has a small set of primitive terms and a few surprises: integers never overflow, floats are doubles and strings are lists. These cards pin down what each type really is so you can predict how values print and compare.`,
    },
    {
      title: 'Integers are bignums',
      body: `An Erlang integer has arbitrary precision: it grows as large as memory allows, so arithmetic never silently overflows. That makes it safe for counters, hashes and money in cents. \`1 bsl 100\` is exact, unlike the same shift in a fixed-width language.`,
      code: `1 bsl 100.  % exact big integer`,
    },
    {
      title: 'Floats are 64-bit doubles',
      body: `A float is an IEEE-754 double, so it has about 15-17 significant digits and can round decimals such as 0.1. Mixing an integer with a float in arithmetic yields a float. Use integers or a decimal library when exactness matters.`,
      code: `0.1 + 0.2.  % 0.30000000000000004
1 + 2.0.    % 3.0`,
    },
    {
      title: 'A string is a list of code points',
      body: `By default "hello" is a list of integers, one per Unicode code point. A binary (\`<<"hello">>\`) stores the UTF-8 bytes compactly instead. That is why \`length/1\` counts characters while \`byte_size/1\` on the encoded binary counts bytes.`,
      code: `length("😀").                                   % 1: one code point
byte_size(unicode:characters_to_binary("😀")).  % 4 bytes`,
    },
    {
      title: 'Atoms are named constants',
      body: `An atom is a literal name such as \`ok\`, \`error\` or \`true\`, written bare or quoted. Atoms are compared by name and are the usual tags in tuples and return values. They are not garbage-collected strings, so avoid creating them dynamically from user input.`,
      code: `Status = ok,
{Status, error}.  % {ok, error}`,
    },
    {
      title: 'A record is a tagged tuple',
      body: `\`-record(person, {name, age})\` compiles to a tuple whose first element is the record name: \`{person, Name, Age}\`. Field access is sugar over tuple indexing with a compile-time index. Defaults fill omitted fields at construction.`,
      code: `-record(user, {name, role = member}).
U = #user{name = "Ada"},
U#user.role.  % member`,
    },
  ],
  'erlang-access-modifiers': [
    {
      title: 'In this lesson',
      body: `A module is Erlang's unit of code, and its export list is the interface other modules see. These cards explain arity, exports and what privacy means when there is no \`private\` keyword.`,
    },
    {
      title: 'A function is name plus arity',
      body: `In Erlang \`f/1\` (one argument) and \`f/2\` (two) are entirely different functions, so each must be listed separately. Arity is part of the name when you export, import or apply. That is why a missing \`f/2\` says \`undef\` even when \`f/1\` exists.`,
      code: `-export([f/1, f/2]).`,
    },
    {
      title: '-export is the module interface',
      body: `Only functions listed in \`-export([...])\` can be called from other modules or the shell. The list is the module's public API, so keeping it small makes the module easier to reason about. Every module starts with \`-module(name).\` and usually one \`-export\`.`,
      code: `-module(counter).
-export([next/1]).
next(N) -> N + 1.`,
    },
    {
      title: 'Everything else stays private',
      body: `An unexported function is callable only inside its own module. \`apply/3\` and \`-import\` cannot bypass the export list - it is the only gate. That is the whole privacy model: there are no access keywords.`,
      code: `bump(N) -> N + 1.  % not exported
% apply(counter, bump, [1])  % undef`,
    },
    {
      title: 'export_all opens everything',
      body: `\`-compile(export_all)\` skips the export list and exposes every function. It is handy while testing in the shell but discouraged in production because it publishes internals. The shell can also compile a module with \`c(module, [export_all])\`.`,
      code: `-compile(export_all).`,
    },
  ],
  'erlang-control': [
    {
      title: 'In this lesson',
      body: `Erlang has no loops: control flow is clauses, guards and recursion, with \`try\`/\`catch\` for errors. These cards show how a call picks a clause and how to fold a list into one value.`,
    },
    {
      title: 'Clauses are tried top-down',
      body: `A function with several clauses runs the first one whose pattern matches, so order matters - put specific patterns before general ones. A clause whose pattern matches but whose guard fails is skipped, not fatal.`,
      code: `classify(N) when N < 0 -> negative;
classify(0) -> zero;
classify(_) -> positive.`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive function calls itself with a smaller input, and a base clause ends the chain. Without it the calls never stop and the process eventually runs out of memory. A tail-recursive call, the last thing a clause does, runs in constant stack space.`,
      code: `fact(0) -> 1;
fact(N) -> N * fact(N - 1).`,
    },
    {
      title: 'Guards filter a clause',
      body: `A guard (\`when is_integer(N), N > 0\`) runs after the pattern matches and may only call a restricted set of side-effect-free functions. If it fails, Erlang tries the next clause instead of raising. That makes guards a filter, not an assertion.`,
      code: `abs(N) when N < 0 -> -N;
abs(N) -> N.`,
    },
    {
      title: 'foldl threads an accumulator',
      body: `\`lists:foldl(Fun, Acc0, List)\` calls the fun with each element and the running accumulator, returning the final accumulator. \`foldr\` goes right to left, which matters for non-commutative operations. Most list transforms - sum, reverse, building a map - are folds in disguise.`,
      code: `lists:foldl(fun(X, Acc) -> X + Acc end, 0, [1, 2, 3]).  % 6`,
    },
    {
      title: 'try/catch turns exceptions into values',
      body: `\`try Expr of Value -> ... catch error:Reason -> {error, Reason} end\` converts a raised exception into a normal return value. A \`case\` can only match values that were actually returned, so it cannot see a crash. The optional \`after\` clause always runs, which is where cleanup belongs.`,
      code: `try risky() of
    Value -> Value
catch
    error:Reason -> {error, Reason}
end.`,
    },
  ],
  'erlang-collections': [
    {
      title: 'In this lesson',
      body: `Lists, maps and binaries are the working collections of Erlang, and each has its own idioms. These cards cover lookup, comprehensions and matching binary data.`,
    },
    {
      title: 'A map looks up by key',
      body: `A map (\`#{}\`) is a hash-based key-value table with fast lookup by key. A list needs a linear scan, while a tuple or record needs a numeric index. Maps are the default dictionary in modern Erlang.`,
      code: `M = #{a => 1, b => 2},
maps:get(a, M).  % 1`,
    },
    {
      title: 'A list comprehension maps and filters',
      body: `\`[Expr || X <- List, Condition]\` runs Expr for every X that passes the condition, combining map and filter in one expression. Generators can be nested or draw from several lists, and extra filters narrow further. The result is always a new list.`,
      code: `[X * 2 || X <- [1, 2, 3, 4], X rem 2 =:= 0].  % [4, 8]`,
    },
    {
      title: 'Binary patterns match bytes',
      body: `\`<<"admin:", Id/binary>>\` matches the literal prefix and binds the remaining bytes to Id, still as a binary. Segments can specify type and size, such as \`N:32/integer\`. A mismatch raises \`badmatch\`, like any other pattern.`,
      code: `<<"admin:", Id/binary>> = <<"admin:42">>,
Id.  % <<"42">>`,
    },
    {
      title: 'An iolist is nested output pieces',
      body: `An iolist is a nested list of binaries and byte integers, a shape built without copying as output is assembled. It is what \`io:format\` and sockets accept, so you rarely need one flat binary until the end.`,
      code: `[<<"a">>, [98, 99]].  % pieces of <<"abc">>`,
    },
    {
      title: 'iolist_to_binary flattens in one pass',
      body: `\`iolist_to_binary/1\` flattens any iolist in one pass and also accepts a bare binary. \`list_to_binary/1\` handles nested pieces too, but rejects a binary that is already flat. That extra case is why iolist_to_binary fits code where the assembled value may already be a binary.`,
      code: `iolist_to_binary([<<"a">>, [98, 99]]).  % <<"abc">>
iolist_to_binary(<<"a">>).              % <<"a">>`,
    },
  ],
  'erlang-behaviours': [
    {
      title: 'In this lesson',
      body: `Records give shape to tuples, behaviours give shape to modules, and both are how Erlang builds abstractions without classes. These cards explain the sugar and the contracts.`,
    },
    {
      title: 'A record is a tagged tuple with defaults',
      body: `Records are compile-time sugar over tuples: the tag is the record name and omitted fields take their declared defaults. \`#user{name = "Ada"}\` becomes \`{user, "Ada", member}\`. Because it is still a tuple, you can pattern match it like one.`,
      code: `-record(user, {name, role = member}).
#user{name = "Ada"}.  % {user, "Ada", member}`,
    },
    {
      title: 'A behaviour is a callback contract',
      body: `A behaviour such as \`gen_server\` defines callbacks your module must implement, and OTP calls them when messages arrive. Declaring \`-behaviour(gen_server)\` makes the compiler warn about missing callbacks. It is interface inheritance without class inheritance.`,
      code: `-behaviour(gen_server).
-export([init/1, handle_call/3, handle_cast/2]).`,
    },
    {
      title: 'Clauses dispatch on the tuple tag',
      body: `A multi-clause function matches on the shape of its argument, so the tag \`{rect, W, H}\` selects the rectangle clause. This is Erlang's replacement for method dispatch: the data carries its own tag. A call with no matching clause raises \`function_clause\`.`,
      code: `area({circle, R}) -> 3.14159 * R * R;
area({rect, W, H}) -> W * H.`,
    },
    {
      title: 'Share behavior by composing modules',
      body: `Erlang has no inheritance. Reuse comes from calling another module's exported functions, passing funs around, or implementing a shared behaviour. A module's export list is its interface, and composition keeps each module small and testable.`,
      code: `-module(logger_util).
-export([log/1]).
log(Msg) -> io:format("~p~n", [Msg]).
% logger_util:log({ok, 1}).`,
    },
  ],
  'erlang-functional': [
    {
      title: 'In this lesson',
      body: `Erlang is a functional language in practice: funs are values, data is immutable and higher-order functions replace most loops. These cards cover what that means for sharing and transforming data.`,
    },
    {
      title: 'Funs are values',
      body: `\`fun(X) -> X * 2 end\` is an anonymous function you can bind to a variable, pass to another function or return. Named functions can be referred to as \`fun module:name/arity\`. This is what enables map, filter and fold.`,
      code: `lists:map(fun(X) -> X + 1 end, [1, 2]).  % [2, 3]`,
    },
    {
      title: 'Closures capture variables',
      body: `A fun remembers the variables from where it was created, so it can still use them later - that captured environment is called a closure. Rebinding a captured variable afterwards does not change the fun's copy. This is how callbacks carry context without global state.`,
      code: `Add = fun(X, Y) -> X + Y end,
Inc = fun(X) -> Add(X, 1) end,
Inc(4).  % 5`,
    },
    {
      title: 'Data is immutable',
      body: `Values never change in place: a function receiving a list cannot modify it, only return new data. This removes whole classes of bugs in concurrent code because no one can mutate shared state. Structurally sharing the unchanged tail keeps copying cheap.`,
      code: `L = [1, 2],
lists:reverse(L).  % [2, 1], L is still [1, 2]`,
    },
    {
      title: 'map applies a fun to each element',
      body: `\`lists:map(Fun, List)\` calls the fun once per element and collects the results in order. It never changes the input list. \`lists:filter/2\` and \`lists:foldl/3\` complete the trio of list transformations.`,
      code: `lists:map(fun(X) -> X * X end, [1, 2, 3]).  % [1, 4, 9]`,
    },
    {
      title: 'Patterns match structure',
      body: `A clause head matches shapes, not just values: \`{ok, X}\` matches any ok tuple, and \`#{key := Y}\` requires the map to contain \`key\` (the \`:=\` operator). Variables in a pattern are bound when the match succeeds. This is how functions destructure arguments without accessor calls.`,
      code: `f({ok, X}, #{key := Y}) -> {X, Y}.
f({ok, 1}, #{key => 2, other => 3}).  % {1, 2}`,
    },
  ],
  'erlang-concurrency': [
    {
      title: 'In this lesson',
      body: `Concurrency is Erlang's reason to exist: cheap processes, isolated heaps and asynchronous messages. These cards cover the model and the gen_server pattern built on it.`,
    },
    {
      title: 'A process has its own heap',
      body: `\`spawn\` creates a lightweight Erlang process that shares nothing with others: each has its own heap and mailbox. Isolation means one process cannot corrupt another's data, and a crash is contained. The BEAM, not the operating system, schedules them.`,
      code: `Pid = spawn(fun() -> ok end),
is_pid(Pid).  % true`,
    },
    {
      title: 'Processes talk by message passing',
      body: `\`Pid ! Msg\` sends a message asynchronously, and \`receive\` removes a matching one from the mailbox, waiting until it arrives. A receive with no matching message blocks forever unless it has an \`after\` timeout. Replies usually go back to \`self()\`, the caller's pid.`,
      code: `Self = self(),
spawn(fun() -> Self ! {done, 1 + 1} end),
receive {done, N} -> N end.  % 2`,
    },
    {
      title: 'Messages are copied, so no locks',
      body: `Data passed between processes is copied (except for a few special cases such as large binaries), which removes shared-memory races. Coordination is explicit message passing, or shared tables such as ETS. The cost is copy time, not lock contention.`,
      code: `Pid ! {ping, self()}  % sending never mutates the sender's data`,
    },
    {
      title: 'gen_server keeps state in a process',
      body: `A gen_server serializes calls to its state: one callback runs at a time per server. \`{reply, Reply, NewState}\` answers the caller and stores the new state; \`{noreply, NewState}\` answers later or never. OTP handles the protocol, supervision and timeouts around your callbacks.`,
      code: `handle_call({add, N}, _From, Count) ->
    {reply, Count + N, Count + N}.`,
    },
    {
      title: 'A slow subscriber only grows its mailbox',
      body: `Sending is asynchronous, so a publisher never waits for a subscriber - a slow one just accumulates messages. Production brokers add backpressure, bounded queues or drop policies. In Erlang terms, an unbounded mailbox is a memory leak waiting for a slow consumer.`,
      code: `erlang:process_info(Pid, message_queue_len).`,
    },
  ],
  'erlang-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary Erlang pieces: an ETS table, a gen_server timer, a backoff delay and a map update. The cards focus on why each piece fits.`,
    },
    {
      title: 'ETS shares a table across processes',
      body: `ETS is a shared table owned by a process but readable, and possibly writable, by many. \`ets:update_counter\` updates an entry atomically, so a rate limiter does not need one serializing server. The owner's death destroys the table, which is why supervisors own shared tables.`,
      code: `Tab = ets:new(counters, [public, named_table]),
ets:update_counter(Tab, hits, 1).  % atomic`,
    },
    {
      title: 'A gen_server timeout is a debounce',
      body: `Returning \`{noreply, State, 300}\` starts a timer; if no message arrives in 300 ms, the server receives the atom \`timeout\`. Each new message restarts the timer, so work runs only after silence. That is debounce implemented in the server loop itself.`,
      code: `handle_cast({msg, M}, _State) -> {noreply, M, 300};
handle_info(timeout, M) -> deliver(M), {noreply, undefined}.`,
    },
    {
      title: 'Backoff doubles with a cap',
      body: `Retries wait longer after each failure - usually doubling up to a cap - so a failing service gets room to recover. Jitter randomizes the delay so many clients do not retry at once. Without a cap, delays grow unusably large.`,
      code: `Delay = min(Cap, Base bsl Attempt) + rand:uniform(Jitter),
timer:sleep(Delay).`,
    },
    {
      title: 'update_with inserts a default',
      body: `\`maps:update_with(Key, Fun, Init, Map)\` applies Fun to an existing value, or inserts Init when the key is missing. It returns a new map, like every map operation. This is exactly what a counter or inventory update needs.`,
      code: `maps:update_with(k, fun(C) -> C + 1 end, 1, #{}).  % #{k => 1}`,
    },
  ],
  'erlang-strings': [
    {
      title: 'In this lesson',
      body: `Text in Erlang is either a list of code points or a binary of UTF-8 bytes, and the two count and compare differently. These cards cover the traps that follow.`,
    },
    {
      title: 'A string literal is a list',
      body: `"😀" is a list with one element per code point, so \`length/1\` counts characters, not bytes. List functions such as \`++\` and comprehensions work directly on it. The cost is memory: one integer per character.`,
      code: `length("😀").  % 1`,
    },
    {
      title: 'UTF-8 spends several bytes per character',
      body: `Encoding the same string as UTF-8 gives a binary: an emoji takes four bytes there. \`unicode:characters_to_binary/1\` does the conversion. \`byte_size/1\` on that binary counts bytes, while \`string:length/1\` counts characters.`,
      code: `byte_size(unicode:characters_to_binary("😀")).  % 4`,
    },
    {
      title: 'string functions split and join',
      body: `\`string:split/3\` with \`all\` cuts at every separator, and \`string:join/2\` glues the pieces back with a new one. The result is a flat string (a list of code points). Both also work on binaries when the input is a binary.`,
      code: `string:join(string:split("a,b,c", ",", all), "-").  % "a-b-c"`,
    },
    {
      title: 'io:format ~s prints text, ~p prints terms',
      body: `\`~s\` writes a string or charlist as text; \`~p\` formats any term in Erlang syntax, quoting when needed. \`~n\` adds a newline and \`~w\` is like \`~p\` without line breaks. Format directives are the standard way to log Erlang values.`,
      code: `io:format("~s ~p~n", ["hi", {ok, 1}]).  % hi {ok,1}`,
    },
    {
      title: 'A list and a binary are different types',
      body: `"abc" is [97, 98, 99] and \`<<"abc">>\` is a binary, so \`==\` is false despite the same bytes. \`list_to_binary/1\` converts, and \`binary_to_list/1\` goes back. Always know which one an API expects.`,
      code: `"abc" == <<"abc">>.                 % false
list_to_binary("abc") == <<"abc">>.  % true`,
    },
  ],
  'erlang-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model, and Erlang's standard library offers several shapes. These cards cover the queue, the map, sorting and the default that raises.`,
    },
    {
      title: 'A queue is O(1) at both ends',
      body: `The \`queue\` module keeps two lists, front and back, so \`queue:in/2\` and \`queue:out/1\` are both amortized O(1). Appending to a plain list with \`++\` copies the whole list. Use a queue for FIFO work such as BFS or job buffers.`,
      code: `Q = queue:from_list([1, 2]),
{{value, 1}, _} = queue:out(Q).`,
    },
    {
      title: 'A map is a hash array mapped trie',
      body: `A key hashes into a bucket and the trie depth grows logarithmically, so lookup is effectively constant on average and O(log n) in the worst case. Maps are persistent: an update returns a new map sharing most of the structure. A list or proplist would need a linear scan.`,
      code: `maps:get(a, #{a => 1}).  % 1`,
    },
    {
      title: 'usort sorts and removes duplicates',
      body: `\`lists:usort/1\` sorts and deduplicates in one step; \`lists:sort/1\` keeps repeated elements. Both use Erlang's total term order, so mixed types never fail. \`usort\` costs a little more but often replaces a sort plus a set.`,
      code: `lists:usort([3, 1, 2, 1]).  % [1, 2, 3]
lists:sort([3, 1, 2, 1]).   % [1, 1, 2, 3]`,
    },
    {
      title: 'maps:get raises on a missing key',
      body: `\`maps:get/2\` raises \`{badkey, Key}\` when the key is absent. Use \`maps:find/2\` for \`error\`/\`{ok, Value}\` or \`maps:get/3\` for a default. Prefer the raising version when the key is an invariant, and the default version when absence is expected.`,
      code: `maps:get(missing, #{a => 1}).     % error
maps:get(missing, #{a => 1}, 0).  % 0`,
    },
  ],
  'erlang-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is large, but a few modules cover most day-to-day work - math, files, dates and regular expressions - each with an edge worth knowing. These cards tour them.`,
    },
    {
      title: 'math functions work in floats',
      body: `\`math\` takes and returns floats, so \`math:sqrt(16.0)\` is \`4.0\`, not the integer 4. \`trunc/1\` converts back to an integer and \`round/1\` rounds to the nearest. An integer argument is converted to a float for you.`,
      code: `math:sqrt(16.0).        % 4.0
trunc(math:sqrt(16.0)).  % 4`,
    },
    {
      title: 'file:read_file returns a tuple',
      body: `\`file:read_file/1\` returns \`{ok, Binary}\` or \`{error, Reason}\`, never the contents alone. Match the tuple so a missing file crashes visibly instead of flowing on as a tuple. Use \`binary_to_list/1\` if you need a charlist.`,
      code: `{ok, Bin} = file:read_file("in.txt").`,
    },
    {
      title: 'calendar weeks start on Monday',
      body: `\`calendar:day_of_the_week/1\` returns 1 for Monday through 7 for Sunday. So Thursday - like 2026-01-01 - is 4. This is ISO 8601 numbering, unlike JavaScript's Sunday-first convention.`,
      code: `calendar:day_of_the_week({2026, 1, 1}).  % 4`,
    },
    {
      title: 're:replace takes a regex',
      body: `The pattern is a regular expression, and the \`global\` option replaces every match, not just the first. \`{return, list}\` asks for a charlist; the default is a binary. Regex is powerful but slow for plain splits - \`string:split/3\` is usually faster.`,
      code: `re:replace("a1b2", "\\\\d", "#", [global, {return, list}]).
% "a#b#"`,
    },
  ],
};
