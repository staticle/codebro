/**
 * CodeLingo: the Erlang course.
 *
 * Eleven units: an overview of the language and runtime, then the same roadmap
 * as every language track - basics, types, control flow, collections,
 * records/behaviours, functional programming, concurrency, machine coding,
 * strings and the standard library. Most units hold one lesson of four
 * multiple-choice challenges; the basics unit adds two fundamentals lessons.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const ERLANG_UNITS: CodeLingoUnit[] = [
  {
    id: 'erlang-overview',
    title: 'Erlang Overview',
    description:
      'What Erlang is, where it runs, and the runtime ideas - the BEAM, lightweight processes, immutable values - behind the rest of the track.',
    color: '#58cc02',
    lessons: [
      {
        id: 'erlang-overview',
        title: 'What Erlang is',
        challenges: [
          {
            id: 'erlang-overview:1',
            type: 'assist',
            question: 'What is Erlang best known for building?',
            options: [
              { id: 'a', text: 'Static websites and stylesheets' },
              {
                id: 'b',
                text: 'Fault-tolerant, concurrent systems such as telecom switches and messaging servers',
              },
              { id: 'c', text: 'Operating-system kernels only' },
              { id: 'd', text: 'Single-threaded data pipelines' },
            ],
            correctOption: 'b',
            explanation:
              "Erlang came out of Ericsson's telephone exchange work, and its OTP libraries still power messaging brokers, databases and distributed services that must keep running while parts fail. It runs on the BEAM virtual machine, which hosts many lightweight processes.",
          },
          {
            id: 'erlang-overview:2',
            type: 'select',
            question: 'Erlang is dynamically typed. What does that mean?',
            options: [
              { id: 'a', text: 'Every variable declares a fixed type' },
              { id: 'b', text: 'Types belong to values and are checked at runtime' },
              { id: 'c', text: 'There are no types at all' },
              { id: 'd', text: 'The compiler proves every type before running' },
            ],
            correctOption: 'b',
            explanation:
              'A variable is just a name bound to a term, and the term carries its type; the compiler checks syntax and patterns, but a mismatch usually shows up at runtime as a badmatch or function_clause error. Pattern matching is how Erlang code asserts shape.',
          },
          {
            id: 'erlang-overview:3',
            type: 'assist',
            question: 'What executes Erlang code, and why can one node run millions of processes?',
            options: [
              {
                id: 'a',
                text: 'The BEAM virtual machine schedules lightweight processes itself, each with a small heap and mailbox',
              },
              { id: 'b', text: 'The JVM maps each process to an OS thread' },
              { id: 'c', text: 'The V8 engine runs them on one shared heap' },
              { id: 'd', text: 'The OS forks a new process for each Erlang process' },
            ],
            correctOption: 'a',
            explanation:
              'The BEAM is the Erlang runtime; it schedules its own processes instead of assigning one OS thread each, so spawning is cheap. That is why Erlang designs use many small isolated processes that communicate by messages.',
          },
          {
            id: 'erlang-overview:4',
            type: 'select',
            question: 'Which Erlang feature lets you upgrade a running system without stopping it?',
            options: [
              { id: 'a', text: 'Garbage collection' },
              { id: 'b', text: 'Pattern matching' },
              { id: 'c', text: 'Hot code loading, swapping a new module version while the VM runs' },
              { id: 'd', text: 'The Erlang shell' },
            ],
            correctOption: 'c',
            explanation:
              "The VM can load a new version of a module while processes keep running, and OTP release handling coordinates the switch. Telecom systems use it to upgrade without downtime, which is a big part of Erlang's reputation.",
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-basics',
    title: 'Erlang Basics',
    description: 'Atoms, tuples, lists, binaries and the match operator at the core of Erlang.',
    color: '#58cc02',
    lessons: [
      {
        id: 'erlang-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'erlang-basics:1',
            type: 'select',
            question: 'What happens when this is evaluated?',
            code: `X = 10,
X = 10,
X = 20.`,
            options: [
              { id: 'a', text: 'It fails with a badmatch on `X = 20`' },
              { id: 'b', text: '`X` becomes 20' },
              { id: 'c', text: 'It evaluates to `false`' },
              { id: 'd', text: '`X` becomes unbound again' },
            ],
            correctOption: 'a',
            explanation:
              'Erlang variables are single-assignment: `X = 20` is a match against 10, and a failed match raises a badmatch error.',
          },
          {
            id: 'erlang-basics:2',
            type: 'assist',
            question: 'What is a double-quoted string such as `"hello"` in Erlang?',
            options: [
              { id: 'a', text: 'An atom' },
              { id: 'b', text: 'A map' },
              { id: 'c', text: 'A binary' },
              { id: 'd', text: 'A list of character codes' },
            ],
            correctOption: 'd',
            explanation:
              '`"hello"` is the list `[104, 101, 108, 108, 111]`; write `<<"hello">>` when you want a binary.',
          },
          {
            id: 'erlang-basics:3',
            type: 'select',
            question: 'What is the result?',
            code: `case {ok, 42} of
  {ok, Value} -> Value;
  error -> 0
end`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '{ok, 42}', mono: true },
              { id: 'c', text: '42', mono: true },
              { id: 'd', text: 'error', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'The tuple matches the first clause and binds `Value` to 42; the second clause is never tried.',
          },
          {
            id: 'erlang-basics:4',
            type: 'assist',
            question: 'Erlang has no `null`. How is a missing value typically represented?',
            options: [
              { id: 'a', text: 'With `nil`' },
              { id: 'b', text: 'With the atom `undefined` or a tagged tuple like `{error, not_found}`' },
              { id: 'c', text: 'With 0' },
              { id: 'd', text: 'With an empty string only' },
            ],
            correctOption: 'b',
            explanation:
              'Tagged tuples make absence explicit and force the caller to match on it; `undefined` is common for optional fields.',
          },
        ],
      },
      {
        id: 'erlang-fundamentals-values',
        title: 'Values & equality',
        challenges: [
          {
            id: 'erlang-fundamentals-values:1',
            type: 'select',
            question: 'What is the result?',
            code: `{1 == 1.0, 1 =:= 1.0}.`,
            options: [
              { id: 'a', text: '{true, true}', mono: true },
              { id: 'b', text: '{true, false}', mono: true },
              { id: 'c', text: '{false, true}', mono: true },
              { id: 'd', text: '{false, false}', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`==` compares numerically, converting the float, so 1 == 1.0 is true. `=:=` also requires the same type, so it is false; `=/=` is its negation.',
          },
          {
            id: 'erlang-fundamentals-values:2',
            type: 'select',
            question: 'What is the result?',
            code: `lists:sort([b, 2, a, 1]).`,
            options: [
              { id: 'a', text: '[1, 2, a, b]', mono: true },
              { id: 'b', text: '[a, b, 1, 2]', mono: true },
              { id: 'c', text: '[b, a, 2, 1]', mono: true },
              { id: 'd', text: '[2, 1, b, a]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Erlang defines a total order over all terms: numbers compare numerically and come before atoms, which compare alphabetically. So sort never fails on mixed types and returns [1, 2, a, b].',
          },
          {
            id: 'erlang-fundamentals-values:3',
            type: 'assist',
            question: 'What happens?',
            code: `X = 1,
X = 1.0.`,
            options: [
              { id: 'a', text: '`X` becomes 1.0' },
              { id: 'b', text: 'It evaluates to `false`' },
              { id: 'c', text: 'A badmatch error, because matching uses exact equality' },
              { id: 'd', text: 'It succeeds because `1 == 1.0`' },
            ],
            correctOption: 'c',
            explanation:
              'Pattern matching compares with `=:=`, and 1 =:= 1.0 is false, so the second line raises badmatch even though 1 == 1.0 is true. Use `==` explicitly when you mean numeric equality.',
          },
          {
            id: 'erlang-fundamentals-values:4',
            type: 'select',
            question: 'What is the result?',
            code: `M = #{1 => one},
maps:get(1.0, M, missing).`,
            options: [
              { id: 'a', text: 'one', mono: true },
              { id: 'b', text: 'missing', mono: true },
              { id: 'c', text: 'A badkey error' },
              { id: 'd', text: '1.0', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Map keys are compared with `=:=`, so the float 1.0 does not find the integer key 1 and the default is returned. JSON numbers and division results are common sources of float keys.',
          },
        ],
      },
      {
        id: 'erlang-fundamentals-errors',
        title: 'Error handling',
        challenges: [
          {
            id: 'erlang-fundamentals-errors:1',
            type: 'select',
            question: 'What are the three exception classes in Erlang?',
            options: [
              { id: 'a', text: '`error`, `throw` and `exit`', mono: true },
              { id: 'b', text: '`Exception`, `Error` and `Runtime`', mono: true },
              { id: 'c', text: '`try`, `catch` and `after`', mono: true },
              { id: 'd', text: '`badarg`, `badmatch` and `badarith`', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Every exception has a class: `error` for runtime faults, `throw` for a deliberate non-local return, and `exit` for a process that is stopping. try/catch can handle each class separately.',
          },
          {
            id: 'erlang-fundamentals-errors:2',
            type: 'select',
            question: 'What is the result?',
            code: `try maps:get(missing, #{}) of
    Value -> Value
catch
    error:Reason -> {error, Reason}
end.`,
            options: [
              { id: 'a', text: 'undefined', mono: true },
              { id: 'b', text: '{error, {badkey, missing}}', mono: true },
              { id: 'c', text: 'A crash, because catch cannot handle errors' },
              { id: 'd', text: '{}', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`maps:get/2` raises an error with reason `{badkey, missing}`; the catch clause matches class error, binds Reason and returns an ordinary tuple. Without the try, the process would crash.',
          },
          {
            id: 'erlang-fundamentals-errors:3',
            type: 'assist',
            question: 'When should you use `throw` instead of `error`?',
            options: [
              { id: 'a', text: 'For expected control flow that your own code catches' },
              { id: 'b', text: 'For fatal bugs that should crash the process' },
              { id: 'c', text: 'To stop the whole VM' },
              { id: 'd', text: 'Never - `throw` does not exist' },
            ],
            correctOption: 'a',
            explanation:
              '`throw` signals a deliberate non-local return, typically caught nearby. `error` signals a bug or invalid input and usually should crash, while `exit` asks a process to stop and is what supervisors watch.',
          },
          {
            id: 'erlang-fundamentals-errors:4',
            type: 'select',
            question: 'When does the `after` block run?',
            code: `try
    risky()
after
    file:close(F)
end.`,
            options: [
              { id: 'a', text: 'Only when `risky()` succeeds' },
              { id: 'b', text: 'Only when `risky()` raises' },
              { id: 'c', text: 'Always, whether the body succeeds or raises' },
              { id: 'd', text: 'Only if the exception is caught' },
            ],
            correctOption: 'c',
            explanation:
              '`after` is the cleanup clause: it runs on success, on any exception and even on an exit from the body. It does not swallow the exception, so the result or crash still propagates.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-types',
    title: 'Erlang Types & Exports',
    description: 'Bignums, binaries, tagged tuples and module export lists.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'erlang-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'erlang-primitive-types:1',
            type: 'assist',
            question: 'What limits an Erlang integer?',
            options: [
              { id: 'a', text: '32 bits' },
              { id: 'b', text: '64 bits' },
              { id: 'c', text: 'Memory: integers are bignums' },
              { id: 'd', text: '128 bits' },
            ],
            correctOption: 'c',
            explanation:
              'Integers are arbitrary precision, so arithmetic never overflows - only memory bounds them.',
          },
          {
            id: 'erlang-primitive-types:2',
            type: 'select',
            question: 'What is an Erlang float?',
            options: [
              { id: 'a', text: 'A 64-bit IEEE double' },
              { id: 'b', text: 'Arbitrary precision' },
              { id: 'c', text: 'A decimal' },
              { id: 'd', text: 'A 32-bit float' },
            ],
            correctOption: 'a',
            explanation:
              'Floats are 64-bit IEEE doubles; mixing them with integers in arithmetic gives a float.',
          },
          {
            id: 'erlang-primitive-types:3',
            type: 'assist',
            question: 'How is "hello" represented by default?',
            options: [
              { id: 'a', text: 'A binary' },
              { id: 'b', text: 'A list of code points' },
              { id: 'c', text: 'An atom' },
              { id: 'd', text: 'A tuple' },
            ],
            correctOption: 'b',
            explanation:
              'Erlang strings are lists of integers, so "hello" is [104, 101, 108, 108, 111]. Binaries (<<"hello">>) are the compact UTF-8 alternative.',
          },
          {
            id: 'erlang-primitive-types:4',
            type: 'select',
            question: 'What is an Erlang record?',
            options: [
              { id: 'a', text: 'A map' },
              { id: 'b', text: 'A tuple tagged with the record name' },
              { id: 'c', text: 'A class' },
              { id: 'd', text: 'A process dictionary entry' },
            ],
            correctOption: 'b',
            explanation:
              '-record(person, {name, age}) compiles to {person, Name, Age}: the tag is the first tuple element.',
          },
        ],
      },
      {
        id: 'erlang-access-modifiers',
        title: 'Module exports',
        challenges: [
          {
            id: 'erlang-access-modifiers:1',
            type: 'select',
            question: 'How does a module expose a function?',
            options: [
              { id: 'a', text: '-public', mono: true },
              { id: 'b', text: '-export([f/1])', mono: true },
              { id: 'c', text: 'def', mono: true },
              { id: 'd', text: '-import', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '-export lists {name, arity} pairs; f/1 and f/2 are different functions and must both be listed.',
          },
          {
            id: 'erlang-access-modifiers:2',
            type: 'assist',
            question: 'What is a function that is not in -export?',
            options: [
              { id: 'a', text: 'Public' },
              { id: 'b', text: 'Private to the module' },
              { id: 'c', text: 'Deleted' },
              { id: 'd', text: 'A macro' },
            ],
            correctOption: 'b',
            explanation:
              'Only exported functions are callable from other modules (or the shell); the rest are module-local.',
          },
          {
            id: 'erlang-access-modifiers:3',
            type: 'select',
            question: 'What does -compile(export_all) do?',
            options: [
              { id: 'a', text: 'Exports every function' },
              { id: 'b', text: 'Imports every module' },
              { id: 'c', text: 'Optimizes calls' },
              { id: 'd', text: 'Enables hot reload' },
            ],
            correctOption: 'a',
            explanation:
              'It skips -export and exposes everything: convenient for tests and the shell, discouraged in production.',
          },
          {
            id: 'erlang-access-modifiers:4',
            type: 'assist',
            question: 'Can another module call an unexported function?',
            options: [
              { id: 'a', text: 'Yes, with apply' },
              { id: 'b', text: 'No' },
              { id: 'c', text: 'Yes, with import' },
              { id: 'd', text: 'Only from the shell' },
            ],
            correctOption: 'b',
            explanation:
              'apply/3 only reaches exported functions, and -import only brings in exported ones. Export is the sole gate.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-control',
    title: 'Erlang Control Flow',
    description: 'Clauses, guards, recursion and the try/catch style of error handling.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'erlang-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'erlang-control:1',
            type: 'select',
            question: 'What is `fact(4)`?',
            code: `fact(0) -> 1;
fact(N) -> N * fact(N - 1).`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '24', mono: true },
              { id: 'c', text: '4', mono: true },
              { id: 'd', text: 'A stack overflow' },
            ],
            correctOption: 'b',
            explanation:
              'Clauses are tried top-down, and 0 is the base case: 4 * 3 * 2 * 1 = 24.',
          },
          {
            id: 'erlang-control:2',
            type: 'assist',
            question: 'What does a guard such as `when is_integer(N), N > 0` do on a function clause?',
            options: [
              { id: 'a', text: 'Converts N to an integer' },
              { id: 'b', text: 'Raises when the condition is false' },
              { id: 'c', text: 'Selects the clause only when the extra conditions hold' },
              { id: 'd', text: 'Creates a new variable' },
            ],
            correctOption: 'c',
            explanation:
              'Guards filter clauses after the pattern matches; if a guard fails, Erlang tries the next clause instead of raising.',
          },
          {
            id: 'erlang-control:3',
            type: 'select',
            question: 'What is the result?',
            code: `lists:foldl(fun(X, Acc) -> X + Acc end, 0, [1, 2, 3])`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '[1, 2, 3]', mono: true },
              { id: 'c', text: '9', mono: true },
              { id: 'd', text: '6', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '`foldl` threads the accumulator left to right: ((0 + 1) + 2) + 3 = 6.',
          },
          {
            id: 'erlang-control:4',
            type: 'assist',
            question: 'What is the idiomatic way to convert an exception from a call into a normal return value?',
            options: [
              { id: 'a', text: '`try Expr of Value -> Value catch error:Reason -> {error, Reason} end`', mono: true },
              { id: 'b', text: 'Wrap it in `if`' },
              { id: 'c', text: 'Use `receive`' },
              { id: 'd', text: 'Match on the function name in a `case`' },
            ],
            correctOption: 'a',
            explanation:
              '`try`/`catch` handles raised classes and turns them into values; a `case` can only match values that were actually returned.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-collections',
    title: 'Erlang Collections',
    description: 'Lists, maps, comprehensions and binary pattern matching.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'erlang-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'erlang-collections:1',
            type: 'select',
            question: 'What is the result?',
            code: `[X * 2 || X <- [1, 2, 3, 4], X rem 2 =:= 0]`,
            options: [
              { id: 'a', text: '[2, 4, 6, 8]', mono: true },
              { id: 'b', text: '[2, 4]', mono: true },
              { id: 'c', text: '[4, 8]', mono: true },
              { id: 'd', text: '[4]', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'The filter keeps the even elements 2 and 4, and the generator multiplies each kept value by 2.',
          },
          {
            id: 'erlang-collections:2',
            type: 'assist',
            question: 'Which Erlang structure gives average O(1) lookup by key?',
            options: [
              { id: 'a', text: 'A map (`#{}`)' },
              { id: 'b', text: 'A list' },
              { id: 'c', text: 'A tuple' },
              { id: 'd', text: 'A record' },
            ],
            correctOption: 'a',
            explanation:
              'Maps are hash-based key-value tables; a list needs a scan and a tuple or record needs an index.',
          },
          {
            id: 'erlang-collections:3',
            type: 'select',
            question: 'What is `Id`?',
            code: `<<"admin:", Id/binary>> = <<"admin:42">>,
Id.`,
            options: [
              { id: 'a', text: '<<"admin:">>', mono: true },
              { id: 'b', text: '<<"42">>', mono: true },
              { id: 'c', text: '"42"', mono: true },
              { id: 'd', text: 'A match error' },
            ],
            correctOption: 'b',
            explanation:
              'The literal prefix consumes the first six bytes and the binary segment binds the remainder, still as a binary.',
          },
          {
            id: 'erlang-collections:4',
            type: 'assist',
            question: 'What can `iolist_to_binary/1` do that `list_to_binary/1` cannot?',
            options: [
              { id: 'a', text: 'Sort the list first' },
              { id: 'b', text: 'Accept a single binary directly' },
              { id: 'c', text: 'Work only on maps' },
              { id: 'd', text: 'Accept nested lists of binaries and bytes' },
            ],
            correctOption: 'b',
            explanation:
              'Both flatten nested iolists in one pass, which is the cheap way to assemble output; only iolist_to_binary/1 also accepts a bare binary, so it fits code where the assembled value may already be one.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-behaviours',
    title: 'Erlang Records & behaviours',
    description: 'Records, behaviours and modules as Erlang\'s building blocks for abstraction.',
    color: '#ff9600',
    lessons: [
      {
        id: 'erlang-behaviours',
        title: 'Records, behaviours & modules',
        challenges: [
          {
            id: 'erlang-behaviours:1',
            type: 'select',
            question: 'What is the result?',
            code: `-record(user, {name, role = member}).
U = #user{name = "Ada"},
U#user.role.`,
            options: [
              { id: 'a', text: '`undefined`' },
              { id: 'b', text: '"Ada"', mono: true },
              { id: 'c', text: 'An error, because `role` was not set' },
              { id: 'd', text: '`member`', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'A record is a tagged tuple with defaults for omitted fields; `U#user.role` reads the second field.',
          },
          {
            id: 'erlang-behaviours:2',
            type: 'assist',
            question: 'What does a behaviour such as `gen_server` provide?',
            options: [
              { id: 'a', text: 'Class inheritance' },
              { id: 'b', text: 'A callback contract your module implements, invoked by OTP' },
              { id: 'c', text: 'A macro that generates a whole application' },
              { id: 'd', text: 'Automatic database persistence' },
            ],
            correctOption: 'b',
            explanation:
              '`-behaviour(gen_server)` checks at compile time that you export callbacks like `init/1` and `handle_call/3`, which OTP calls.',
          },
          {
            id: 'erlang-behaviours:3',
            type: 'select',
            question: 'What is `shape:area({rect, 3, 4})`?',
            code: `-module(shape).
-export([area/1]).
area({circle, R}) -> 3.14159 * R * R;
area({rect, W, H}) -> W * H.`,
            options: [
              { id: 'a', text: '7', mono: true },
              { id: 'b', text: '3.14159 * 12', mono: true },
              { id: 'c', text: '12', mono: true },
              { id: 'd', text: 'A function_clause error' },
            ],
            correctOption: 'c',
            explanation:
              'The tuple tag chooses the clause, and the rectangle clause returns `W * H` = 12.',
          },
          {
            id: 'erlang-behaviours:4',
            type: 'assist',
            question: 'Erlang has no inheritance. How do modules share behavior?',
            options: [
              { id: 'a', text: 'By composing modules: calling their functions or implementing shared behaviours' },
              { id: 'b', text: 'By extending a parent module' },
              { id: 'c', text: 'By copying structs' },
              { id: 'd', text: 'Through multiple inheritance of records' },
            ],
            correctOption: 'a',
            explanation:
              'A module\'s `-export` list is its interface; reuse comes from calling those functions, passing funs around or implementing shared behaviours.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-functional',
    title: 'Erlang Functional',
    description: 'Funs, closures, higher-order functions and immutable data.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'erlang-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'erlang-functional:1',
            type: 'select',
            question: 'What is the result?',
            code: `Add = fun(X, Y) -> X + Y end,
Inc = fun(X) -> Add(X, 1) end,
Inc(4).`,
            options: [
              { id: 'a', text: '5', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: '41', mono: true },
              { id: 'd', text: 'A badarity error' },
            ],
            correctOption: 'a',
            explanation:
              'Funs are values: `Inc` closes over `Add` and calls it with `X` and 1.',
          },
          {
            id: 'erlang-functional:2',
            type: 'assist',
            question: 'What does immutability guarantee when you pass a list to a function?',
            options: [
              { id: 'a', text: 'The list is copied on every call' },
              { id: 'b', text: 'The function may reverse it in place' },
              { id: 'c', text: 'The list becomes a tuple' },
              { id: 'd', text: 'The callee cannot change your list; it can only return a new one' },
            ],
            correctOption: 'd',
            explanation:
              'Values never change in place, so the caller\'s list is safe; a callee that wants a change returns new data.',
          },
          {
            id: 'erlang-functional:3',
            type: 'select',
            question: 'What is the result?',
            code: `lists:map(fun(X) -> X * X end, [1, 2, 3])`,
            options: [
              { id: 'a', text: '[1, 2, 3]', mono: true },
              { id: 'b', text: '[1, 4, 9]', mono: true },
              { id: 'c', text: '14', mono: true },
              { id: 'd', text: '[2, 4, 6]', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`map` applies the fun to each element independently and collects the results in order.',
          },
          {
            id: 'erlang-functional:4',
            type: 'assist',
            question: 'Given `f({ok, X}, #{key := Y}) -> ...`, when does the clause match?',
            options: [
              { id: 'a', text: 'Only when both arguments are lists' },
              { id: 'b', text: 'When `X` equals `Y`' },
              { id: 'c', text: 'When the first argument is an `ok` tuple and the map contains `key`' },
              { id: 'd', text: 'Always, filling in defaults for missing parts' },
            ],
            correctOption: 'c',
            explanation:
              'Patterns are structural, and `:=` in a map pattern requires that key to exist; `X` and `Y` are independent bindings.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-concurrency',
    title: 'Erlang Concurrency',
    description: 'Processes, mailboxes and gen_servers: the actor model that made Erlang famous.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'erlang-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'erlang-concurrency:1',
            type: 'select',
            question: 'What is the result?',
            code: `Pid = spawn(fun() ->
  receive
    {ping, From} -> From ! pong
  end
end),
Pid ! {ping, self()},
receive Msg -> Msg end.`,
            options: [
              { id: 'a', text: '`ping`', mono: true },
              { id: 'b', text: 'The pid' },
              { id: 'c', text: '`pong`', mono: true },
              { id: 'd', text: 'A timeout error' },
            ],
            correctOption: 'c',
            explanation:
              '`!` sends a message, and the spawned process replies to the caller\'s pid, which receives the atom `pong`.',
          },
          {
            id: 'erlang-concurrency:2',
            type: 'assist',
            question: 'Why can Erlang processes not corrupt each other\'s data?',
            options: [
              { id: 'a', text: 'Each process has its own heap and shares nothing; messages are copied' },
              { id: 'b', text: 'They all run on one OS thread' },
              { id: 'c', text: 'Locks protect every variable' },
              { id: 'd', text: 'All data is stored in ETS' },
            ],
            correctOption: 'a',
            explanation:
              'Isolation removes shared-memory data races; processes coordinate by message passing, or explicitly through ETS.',
          },
          {
            id: 'erlang-concurrency:3',
            type: 'select',
            question: 'In a gen_server, what does this return tuple mean?',
            code: `handle_call({add, N}, _From, Count) ->
    {reply, Count + N, Count + N}.`,
            options: [
              { id: 'a', text: 'Reply with the new count but keep the old state' },
              { id: 'b', text: 'Do not reply and stop the server' },
              { id: 'c', text: 'Send N to all clients' },
              { id: 'd', text: 'Reply with the new count and make it the new state' },
            ],
            correctOption: 'd',
            explanation:
              '`{reply, Reply, NewState}` answers the caller and stores the new state; `{noreply, NewState}` would answer later.',
          },
          {
            id: 'erlang-concurrency:4',
            type: 'assist',
            question: 'A slow subscriber in a message-passing pub/sub system will…',
            options: [
              { id: 'a', text: 'Block every other subscriber' },
              { id: 'b', text: 'Accumulate messages in its mailbox without blocking the publisher' },
              { id: 'c', text: 'Crash the publisher' },
              { id: 'd', text: 'Lose messages automatically' },
            ],
            correctOption: 'b',
            explanation:
              'Sending is asynchronous, so mailboxes grow; production brokers add backpressure, bounded queues or drop policies.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-machine-coding',
    title: 'Erlang Machine Coding',
    description: 'Practical Erlang design for rate limits, debounce, retries and inventories.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'erlang-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'erlang-machine-coding:1',
            type: 'assist',
            question: 'A per-key rate limiter shared by many Erlang processes is often built with…',
            options: [
              { id: 'a', text: 'A map inside each process' },
              { id: 'b', text: 'An ETS table and `ets:update_counter`, whose updates are atomic' },
              { id: 'c', text: 'A global lock around a list' },
              { id: 'd', text: 'One process per request' },
            ],
            correctOption: 'b',
            explanation:
              'ETS gives shared counters with atomic increments and no single serializing process; a gen_server also works but can become a bottleneck.',
          },
          {
            id: 'erlang-machine-coding:2',
            type: 'select',
            question: 'What does returning the timeout 300 accomplish?',
            code: `handle_cast({msg, Msg}, _State) ->
    {noreply, Msg, 300};
handle_info(timeout, Msg) ->
    deliver(Msg),
    {noreply, undefined}.`,
            options: [
              { id: 'a', text: 'Blocks the server for 300 ms' },
              { id: 'b', text: 'Replies to the caller after 300 ms' },
              { id: 'c', text: 'Starts a 300 ms timer that each new message resets; `timeout` arrives after silence' },
              { id: 'd', text: 'Kills the server after 300 ms' },
            ],
            correctOption: 'c',
            explanation:
              'The gen_server sends itself the atom `timeout` when no message arrives in time, so a fresh cast with a new timeout is a debounce.',
          },
          {
            id: 'erlang-machine-coding:3',
            type: 'assist',
            question: 'What should a retry with exponential backoff do?',
            options: [
              { id: 'a', text: 'Double the delay after each failure up to a cap, adding jitter' },
              { id: 'b', text: 'Retry immediately in a tight loop' },
              { id: 'c', text: 'Halve the delay after each failure' },
              { id: 'd', text: 'Retry forever without a cap' },
            ],
            correctOption: 'a',
            explanation:
              'Growing delays give a failing service room to recover, the cap bounds latency, and jitter spreads out clients.',
          },
          {
            id: 'erlang-machine-coding:4',
            type: 'select',
            question: 'What is the role of the third argument, `Qty`?',
            code: `update(Item, Qty, Inv) ->
    maps:update_with(Item, fun(C) -> C + Qty end, Qty, Inv).`,
            options: [
              { id: 'a', text: 'It caps the stored count' },
              { id: 'b', text: 'It deletes the item when the count is zero' },
              { id: 'c', text: 'It applies to every key in the map' },
              { id: 'd', text: 'It is the initial value inserted when the item is absent' },
            ],
            correctOption: 'd',
            explanation:
              '`maps:update_with/4` applies the fun to an existing value, or inserts the given initial value for a missing key.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-strings',
    title: 'Erlang Strings & text',
    description:
      'Strings as lists and binaries: character counts, UTF-8 bytes, string operations and formatting.',
    color: '#ffc800',
    lessons: [
      {
        id: 'erlang-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'erlang-strings:1',
            type: 'select',
            question: 'What is the result?',
            code: `S = "😀",
{length(S), byte_size(unicode:characters_to_binary(S))}.`,
            options: [
              { id: 'a', text: '{1, 4}', mono: true },
              { id: 'b', text: '{4, 1}', mono: true },
              { id: 'c', text: '{2, 4}', mono: true },
              { id: 'd', text: '{1, 1}', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'A string literal is a list with one element per code point, while characters_to_binary encodes UTF-8, where the emoji takes four bytes; length/1 counts list elements.',
          },
          {
            id: 'erlang-strings:2',
            type: 'select',
            question: 'What is the result?',
            code: `string:join(string:split("a,b,c", ",", all), "-").`,
            options: [
              { id: 'a', text: '"a,b,c"', mono: true },
              { id: 'b', text: '"a-b-c"', mono: true },
              { id: 'c', text: '["a", "b", "c"]', mono: true },
              { id: 'd', text: '[a, b, c]', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'split with the all option returns the three parts and join glues them with dashes; the result is a flat string, a list of code points.',
          },
          {
            id: 'erlang-strings:3',
            type: 'assist',
            question: 'In `io:format/2`, what do `~s` and `~p` print?',
            options: [
              { id: 'a', text: '~s prints a string or charlist as text; ~p prints any term in Erlang syntax' },
              { id: 'b', text: 'Both print binaries' },
              { id: 'c', text: '~s prints a term; ~p prints a string' },
              { id: 'd', text: '~p only works on maps' },
            ],
            correctOption: 'a',
            explanation:
              '~s expects text, ~p formats any term with quotes where needed, and ~n writes a newline.',
          },
          {
            id: 'erlang-strings:4',
            type: 'assist',
            question: "What is `\"abc\" == <<\"abc\">>` in Erlang?",
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'A badarg error' },
              { id: 'd', text: 'true, because both hold the same bytes' },
            ],
            correctOption: 'b',
            explanation:
              'A string literal is a list of integers and a binary is a different type, so == is false; list_to_binary("abc") produces the matching binary.',
          },
        ],
      },
    ],
  },
  {
    id: 'erlang-stdlib',
    title: 'Erlang Standard library',
    description:
      'The OTP libraries every Erlang program leans on: maps and lists, math, file I/O, calendar and re.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'erlang-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'erlang-collections-framework:1',
            type: 'assist',
            question: 'You need a FIFO queue. Which Erlang structure should you use?',
            options: [
              { id: 'a', text: 'A list, appending with ++' },
              { id: 'b', text: 'The queue module (queue:in/2 and queue:out/1)' },
              { id: 'c', text: 'A tuple' },
              { id: 'd', text: 'A map' },
            ],
            correctOption: 'b',
            explanation:
              'queue keeps front and back lists so both ends are amortized O(1); appending to the end of a list with ++ copies the whole list.',
          },
          {
            id: 'erlang-collections-framework:2',
            type: 'assist',
            question: 'What is the complexity of a key lookup in an Erlang map?',
            options: [
              { id: 'a', text: 'Average O(1); worst case O(log n)', mono: true },
              { id: 'b', text: 'O(log n) always', mono: true },
              { id: 'c', text: 'O(n) always', mono: true },
              { id: 'd', text: 'O(1) worst case', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Maps are hash array mapped tries: a key hashes to a bucket and the trie depth grows logarithmically, so lookup is effectively constant on average; a list or proplist would need a linear scan.',
          },
          {
            id: 'erlang-collections-framework:3',
            type: 'select',
            question: 'What is the result?',
            code: `lists:usort([3, 1, 2, 1]).`,
            options: [
              { id: 'a', text: '[1, 2, 3]', mono: true },
              { id: 'b', text: '[1, 1, 2, 3]', mono: true },
              { id: 'c', text: '[3, 2, 1]', mono: true },
              { id: 'd', text: '[3, 1, 2]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'usort sorts and removes duplicates; lists:sort/1 would keep the repeated 1.',
          },
          {
            id: 'erlang-collections-framework:4',
            type: 'select',
            question: 'What happens?',
            code: `maps:get(missing, #{a => 1}).`,
            options: [
              { id: 'a', text: 'undefined', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'A {badkey, missing} exception' },
              { id: 'd', text: 'false', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'get/2 raises when the key is absent; maps:find/2 returns error or {ok, Value}, and maps:get/3 returns a default instead.',
          },
        ],
      },
      {
        id: 'erlang-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'erlang-stdlib-tour:1',
            type: 'select',
            question: 'What is the result?',
            code: `math:sqrt(16.0).`,
            options: [
              { id: 'a', text: '4', mono: true },
              { id: 'b', text: '4.0', mono: true },
              { id: 'c', text: '8.0', mono: true },
              { id: 'd', text: 'A badarg error' },
            ],
            correctOption: 'b',
            explanation:
              'math functions take and return floats, so the whole-number result still prints as 4.0; trunc/1 converts it back to an integer.',
          },
          {
            id: 'erlang-stdlib-tour:2',
            type: 'assist',
            question: 'Which Erlang call reads an entire file into memory?',
            options: [
              { id: 'a', text: '`file:read_file/1`', mono: true },
              { id: 'b', text: '`file:open/2`', mono: true },
              { id: 'c', text: '`io:format/2`', mono: true },
              { id: 'd', text: '`file:write/2`', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'read_file returns {ok, Binary} or {error, Reason}; the result is a binary, so use binary_to_list/1 when you need a charlist.',
          },
          {
            id: 'erlang-stdlib-tour:3',
            type: 'assist',
            question: 'What does `calendar:day_of_the_week({2026, 1, 1})` return?',
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '4', mono: true },
              { id: 'd', text: '7', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'It returns 1 for Monday through 7 for Sunday, and January 1, 2026 is a Thursday, so the answer is 4.',
          },
          {
            id: 'erlang-stdlib-tour:4',
            type: 'select',
            question: 'What is the result?',
            code: `re:replace("a1b2", "\\\\d", "#", [global, {return, list}]).`,
            options: [
              { id: 'a', text: '"a1b2"', mono: true },
              { id: 'b', text: '"a#b#"', mono: true },
              { id: 'c', text: '<<"a#b#">>', mono: true },
              { id: 'd', text: '"a#b2"', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The pattern matches each digit, global replaces every match, and {return, list} asks for a charlist; the default would be the binary <<"a#b#">>.',
          },
        ],
      },
    ],
  },
];
