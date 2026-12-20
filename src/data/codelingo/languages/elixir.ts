/**
 * CodeLingo: the Elixir course.
 *
 * Eleven units: an overview first, then the roadmap shared by every language
 * track - basics, types, control flow, collections, protocols/paradigms,
 * functional programming, concurrency and machine coding - plus strings and
 * the standard library. Each lesson is a short run of multiple-choice
 * challenges.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const ELIXIR_UNITS: CodeLingoUnit[] = [
  {
    id: 'elixir-overview',
    title: 'Elixir Overview',
    description: 'What the language is, where it runs and how the BEAM thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'elixir-overview',
        title: 'What Elixir is',
        challenges: [
          {
            id: 'elixir-overview:1',
            type: 'assist',
            question: 'Where does Elixir code run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              {
                id: 'b',
                text: 'On the BEAM, the Erlang virtual machine, usually for web backends, APIs and distributed services',
              },
              { id: 'c', text: 'Only on the Java virtual machine' },
              { id: 'd', text: 'Only on microcontrollers' },
            ],
            correctOption: 'b',
            explanation:
              'Elixir compiles to bytecode for the BEAM, the same VM that has run Erlang systems for decades. Phoenix web apps, real-time APIs and distributed services are its common home, and embedded targets such as Nerves exist too.',
          },
          {
            id: 'elixir-overview:2',
            type: 'select',
            question: 'Elixir is dynamically typed but strongly typed. What does that mean?',
            options: [
              { id: 'a', text: 'Variables have a fixed type chosen when they are declared' },
              {
                id: 'b',
                text: 'A value carries its type at runtime, and operations never silently coerce incompatible types',
              },
              { id: 'c', text: 'There are no types at all' },
              { id: 'd', text: 'The compiler rejects any program with a type error before it runs' },
            ],
            correctOption: 'b',
            explanation:
              'Types are checked when an operation runs: `1 + "2"` raises instead of quietly producing a string, unlike weakly typed languages. Optional `@spec` annotations plus Dialyzer add static analysis on top.',
          },
          {
            id: 'elixir-overview:3',
            type: 'select',
            question: 'How does the BEAM run Elixir code?',
            options: [
              { id: 'a', text: 'One OS thread with an event loop' },
              { id: 'b', text: 'One OS process per Elixir process' },
              {
                id: 'c',
                text: 'Lightweight processes, each with its own heap, scheduled preemptively across CPU cores',
              },
              { id: 'd', text: 'A single global lock around every value' },
            ],
            correctOption: 'c',
            explanation:
              'BEAM processes are green threads costing a few kilobytes, not OS processes, and the VM schedules millions of them across cores. Each has a private heap and mailbox, so there is no shared memory to lock.',
          },
          {
            id: 'elixir-overview:4',
            type: 'assist',
            question: 'What makes this code work without an `if`?',
            code: `def greet(%{name: name, role: :admin}), do: "hello admin #{name}"
def greet(%{name: name}), do: "hello #{name}"`,
            options: [
              {
                id: 'a',
                text: 'Pattern matching in function heads, which selects a clause by the shape of the argument',
              },
              { id: 'b', text: 'Class inheritance' },
              { id: 'c', text: 'Exceptions used as control flow' },
              { id: 'd', text: 'Reflection over the map keys' },
            ],
            correctOption: 'a',
            explanation:
              'Elixir tries the clauses top to bottom and runs the first whose pattern matches; `%{role: :admin}` matches only admin maps, so dispatch happens by shape rather than by a conditional.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-basics',
    title: 'Elixir Basics',
    description: 'Values, variables, pattern matching and the shape of Elixir expressions.',
    color: '#58cc02',
    lessons: [
      {
        id: 'elixir-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'elixir-basics:1',
            type: 'select',
            question: 'What does the pin operator `^x` do in this match?',
            code: `x = :ok
{status, ^x} = {:reply, :ok}`,
            options: [
              { id: 'a', text: 'Matches only if the right-hand value equals x\'s current value' },
              { id: 'b', text: 'Rebinds x to the right-hand value' },
              { id: 'c', text: 'Converts x into an atom' },
              { id: 'd', text: 'Raises because x is already bound' },
            ],
            correctOption: 'a',
            explanation:
              '`^` pins x\'s existing value, so the match succeeds only when the tuple\'s second element is `:ok`; without the pin, x would simply be rebound.',
          },
          {
            id: 'elixir-basics:2',
            type: 'assist',
            question: 'Which values are falsy in Elixir?',
            options: [
              { id: 'a', text: '`nil`, `false` and `0`' },
              { id: 'b', text: '`nil`, `false`, `0` and `""`' },
              { id: 'c', text: '`nil` and `false`', mono: true },
              { id: 'd', text: 'Only `nil`' },
            ],
            correctOption: 'c',
            explanation:
              'Only `nil` and `false` are falsy; even `0` and the empty string count as true in conditionals.',
          },
          {
            id: 'elixir-basics:3',
            type: 'select',
            question: 'What is the value of `rest` after this match?',
            code: `"code" <> rest = "codebro"
rest`,
            options: [
              { id: 'a', text: '"code"', mono: true },
              { id: 'b', text: '"bro"', mono: true },
              { id: 'c', text: '"codebro"', mono: true },
              { id: 'd', text: ':error', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`<>` matches a binary prefix: the left side must match the start of the string, and `rest` receives the remaining bytes.',
          },
          {
            id: 'elixir-basics:4',
            type: 'assist',
            question: 'A double-quoted string such as `"hello"` is what type in Elixir?',
            options: [
              { id: 'a', text: 'A linked list of characters' },
              { id: 'b', text: 'An atom' },
              { id: 'c', text: 'A tuple of code points' },
              { id: 'd', text: 'A UTF-8 encoded binary' },
            ],
            correctOption: 'd',
            explanation:
              'Elixir strings are binaries, which are UTF-8 by convention; single quotes produce a charlist, a list of code points.',
          },
        ],
      },
      {
        id: 'elixir-fundamentals-equality',
        title: 'Values & equality',
        challenges: [
          {
            id: 'elixir-fundamentals-equality:1',
            type: 'select',
            question: 'What is the result?',
            code: `{1 == 1.0, 1 === 1.0}`,
            options: [
              { id: 'a', text: '{true, true}', mono: true },
              { id: 'b', text: '{true, false}', mono: true },
              { id: 'c', text: '{false, true}', mono: true },
              { id: 'd', text: '{false, false}', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`==` compares values numerically, so the integer 1 equals the float 1.0; `===` (and `!==`) also requires the same type, so it is false here.',
          },
          {
            id: 'elixir-fundamentals-equality:2',
            type: 'assist',
            question: 'Elixir defines a total order across types. What is `[1 < :a, :a < "a"]`?',
            options: [
              { id: 'a', text: '[true, true]', mono: true },
              { id: 'b', text: '[true, false]', mono: true },
              { id: 'c', text: '[false, true]', mono: true },
              { id: 'd', text: 'It raises: numbers and atoms cannot be compared' },
            ],
            correctOption: 'a',
            explanation:
              'Sorting needs every pair of terms to be comparable, so Elixir orders types: numbers < atoms < ... < strings. Within a type the natural order applies.',
          },
          {
            id: 'elixir-fundamentals-equality:3',
            type: 'select',
            question: 'What is the result?',
            code: `%{a: 1, b: 2} == %{b: 2, a: 1}`,
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'It raises because key order differs' },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Maps compare by their contents, not by insertion order, so both sides are equal. Lists, by contrast, compare element by element in order, so `[1, 2] != [2, 1]`.',
          },
          {
            id: 'elixir-fundamentals-equality:4',
            type: 'assist',
            question: 'What happens here?',
            code: `1 = 1.0`,
            options: [
              { id: 'a', text: 'It returns true' },
              { id: 'b', text: 'It binds nothing and returns 1.0' },
              { id: 'c', text: 'It raises a MatchError' },
              { id: 'd', text: 'It converts 1.0 to 1' },
            ],
            correctOption: 'c',
            explanation:
              '`=` is a match, not a numeric comparison: the terms must be identical, and 1 and 1.0 are different terms. `1 == 1.0` is true, but matching uses strict term equality.',
          },
        ],
      },
      {
        id: 'elixir-fundamentals-errors',
        title: 'Error handling',
        challenges: [
          {
            id: 'elixir-fundamentals-errors:1',
            type: 'assist',
            question: 'When a function can fail in an expected way, which return shape is idiomatic Elixir?',
            options: [
              { id: 'a', text: 'Raise an exception every time' },
              { id: 'b', text: '`{:ok, value}` or `{:error, reason}`', mono: true },
              { id: 'c', text: 'Return `nil`' },
              { id: 'd', text: 'Call `System.halt/1`' },
            ],
            correctOption: 'b',
            explanation:
              'Tagged tuples let the caller pattern match both outcomes and decide what to do, while a raised exception is reserved for truly exceptional failures. Bang variants such as `File.read!` raise instead when you prefer that.',
          },
          {
            id: 'elixir-fundamentals-errors:2',
            type: 'select',
            question: 'What does `Integer.parse("abc")` return?',
            options: [
              { id: 'a', text: '`{0, "abc"}`', mono: true },
              { id: 'b', text: '`:error`', mono: true },
              { id: 'c', text: '`nil`', mono: true },
              { id: 'd', text: 'It raises an ArgumentError' },
            ],
            correctOption: 'b',
            explanation:
              '`Integer.parse/1` returns `{integer, remainder}` when it can read a number and `:error` otherwise; `String.to_integer/1` is the version that raises instead.',
          },
          {
            id: 'elixir-fundamentals-errors:3',
            type: 'select',
            question: 'What is the result?',
            code: `with {:ok, a} <- {:ok, 1},
     {:ok, b} <- {:error, :timeout} do
  {:ok, a + b}
end`,
            options: [
              { id: 'a', text: '`{:ok, 1}`', mono: true },
              { id: 'b', text: '`{:error, :timeout}`', mono: true },
              { id: 'c', text: 'It raises a MatchError', mono: true },
              { id: 'd', text: '`nil`', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`with` tries each clause in order; when a value does not match, it returns that value unchanged. Only if every clause matches does the `do` block run, and an `else` block can handle failures explicitly.',
          },
          {
            id: 'elixir-fundamentals-errors:4',
            type: 'assist',
            question: 'Inside `try`, what does a `rescue` clause handle?',
            options: [
              { id: 'a', text: 'Raised exceptions' },
              { id: 'b', text: 'Any message sent to the process' },
              { id: 'c', text: '`throw` values only' },
              { id: 'd', text: 'Process exits only' },
            ],
            correctOption: 'a',
            explanation:
              '`rescue` catches exceptions from `raise` or runtime errors; `catch` handles `throw` and `exit`, and `after` always runs for cleanup. Many functions also expose the error as a tagged tuple instead.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-types',
    title: 'Elixir Types & Access',
    description: 'Arbitrary-precision integers, binaries and module-private functions.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'elixir-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'elixir-primitive-types:1',
            type: 'assist',
            question: 'What limits an Elixir integer?',
            options: [
              { id: 'a', text: '32 bits' },
              { id: 'b', text: '64 bits' },
              { id: 'c', text: 'Memory only: integers are arbitrary precision' },
              { id: 'd', text: 'A signed 128-bit cap' },
            ],
            correctOption: 'c',
            explanation:
              'Integers grow as needed (Erlang bignums), so there is no overflow - only memory costs.',
          },
          {
            id: 'elixir-primitive-types:2',
            type: 'select',
            question: 'What is an Elixir float?',
            options: [
              { id: 'a', text: 'A 64-bit IEEE double' },
              { id: 'b', text: 'Arbitrary precision' },
              { id: 'c', text: 'A decimal' },
              { id: 'd', text: 'A 32-bit float' },
            ],
            correctOption: 'a',
            explanation:
              'Floats are 64-bit IEEE doubles, so 0.1 + 0.2 is not 0.3. Mixing an integer with a float in arithmetic yields a float.',
          },
          {
            id: 'elixir-primitive-types:3',
            type: 'assist',
            question: 'What is a string in Elixir?',
            options: [
              { id: 'a', text: 'A list of characters' },
              { id: 'b', text: 'A UTF-8 encoded binary' },
              { id: 'c', text: 'An atom' },
              { id: 'd', text: 'A struct' },
            ],
            correctOption: 'b',
            explanation:
              'A string is a binary of UTF-8 bytes, and String functions work on graphemes. Charlists are the list-of-code-points variant.',
          },
          {
            id: 'elixir-primitive-types:4',
            type: 'select',
            question: 'What is an Elixir struct?',
            options: [
              { id: 'a', text: 'A map with a __struct__ key' },
              { id: 'b', text: 'A class instance' },
              { id: 'c', text: 'A tuple' },
              { id: 'd', text: 'A process' },
            ],
            correctOption: 'a',
            explanation:
              'A struct is a map with __struct__ set to the module plus the default fields, which is why pattern matching works on it.',
          },
        ],
      },
      {
        id: 'elixir-access-modifiers',
        title: 'Function visibility',
        challenges: [
          {
            id: 'elixir-access-modifiers:1',
            type: 'select',
            question: 'What does defp do?',
            options: [
              { id: 'a', text: 'Defines a public function' },
              { id: 'b', text: 'Defines a private function' },
              { id: 'c', text: 'Defines a macro' },
              { id: 'd', text: 'Defines a module' },
            ],
            correctOption: 'b',
            explanation:
              'defp keeps the function private to its module; def makes it public.',
          },
          {
            id: 'elixir-access-modifiers:2',
            type: 'assist',
            question: 'Can another module call a defp function?',
            options: [
              { id: 'a', text: 'Yes, with apply' },
              { id: 'b', text: 'No' },
              { id: 'c', text: 'Yes, if imported' },
              { id: 'd', text: 'Only in tests' },
            ],
            correctOption: 'b',
            explanation:
              'Private functions are not exported from the module, so apply/3 and imports cannot reach them.',
          },
          {
            id: 'elixir-access-modifiers:3',
            type: 'assist',
            question: 'What is the default visibility of a function defined with def?',
            options: [
              { id: 'a', text: 'Private' },
              { id: 'b', text: 'Public' },
              { id: 'c', text: 'Protected' },
              { id: 'd', text: 'Internal' },
            ],
            correctOption: 'b',
            explanation:
              'def is public; there is no protected or internal level - just public and private per module.',
          },
          {
            id: 'elixir-access-modifiers:4',
            type: 'select',
            question: 'What does defmacrop define?',
            options: [
              { id: 'a', text: 'A public macro' },
              { id: 'b', text: 'A private macro' },
              { id: 'c', text: 'A module attribute' },
              { id: 'd', text: 'A protocol' },
            ],
            correctOption: 'b',
            explanation:
              'The p suffix means private for macros too (defmacrop), mirroring defp for functions.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-control',
    title: 'Elixir Control Flow',
    description: 'Branches, function clauses, recursion and tagged error handling.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'elixir-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'elixir-control:1',
            type: 'select',
            question: 'What does `Greet.hello()` return?',
            code: `defmodule Greet do
  def hello(name \\\\ "world"), do: "hello " <> name
end

Greet.hello()`,
            options: [
              { id: 'a', text: '"hello "', mono: true },
              { id: 'b', text: '"hello world"', mono: true },
              { id: 'c', text: 'An error: the argument is required' },
              { id: 'd', text: '"hello name"', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The default argument fills in when the call omits it, so `name` is `"world"` here.',
          },
          {
            id: 'elixir-control:2',
            type: 'assist',
            question: 'What adds an extra condition to a pattern in a `case` clause or function head?',
            options: [
              { id: 'a', text: 'A `try` block' },
              { id: 'b', text: 'The pin operator' },
              { id: 'c', text: 'A `rescue` clause' },
              { id: 'd', text: 'A guard clause written with `when`' },
            ],
            correctOption: 'd',
            explanation:
              'Guards such as `when is_integer(n) and n > 0` run after the pattern matches and decide whether the clause applies.',
          },
          {
            id: 'elixir-control:3',
            type: 'select',
            question: 'What is `Math.fact(4)`?',
            code: `defmodule Math do
  def fact(0), do: 1
  def fact(n), do: n * fact(n - 1)
end`,
            options: [
              { id: 'a', text: '24', mono: true },
              { id: 'b', text: '10', mono: true },
              { id: 'c', text: '16', mono: true },
              { id: 'd', text: '4', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Clauses are tried in order and `0` is the base case, so the result is 4 * 3 * 2 * 1 = 24.',
          },
          {
            id: 'elixir-control:4',
            type: 'assist',
            question: 'What tuple shape does Elixir conventionally return from a function that can fail?',
            options: [
              { id: 'a', text: '`nil` on failure' },
              { id: 'b', text: '`false` on failure' },
              { id: 'c', text: '`{:ok, value}` or `{:error, reason}`', mono: true },
              { id: 'd', text: 'The exception struct itself' },
            ],
            correctOption: 'c',
            explanation:
              'Tagged tuples let the caller pattern match both outcomes; the bang variants of such functions raise instead.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-collections',
    title: 'Elixir Collections',
    description: 'Lists, maps, strings and the Enum pipelines that transform them.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'elixir-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'elixir-collections:1',
            type: 'select',
            question: 'What does this pipeline return?',
            code: `[1, 2, 3, 4]
|> Enum.filter(&(&1 > 2))
|> Enum.map(&(&1 * 10))`,
            options: [
              { id: 'a', text: '[10, 20]', mono: true },
              { id: 'b', text: '[3, 4]', mono: true },
              { id: 'c', text: '[30, 40]', mono: true },
              { id: 'd', text: '[10, 20, 30, 40]', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'The filter keeps 3 and 4, and the map multiplies each remaining element by 10.',
          },
          {
            id: 'elixir-collections:2',
            type: 'assist',
            question: 'You need fast lookups by key. Which collection should you reach for?',
            options: [
              { id: 'a', text: 'A map (`%{}`)' },
              { id: 'b', text: 'A keyword list' },
              { id: 'c', text: 'A tuple' },
              { id: 'd', text: 'A charlist' },
            ],
            correctOption: 'a',
            explanation:
              'Maps hash their keys for fast access, while a keyword list is a plain list that has to be scanned in order.',
          },
          {
            id: 'elixir-collections:3',
            type: 'select',
            question: 'What is the result?',
            code: `"alpha,beta,gamma"
|> String.split(",")
|> Enum.map(&String.upcase/1)
|> Enum.join("-")`,
            options: [
              { id: 'a', text: '"alpha,beta,gamma"', mono: true },
              { id: 'b', text: '["ALPHA", "BETA", "GAMMA"]', mono: true },
              { id: 'c', text: '"alpha-beta-gamma"', mono: true },
              { id: 'd', text: '"ALPHA-BETA-GAMMA"', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '`split` produces the three words, `map` upper-cases each, and `join` glues them back with dashes.',
          },
          {
            id: 'elixir-collections:4',
            type: 'assist',
            question: 'What is the difference between `Enum` and `Stream`?',
            options: [
              { id: 'a', text: '`Enum` is lazy and `Stream` is eager' },
              { id: 'b', text: '`Stream` is lazy: its pipeline runs only when the result is consumed' },
              { id: 'c', text: '`Stream` only works on maps' },
              { id: 'd', text: '`Enum` can only return tuples' },
            ],
            correctOption: 'b',
            explanation:
              '`Enum` computes each step immediately; `Stream` builds a lazy pipeline, which is what lets you work with infinite sequences.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-protocols',
    title: 'Elixir Protocols & behaviours',
    description: 'Structs, protocols and behaviours: Elixir\'s take on data abstraction and polymorphism.',
    color: '#ff9600',
    lessons: [
      {
        id: 'elixir-protocols',
        title: 'Structs, protocols & behaviours',
        challenges: [
          {
            id: 'elixir-protocols:1',
            type: 'select',
            question: 'What does this expression return?',
            code: `defmodule User do
  defstruct [:name, role: :member]
end

%User{name: "Ada"} |> Map.get(:role)`,
            options: [
              { id: 'a', text: '`nil`' },
              { id: 'b', text: '`"Ada"`' },
              { id: 'c', text: '`:member`', mono: true },
              { id: 'd', text: 'An error: `role` was not supplied' },
            ],
            correctOption: 'c',
            explanation:
              '`defstruct` gives each field a default, so omitting `role` leaves its default `:member`.',
          },
          {
            id: 'elixir-protocols:2',
            type: 'assist',
            question: 'How do you keep a helper function private to an Elixir module?',
            options: [
              { id: 'a', text: 'Define it with `defp` instead of `def`' },
              { id: 'b', text: 'Put it after `__using__`' },
              { id: 'c', text: 'Name it with a leading underscore' },
              { id: 'd', text: 'Declare it inside a struct' },
            ],
            correctOption: 'a',
            explanation:
              '`defp` makes the function callable only within its module; `def` would export it to callers.',
          },
          {
            id: 'elixir-protocols:3',
            type: 'select',
            question: 'What does implementing `Size` for `BitString` enable?',
            code: `defprotocol Size do
  def size(t)
end

defimpl Size, for: BitString do
  def size(s), do: byte_size(s)
end`,
            options: [
              { id: 'a', text: 'Every struct automatically gets a size' },
              { id: 'b', text: 'Strings become lists' },
              { id: 'c', text: 'The protocol can no longer be extended' },
              { id: 'd', text: '`Size.size/1` works on binaries such as strings' },
            ],
            correctOption: 'd',
            explanation:
              'Protocol dispatch is by the value\'s type; the `BitString` implementation covers binaries, while other types need their own `defimpl`.',
          },
          {
            id: 'elixir-protocols:4',
            type: 'assist',
            question: 'Elixir has no class inheritance. What is the idiomatic way to share behavior between modules?',
            options: [
              { id: 'a', text: 'Copy the parent module\'s source' },
              { id: 'b', text: 'Extract shared functions into a module and call them, or declare a behaviour' },
              { id: 'c', text: 'Use the `extend` keyword' },
              { id: 'd', text: 'Use multiple inheritance of structs' },
            ],
            correctOption: 'b',
            explanation:
              'Elixir prefers composition: modules call each other\'s functions, and behaviours define callbacks that many modules can implement.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-functional',
    title: 'Elixir Functional',
    description: 'Closures, higher-order functions, immutability and pattern matching.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'elixir-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'elixir-functional:1',
            type: 'select',
            question: 'What is the result?',
            code: `add = fn x, y -> x + y end
inc = fn x -> add.(x, 1) end
inc.(4)`,
            options: [
              { id: 'a', text: '5', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: '41', mono: true },
              { id: 'd', text: 'An error: `add` is not callable' },
            ],
            correctOption: 'a',
            explanation:
              'The anonymous function `inc` closes over `add` and calls it with `x` and 1, so `inc.(4)` is 5.',
          },
          {
            id: 'elixir-functional:2',
            type: 'assist',
            question: 'What does immutability mean for a call like `Enum.map(list, fun)`?',
            options: [
              { id: 'a', text: 'It sorts the list first' },
              { id: 'b', text: 'It mutates each element in place' },
              { id: 'c', text: 'It returns the same list object' },
              { id: 'd', text: 'It returns a new list and leaves the input unchanged' },
            ],
            correctOption: 'd',
            explanation:
              'Elixir values never change in place; transformations build new data, often sharing structure with the old.',
          },
          {
            id: 'elixir-functional:3',
            type: 'select',
            question: 'What is the result?',
            code: `Enum.reduce([1, 2, 3], 0, fn n, acc -> acc + n * n end)`,
            options: [
              { id: 'a', text: '6', mono: true },
              { id: 'b', text: '14', mono: true },
              { id: 'c', text: '9', mono: true },
              { id: 'd', text: '36', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The accumulator starts at 0 and each step adds a square: 0 + 1 + 4 + 9 = 14.',
          },
          {
            id: 'elixir-functional:4',
            type: 'assist',
            question: 'What does `value |> Enum.map(f)` expand to?',
            options: [
              { id: 'a', text: '`Enum.map(f, value)`' },
              { id: 'b', text: '`value.Enum.map(f)`' },
              { id: 'c', text: '`Enum.map(value, f)`' },
              { id: 'd', text: '`Enum.map(f).(value)`' },
            ],
            correctOption: 'c',
            explanation:
              'The pipe passes the left side as the first argument of the right side, so the data comes before the function.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-concurrency',
    title: 'Elixir Concurrency',
    description: 'Lightweight processes, message passing and OTP servers that serialize state.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'elixir-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'elixir-concurrency:1',
            type: 'select',
            question: 'What does this expression return?',
            code: `pid = spawn(fn ->
  receive do
    {:ping, from} -> send(from, :pong)
  end
end)
send(pid, {:ping, self()})
receive do reply -> reply end`,
            options: [
              { id: 'a', text: '`:ping`', mono: true },
              { id: 'b', text: '`:pong`', mono: true },
              { id: 'c', text: 'The spawned pid' },
              { id: 'd', text: 'A timeout error' },
            ],
            correctOption: 'b',
            explanation:
              'The spawned process waits for `{:ping, from}` and sends `:pong` back to the caller, which receives it.',
          },
          {
            id: 'elixir-concurrency:2',
            type: 'assist',
            question: 'Why can two BEAM processes not corrupt each other\'s data?',
            options: [
              { id: 'a', text: 'Each process has its own heap and shares nothing; messages are copied' },
              { id: 'b', text: 'They all run on a single OS thread' },
              { id: 'c', text: 'A global lock protects every variable' },
              { id: 'd', text: 'All data lives in ETS' },
            ],
            correctOption: 'a',
            explanation:
              'Process isolation removes shared-memory data races; coordination happens through message passing, or explicitly through shared storage like ETS.',
          },
          {
            id: 'elixir-concurrency:3',
            type: 'select',
            question: 'What does the return tuple tell the GenServer runtime?',
            code: `def handle_call(:inc, _from, n) do
  {:reply, n + 1, n + 1}
end`,
            options: [
              { id: 'a', text: 'Reply with the new count but keep the old state' },
              { id: 'b', text: 'Do not reply and stop the server' },
              { id: 'c', text: 'Broadcast the count to every process' },
              { id: 'd', text: 'Reply with `n + 1` and make it the new state' },
            ],
            correctOption: 'd',
            explanation:
              '`{:reply, reply, new_state}` answers the caller and stores `new_state`; `{:noreply, state}` would answer later or never.',
          },
          {
            id: 'elixir-concurrency:4',
            type: 'assist',
            question: 'A pub/sub broker keeps a map of topic to subscriber pids. What does publishing a message do on the BEAM?',
            options: [
              { id: 'a', text: 'Locks the map and mutates shared memory' },
              { id: 'b', text: 'Calls every subscriber synchronously' },
              { id: 'c', text: 'Sends a message to each subscriber pid, letting each consume it at its own pace' },
              { id: 'd', text: 'Uses ETS to notify subscribers automatically' },
            ],
            correctOption: 'c',
            explanation:
              'Fan-out is just message passing: a slow subscriber only grows its mailbox, so brokers often add backpressure or drop policies.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-machine-coding',
    title: 'Elixir Machine Coding',
    description: 'Design choices for caches, debouncing, retries and log parsing on the BEAM.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'elixir-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'elixir-machine-coding:1',
            type: 'assist',
            question: 'What is a sound BEAM design for an LRU cache?',
            options: [
              { id: 'a', text: 'One process per cached entry' },
              { id: 'b', text: 'A shared map protected by a global mutex' },
              { id: 'c', text: 'A GenServer owning a map from key to value plus a doubly linked recency list, so updates are serialized' },
              { id: 'd', text: 'A keyword list sorted on every read' },
            ],
            correctOption: 'c',
            explanation:
              'The process owns the state, so updates need no locks; the map gives fast lookup and the recency list tracks eviction order.',
          },
          {
            id: 'elixir-machine-coding:2',
            type: 'select',
            question: 'Why cancel the previous timer when a new message arrives?',
            code: `def handle_call({:schedule, msg}, _from, timer) do
  if timer, do: Process.cancel_timer(timer)
  {:reply, :ok, Process.send_after(self(), {:fire, msg}, 300)}
end
def handle_info({:fire, msg}, _ref) do
  deliver(msg)
  {:noreply, nil}
end`,
            options: [
              { id: 'a', text: 'Only the latest message is delivered, after 300 ms of quiet' },
              { id: 'b', text: 'Messages are then delivered in order' },
              { id: 'c', text: 'The timer fires immediately' },
              { id: 'd', text: 'It blocks the caller until the timer ends' },
            ],
            correctOption: 'a',
            explanation:
              'That is debouncing: each message restarts the window, and cancelling the old timer prevents an earlier message from firing early.',
          },
          {
            id: 'elixir-machine-coding:3',
            type: 'assist',
            question: 'What should a retry with exponential backoff do?',
            options: [
              { id: 'a', text: 'Retry immediately and forever' },
              { id: 'b', text: 'Halve the delay after each failure' },
              { id: 'c', text: 'Sleep a fixed hour between attempts' },
              { id: 'd', text: 'Double the delay after each failure up to a cap, with jitter' },
            ],
            correctOption: 'd',
            explanation:
              'Growing delays give a failing service time to recover, the cap bounds latency, and jitter avoids synchronized retry storms.',
          },
          {
            id: 'elixir-machine-coding:4',
            type: 'select',
            question: 'What is the result?',
            code: `line = "2026-05-01 ERROR db timeout"
[date, level | _rest] = String.split(line)
{date, level}`,
            options: [
              { id: 'a', text: '{"2026-05-01", "db"}', mono: true },
              { id: 'b', text: '{"2026-05-01", "ERROR"}', mono: true },
              { id: 'c', text: '{"ERROR", "db"}', mono: true },
              { id: 'd', text: 'A match error: there are four words' },
            ],
            correctOption: 'b',
            explanation:
              '`String.split/1` returns all words, and `[date, level | _rest]` takes the first two while ignoring the rest.',
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-strings',
    title: 'Elixir Strings & text',
    description:
      'UTF-8 binaries: byte size versus grapheme length, string pipelines and interpolation.',
    color: '#ffc800',
    lessons: [
      {
        id: 'elixir-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'elixir-strings:1',
            type: 'assist',
            question:
              'Elixir strings are UTF-8 binaries. What is the difference between `byte_size/1` and `String.length/1`?',
            options: [
              { id: 'a', text: 'byte_size counts bytes; String.length counts graphemes' },
              { id: 'b', text: 'Both count bytes' },
              { id: 'c', text: 'String.length counts words' },
              { id: 'd', text: 'byte_size only works on lists' },
            ],
            correctOption: 'a',
            explanation:
              'For "😀" byte_size is 4 but String.length is 1; the Kernel length/1 function is for lists, not binaries.',
          },
          {
            id: 'elixir-strings:2',
            type: 'select',
            question: 'What is the result?',
            code: `"  alpha beta  "
|> String.trim()
|> String.split()
|> Enum.join("_")`,
            options: [
              { id: 'a', text: '"alphabeta"', mono: true },
              { id: 'b', text: '"alpha_beta"', mono: true },
              { id: 'c', text: '"  alpha beta  "', mono: true },
              { id: 'd', text: '["alpha", "beta"]', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'trim removes the outer spaces, split/1 breaks on whitespace runs, and join glues the two words with an underscore.',
          },
          {
            id: 'elixir-strings:3',
            type: 'select',
            question: 'What does this print?',
            code: `name = "Ada"
price = 3
IO.puts("#{name} costs $#{price * 2}")`,
            options: [
              { id: 'a', text: 'Ada costs $3' },
              { id: 'b', text: 'Ada costs $6' },
              { id: 'c', text: 'Ada costs #{price * 2}' },
              { id: 'd', text: 'A syntax error: $ cannot precede interpolation' },
            ],
            correctOption: 'b',
            explanation:
              '`#{}` interpolates any expression and `$` is an ordinary character in Elixir, so the line prints Ada costs $6.',
          },
          {
            id: 'elixir-strings:4',
            type: 'assist',
            question: "In Elixir, how does the binary `\"abc\"` compare to the charlist `'abc'`?",
            options: [
              { id: 'a', text: 'They are equal' },
              { id: 'b', text: 'They are not equal: a binary and a list are different types' },
              { id: 'c', text: 'Comparing them raises an ArgumentError' },
              { id: 'd', text: 'They compare equal because both contain the same bytes' },
            ],
            correctOption: 'b',
            explanation:
              "The charlist 'abc' is [97, 98, 99], so == against the binary <<97, 98, 99>> is false; to_string/1 converts the charlist to a binary.",
          },
        ],
      },
    ],
  },
  {
    id: 'elixir-stdlib',
    title: 'Elixir Standard library',
    description:
      'Enum and Map data structures, plus Kernel numerics, File I/O, Date and Regex.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'elixir-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'elixir-collections-framework:1',
            type: 'assist',
            question:
              'For a fixed-size group of values accessed by position, which Elixir type fits best?',
            options: [
              { id: 'a', text: 'A list' },
              { id: 'b', text: 'A tuple' },
              { id: 'c', text: 'A keyword list' },
              { id: 'd', text: 'A MapSet' },
            ],
            correctOption: 'b',
            explanation:
              'Tuples offer O(1) element access by index and are the usual shape for multiple return values; lists are linked sequences optimized for prepending and traversal.',
          },
          {
            id: 'elixir-collections-framework:2',
            type: 'assist',
            question: 'On an Elixir list, which operation is O(1)?',
            options: [
              { id: 'a', text: '`length/1`', mono: true },
              { id: 'b', text: '`List.last/1`', mono: true },
              { id: 'c', text: '`[x | list]`', mono: true },
              { id: 'd', text: '`list ++ [x]`', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'A list is a linked list: prepending is constant time, while length, last and appending with ++ all walk the list.',
          },
          {
            id: 'elixir-collections-framework:3',
            type: 'select',
            question: 'What is the result?',
            code: `counts = Enum.frequencies(~w(a b a c a))
Map.get(counts, "a")`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '5', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '~w builds a list of words and frequencies tallies them, so "a" occurs three times; Map.get returns nil for a missing key.',
          },
          {
            id: 'elixir-collections-framework:4',
            type: 'select',
            question: 'What is the result?',
            code: `opts = [retry: 1, retry: 5]
Keyword.get(opts, :retry)`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '5', mono: true },
              { id: 'c', text: '[1, 5]', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'A keyword list is an ordered list of pairs that may repeat keys, and Keyword.get returns the first match; Keyword.put would drop the duplicates and prepend the new value.',
          },
        ],
      },
      {
        id: 'elixir-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'elixir-stdlib-tour:1',
            type: 'select',
            question: 'What is the result?',
            code: `{div(-7, 2), rem(-7, 2)}`,
            options: [
              { id: 'a', text: '{-4, 1}', mono: true },
              { id: 'b', text: '{-3, -1}', mono: true },
              { id: 'c', text: '{-3, 1}', mono: true },
              { id: 'd', text: '{-4, -1}', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'div truncates toward zero and rem keeps the dividend sign; Integer.floor_div/2 and Integer.mod/2 give -4 and 1 instead.',
          },
          {
            id: 'elixir-stdlib-tour:2',
            type: 'assist',
            question:
              'Which Elixir function reads a whole file and returns its contents, raising on failure?',
            options: [
              { id: 'a', text: '`File.read/1`', mono: true },
              { id: 'b', text: '`File.read!/1`', mono: true },
              { id: 'c', text: '`IO.read/2`', mono: true },
              { id: 'd', text: '`File.open!/1`', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'File.read/1 returns {:ok, contents} or {:error, reason}, while the bang version returns the contents or raises; IO.gets reads one line from a device.',
          },
          {
            id: 'elixir-stdlib-tour:3',
            type: 'assist',
            question: 'What does `Date.diff(~D[2026-01-31], ~D[2026-01-01])` return?',
            options: [
              { id: 'a', text: '29', mono: true },
              { id: 'b', text: '30', mono: true },
              { id: 'c', text: '31', mono: true },
              { id: 'd', text: 'A MatchError' },
            ],
            correctOption: 'b',
            explanation:
              '~D is the Date sigil and diff counts days, so January 31 minus January 1 is 30 (31 - 1); DateTime adds time-zone handling.',
          },
          {
            id: 'elixir-stdlib-tour:4',
            type: 'select',
            question: 'What is the result?',
            code: `String.replace("a1b2", ~r/\\d/, "#")`,
            options: [
              { id: 'a', text: '"a1b2"', mono: true },
              { id: 'b', text: '"a#b#"', mono: true },
              { id: 'c', text: '"a#b2"', mono: true },
              { id: 'd', text: '"a##"', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The ~r sigil builds a regex, \\d matches one digit, and String.replace replaces every match by default.',
          },
        ],
      },
    ],
  },
];
