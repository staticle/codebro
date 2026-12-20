/**
 * Curated lesson guides for the Elixir CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const ELIXIR_GUIDES: Record<string, CodeLingoGuide> = {
  'elixir-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where Elixir runs, how it treats types, and the two ideas - the BEAM's processes and pattern matching - that every later lesson builds on.`,
    },
    {
      title: 'One language, one VM',
      body: `Elixir compiles to bytecode for the BEAM, the Erlang virtual machine. On top of it people build web backends with Phoenix, APIs, distributed services and even embedded firmware. The language and the VM are separate: Elixir is a modern syntax over decades of Erlang runtime.`,
      code: `# a module compiles to BEAM bytecode
defmodule Hello do
  def hi, do: "hello"
end`,
    },
    {
      title: 'Types live on values',
      body: `Elixir is dynamically typed: a variable is only a name and the value it holds carries the type. It is also strongly typed, meaning an operation never silently coerces incompatible values - adding a string to a number raises instead of guessing. Optional \`@spec\` annotations and Dialyzer can check types statically if you want that.`,
      code: `x = 1
x = "one"     # fine: x is just a name
1 + "2"       # raises ArithmeticError`,
    },
    {
      title: 'Processes, not threads',
      body: `The BEAM runs your code in lightweight processes - green threads of a few kilobytes, each with a private heap and a mailbox. The VM schedules them preemptively across CPU cores, so millions can exist at once and one cannot corrupt another's memory. This is the base of Elixir's fault tolerance: a crashing process takes nothing else down.`,
      code: `pid = spawn(fn -> :ok end)
is_pid(pid)  # true`,
    },
    {
      title: 'Data is immutable',
      body: `A value never changes in place; "updating" a map returns a new map, often sharing most of its structure with the old one. Because nothing is shared between processes, message passing copies data instead of locking it. Immutability is what makes the concurrency model safe by construction.`,
      code: `m = %{a: 1}
Map.put(m, :b, 2)  # %{a: 1, b: 2}
m                  # %{a: 1} unchanged`,
    },
    {
      title: 'Pattern matching drives everything',
      body: `The equals sign is a match: \`{:ok, n} = {:ok, 42}\` binds \`n\` rather than comparing. Function heads, \`case\`, \`with\` and destructuring all use the same mechanism, so dispatch by shape replaces most conditionals. That is the single most distinctive habit of Elixir code.`,
      code: `{:ok, n} = {:ok, 42}  # n = 42
case File.read("in.txt") do
  {:ok, body} -> body
  {:error, why} -> why
end`,
    },
  ],
  'elixir-basics': [
    {
      title: 'In this lesson',
      body: `These cards cover the shape of Elixir expressions: what \`=\` really does, how patterns pin values, how strings match, and which values count as false. They matter because every later construct - function clauses, \`case\`, \`with\` - reuses this same matching machinery.`,
    },
    {
      title: '= matches a pattern',
      body: `In Elixir \`=\` does not assign: it matches the value on the right against the pattern on the left, binding any plain variables in it. \`{:ok, n} = {:ok, 42}\` binds \`n\` to 42, and a mismatch raises a MatchError. This is why \`x = 1\` also works - the left side is just a one-variable pattern.`,
      code: `{:ok, n} = {:ok, 42}   # n = 42
{a, b} = {1, 2}       # a = 1, b = 2
# {a, b} = {1, 2, 3}  # MatchError`,
    },
    {
      title: 'The pin operator matches an existing value',
      body: `A bare variable on the left is rebound, but \`^x\` pins the value \`x\` already holds and only matches if the right side equals it. It turns a variable into a constant for that match. Use it whenever you want to check a value instead of capture a new one.`,
      code: `x = :ok
{status, ^x} = {:reply, :ok}   # ok
# {status, ^x} = {:reply, :no} # MatchError`,
    },
    {
      title: '<> matches a string prefix',
      body: `The binary concatenation operator also works in a pattern: the literal part must match the start of the string, and the variable receives the rest. It works because a binary is a sequence of bytes and the pattern fixes the first ones. A non-matching prefix simply fails the match.`,
      code: `"code" <> rest = "codebro"
IO.puts(rest)  # "bro"`,
    },
    {
      title: 'Only nil and false are falsy',
      body: `Every other value is truthy in a conditional - including \`0\` and \`""\`. Coming from languages where zero or an empty string is falsy, that is the surprising part. So test emptiness explicitly, for example with \`String.length(s) == 0\`, rather than relying on truthiness.`,
      code: `if 0, do: "0 is truthy"       # runs
if "", do: "empty is truthy"  # runs
if nil, do: "never"           # skipped`,
    },
    {
      title: 'A string is a UTF-8 binary',
      body: `Double quotes build a binary of UTF-8 bytes; single quotes build a charlist, a list of code points. They are different types, so \`"abc" == 'abc'\` is false even though they look alike. Convert with \`to_string/1\` when you need to compare them.`,
      code: `is_binary("hi")  # true
is_list('hi')    # true
"hi" == 'hi'     # false`,
    },
  ],
  'elixir-fundamentals-equality': [
    {
      title: 'In this lesson',
      body: `Elixir has two different ideas that both look like equality: numeric comparison and exact term matching. These cards separate them, and cover how collections compare and how terms of different types order.`,
    },
    {
      title: '== compares values, === also types',
      body: `\`==\` compares numerically, so \`1 == 1.0\` is true; \`===\` requires the same type as well, so it is false. Use \`===\` when the distinction between 1 and 1.0 matters. \`!=\` and \`!==\` are their negations.`,
      code: `{1 == 1.0, 1 === 1.0}  # {true, false}`,
    },
    {
      title: '= is a match, not a comparison',
      body: `\`=\` matches the right side against the left pattern and raises a MatchError when the terms differ. It does not convert: \`1 = 1.0\` fails even though \`1 == 1.0\` succeeds. Pattern matching always uses exact terms.`,
      code: `1 = 1    # ok
# 1 = 1.0  # MatchError`,
    },
    {
      title: 'Collections compare structurally',
      body: `Maps compare by their contents, not insertion order, so two maps with the same pairs are equal. Lists and tuples compare element by element in order, so \`[1, 2] != [2, 1]\`. Structs are maps with an extra field, so they follow the map rule.`,
      code: `%{a: 1, b: 2} == %{b: 2, a: 1}  # true
[1, 2] == [2, 1]                # false`,
    },
    {
      title: 'Every term has a place in a total order',
      body: `Sorting needs every pair of terms to be comparable, so Elixir orders types: numbers < atoms < ... < strings, with the natural order inside each type. That is why \`Enum.sort\` accepts a mixed list. It also explains why \`min/2\` never fails.`,
      code: `1 < :a         # true
:a < "a"       # true
Enum.sort([3, "a", :b])  # [3, :b, "a"]`,
    },
  ],
  'elixir-fundamentals-errors': [
    {
      title: 'In this lesson',
      body: `Elixir distinguishes expected failure from exceptional failure, and each has its own idiom. These cards cover tagged tuples, bang functions, raise/rescue and the with chain.`,
    },
    {
      title: 'Tagged tuples for expected failure',
      body: `When failure is part of normal operation - a missing file, invalid input - return \`{:ok, value}\` or \`{:error, reason}\`. The caller pattern matches both branches and decides what to do. The tag makes the outcome explicit in the value itself.`,
      code: `case File.read("in.txt") do
  {:ok, body} -> body
  {:error, reason} -> "failed: " <> reason
end`,
    },
    {
      title: 'Bang functions raise instead',
      body: `The same function with a trailing \`!\` returns the value directly and raises on failure: \`File.read!\` versus \`File.read\`. Use it when a failure means a bug or should crash the process. The convention is consistent across the standard library.`,
      code: `File.read!("in.txt")  # contents or raise`,
    },
    {
      title: 'raise and rescue handle exceptions',
      body: `\`raise ArgumentError, "bad"\` throws an exception struct, and \`try ... rescue e -> ... end\` catches it. \`catch\` handles \`throw\` and \`exit\`, and \`after\` always runs for cleanup. Prefer tagged tuples unless the failure is truly exceptional.`,
      code: `try do
  raise ArgumentError, "bad"
rescue
  e in ArgumentError -> e.message  # "bad"
end`,
    },
    {
      title: 'with chains the happy path',
      body: `\`with\` runs clauses in order, each matching the previous result; the first value that does not match is returned unchanged. That turns a sequence of \`{:ok, _}\` checks into one flat expression. An optional \`else\` block handles the failures.`,
      code: `with {:ok, a} <- fetch_a(),
     {:ok, b} <- fetch_b(a) do
  {:ok, a + b}
end`,
    },
  ],
  'elixir-primitive-types': [
    {
      title: 'In this lesson',
      body: `These cards survey the values you meet first - numbers, strings and structs - and the limits hiding inside them. Knowing where a type is exact and where it only looks exact prevents most numeric and text bugs.`,
    },
    {
      title: 'Integers grow without limit',
      body: `Elixir integers are arbitrary precision (Erlang bignums), so arithmetic never overflows - only memory bounds them. A 64-bit CPU may compute small values quickly, but the language gives exact results at any size. That makes them safe for counters, ids and cryptography-sized numbers alike.`,
      code: `2 ** 100  # exact, 31 digits`,
    },
    {
      title: 'Floats are 64-bit doubles',
      body: `A float is an IEEE-754 double, so some decimals are inexact: \`0.1 + 0.2\` is not \`0.3\`. Mixing an integer with a float in arithmetic produces a float. Compare floats with a tolerance, or keep money in integer cents.`,
      code: `0.1 + 0.2  # 0.30000000000000004
1 + 2.0    # 3.0`,
    },
    {
      title: 'A string is a UTF-8 binary',
      body: `Strings are binaries: raw bytes that are UTF-8 by convention. String functions count graphemes (visible characters), while the byte count can be larger. \`byte_size/1\` measures bytes, \`String.length/1\` measures graphemes.`,
      code: `byte_size("hé")      # 3 bytes
String.length("hé")  # 2 graphemes`,
    },
    {
      title: 'A struct is a tagged map',
      body: `A struct is just a map with a \`__struct__\` key naming its module, plus default fields declared by \`defstruct\`. That is why map syntax and pattern matching work on it unchanged. A struct is not a class instance: there are no methods attached to it.`,
      code: `defmodule User do
  defstruct name: nil, role: :member
end
%User{name: "Ada"}  # role defaults to :member`,
    },
  ],
  'elixir-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Elixir modules control visibility with just two keywords, and macros follow the same rule. These cards cover what each one exports and why the private form matters.`,
    },
    {
      title: 'def exports a function',
      body: `A function defined with \`def\` is public: other modules can call it by name through the module. That is the only way code outside your module reaches it. Keep the exported surface small so callers depend on little.`,
      code: `defmodule Greet do
  def hello, do: "hi"
end
Greet.hello()  # "hi"`,
    },
    {
      title: 'defp keeps a function private',
      body: `\`defp\` makes the function callable only inside its own module. Because it is not exported, \`apply/3\` and \`import\` cannot reach it either. Use it for helpers that should never be part of the public contract.`,
      code: `defmodule Counter do
  def next, do: bump(0)
  defp bump(n), do: n + 1
end
# Counter.bump(0)  # undefined function`,
    },
    {
      title: 'There are only two levels',
      body: `Unlike Java or C++, Elixir has no protected or internal visibility: a function is either exported from its module or private to it. Anything shared between modules is public by definition. That keeps the mental model small - privacy is a per-module boundary.`,
      code: `# per module: exported or private
def  public_fn, do: :ok
defp private_fn, do: :ok`,
    },
    {
      title: 'defmacrop is a private macro',
      body: `Macros have the same visibility split: \`defmacro\` is public and \`defmacrop\` is private, with the \`p\` meaning exactly what it does for \`defp\`. A private macro can only be expanded inside its own module. Most code should prefer functions; macros are for syntax-level work.`,
      code: `defmodule M do
  defmacro public_m, do: :ok
  defmacrop private_m, do: :ok
end`,
    },
  ],
  'elixir-control': [
    {
      title: 'In this lesson',
      body: `Conditionals in Elixir are mostly written as function clauses, and errors as tagged return values. These cards show how clauses, guards, defaults, recursion and tuples work together.`,
    },
    {
      title: 'A function can have many clauses',
      body: `Clauses with the same name and arity are tried top to bottom, and the first whose pattern matches runs. This is how Elixir writes conditionals at the function level. Order matters: put specific patterns before general ones.`,
      code: `def greet(:en), do: "hello"
def greet(:es), do: "hola"`,
    },
    {
      title: 'Guards narrow a clause',
      body: `A \`when\` guard adds conditions after the pattern matches, such as \`when is_integer(n) and n > 0\`. If the guard fails, Elixir tries the next clause instead of raising. Guards allow only a limited set of side-effect-free expressions.`,
      code: `def abs(n) when n < 0, do: -n
def abs(n), do: n`,
    },
    {
      title: 'Default arguments fill in when omitted',
      body: `\`def hello(name \\\\ "world")\` lets the caller skip the argument; the default is used only then. Defaults are evaluated at call time, and a clause with defaults generates several arities at once.`,
      code: `defmodule Greet do
  def hello(name \\\\ "world"), do: "hello " <> name
end
Greet.hello()  # "hello world"`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive function calls itself with a smaller input until a base clause stops it. Without one, the call never ends. Elixir has no loop keyword - recursion over lists and ranges, often through \`Enum\`, is the substitute.`,
      code: `def fact(0), do: 1
def fact(n), do: n * fact(n - 1)`,
    },
    {
      title: 'Tagged tuples report success or failure',
      body: `The convention for a function that can fail is \`{:ok, value}\` or \`{:error, reason}\`, so callers can pattern match both outcomes. Bang variants such as \`File.read!\` raise instead. Choose the tagged version when failure is expected, the bang version when it is exceptional.`,
      code: `case File.read("in.txt") do
  {:ok, body} -> body
  {:error, reason} -> "failed: #{reason}"
end`,
    },
  ],
  'elixir-collections': [
    {
      title: 'In this lesson',
      body: `Elixir transforms data by piping it through functions rather than mutating it. These cards cover the core collections, the pipe that connects them, and the eager versus lazy split in Enum and Stream.`,
    },
    {
      title: 'A map looks up by key',
      body: `A map (\`%{}\`) is a hash structure, so fetching a key is fast whatever the size. A keyword list is just a list of pairs that must be scanned in order. Reach for a map for lookups, and for a keyword list when you want ordered, possibly repeated options.`,
      code: `user = %{name: "Ada", role: :member}
user[:role]  # :member`,
    },
    {
      title: '|> feeds the first argument',
      body: `The pipe passes the value on its left as the first argument of the call on its right, so \`x |> f(a)\` means \`f(x, a)\`. It turns nested calls into a readable top-to-bottom flow. It is pure syntax: no data is changed by piping.`,
      code: `[1, 2, 3]
|> Enum.filter(&(&1 > 1))
|> Enum.map(&(&1 * 10))  # [20, 30]`,
    },
    {
      title: 'Enum computes each step now',
      body: `\`Enum\` is eager: filter, map and join run immediately and return a value. That is fine for ordinary collections. Each step builds its intermediate result before the next one starts.`,
      code: `Enum.map([1, 2], &(&1 * 2))  # [2, 4]`,
    },
    {
      title: 'Stream is lazy',
      body: `\`Stream\` builds a pipeline without running it; the work happens only when something consumes the result. That is what makes infinite sequences usable. Mixing the two is normal: build with Stream, finish with one Enum call.`,
      code: `1..1000
|> Stream.map(&(&1 * 2))
|> Enum.take(3)  # [2, 4, 6] - only three steps run`,
    },
  ],
  'elixir-protocols': [
    {
      title: 'In this lesson',
      body: `Structs, protocols and behaviours are Elixir's tools for organizing data and sharing behavior across modules. These cards separate what each one is for.`,
    },
    {
      title: 'defstruct fields have defaults',
      body: `A struct declares its fields with defaults, and building it with \`%User{name: "Ada"}\` fills the rest in. Missing fields keep their defaults instead of becoming nil. Accessing a field that was never declared raises a KeyError.`,
      code: `defmodule User do
  defstruct [:name, role: :member]
end
%User{name: "Ada"}  # role: :member`,
    },
    {
      title: 'defp keeps a helper private',
      body: `Use \`defp\` for functions only your module needs; \`def\` would export them to every caller. A private helper is invisible even to code that imports the module. That makes refactoring it safe.`,
      code: `defmodule Counter do
  def next, do: bump(0)
  defp bump(n), do: n + 1
end`,
    },
    {
      title: 'A protocol dispatches on type',
      body: `\`defprotocol\` names a set of functions and \`defimpl\` supplies one implementation per type. Calling \`Size.size/1\` picks the implementation for the value's type, so binaries work only once \`BitString\` has one. This is open polymorphism: you can add an implementation for your own struct without touching the protocol.`,
      code: `defprotocol Size, do: def(size(t))
defimpl Size, for: BitString do
  def size(s), do: byte_size(s)
end
Size.size("hi")  # 2`,
    },
    {
      title: 'Behaviours are shared contracts',
      body: `A behaviour declares callbacks that implementing modules must define, which is how Elixir shares behavior without inheritance. The compiler warns when a module claims a behaviour but misses a callback. Modules also reuse code simply by calling each other's functions.`,
      code: `defmodule Shape do
  @callback area(map) :: float
end
@behaviour Shape                       # in Circle
def area(%{r: r}), do: 3.14 * r * r`,
    },
  ],
  'elixir-functional': [
    {
      title: 'In this lesson',
      body: `Functional programming in Elixir means functions as values and data that never changes. These cards cover closures, immutability, folding, and the pipe that ties them together.`,
    },
    {
      title: 'Anonymous functions are values',
      body: `\`fn x -> x * 2 end\` creates a function you can store in a variable, pass to another function or return. You call it with a dot: \`double.(3)\`. The dot distinguishes calling a stored function from calling a named one.`,
      code: `double = fn x -> x * 2 end
double.(3)  # 6`,
    },
    {
      title: 'Closures remember outer variables',
      body: `A function keeps access to the variables visible where it was defined, even after that code has finished. This is called a closure. It lets you build small factories that carry state without a class.`,
      code: `add = fn x, y -> x + y end
inc = fn x -> add.(x, 1) end
inc.(4)  # 5`,
    },
    {
      title: 'Data is immutable',
      body: `Values never change in place. \`Enum.map\` returns a new list and leaves the input untouched, often sharing structure with it to save memory. That sharing is safe precisely because nothing can mutate the shared parts.`,
      code: `xs = [1, 2]
Enum.map(xs, &(&1 * 10))  # [10, 20]
xs                       # [1, 2]`,
    },
    {
      title: 'reduce folds to one value',
      body: `\`Enum.reduce\` threads an accumulator through the collection, starting from the value you give, and returns its final state. The function receives each element and the accumulator. Sums, counts and grouped maps are all folds.`,
      code: `Enum.reduce([1, 2, 3], 0, fn n, acc -> acc + n * n end)  # 14`,
    },
    {
      title: '|> passes the left side first',
      body: `\`value |> Enum.map(f)\` expands to \`Enum.map(value, f)\`: the piped value becomes the first argument, which is why the data is written before the function. Read a pipeline top to bottom as a sequence of transformations. It is the idiom that makes Elixir data code readable.`,
      code: `1..3 |> Enum.sum()  # same as Enum.sum(1..3)`,
    },
  ],
  'elixir-concurrency': [
    {
      title: 'In this lesson',
      body: `Concurrency is the reason Elixir exists. These cards cover what a process is, how processes communicate, and how OTP packages the pattern into servers and pub/sub.`,
    },
    {
      title: 'A process is a lightweight isolated unit',
      body: `An Elixir "process" is a BEAM process, not an OS thread: it is tiny, has its own heap and mailbox, and millions can run at once. The VM schedules them preemptively, so no process can hog a core forever. Isolation is the default: one process cannot read another's memory.`,
      code: `pid = spawn(fn -> :ok end)
is_pid(pid)  # true`,
    },
    {
      title: 'Processes talk by messages',
      body: `\`send(pid, msg)\` (or \`pid ! msg\`) puts a message in another process's mailbox, and \`receive\` takes one out, blocking until a matching message arrives. Messages are matched by pattern, not read in order, and unmatched ones stay queued. That is the whole coordination primitive.`,
      code: `parent = self()
spawn(fn -> send(parent, {:done, 2}) end)
receive do {:done, n} -> n end  # 2`,
    },
    {
      title: 'Messages are copied, so no locks',
      body: `Each process owns its data; sending copies it instead of sharing memory. With nothing shared, there are no data races to lock against. The cost is copying large terms, which is why persistent data structures and structure sharing matter.`,
      code: `send(pid, :msg)  # never blocks on the reader`,
    },
    {
      title: 'GenServer keeps state in a process',
      body: `A \`GenServer\` owns its state and answers messages one at a time. \`handle_call\` returns \`{:reply, reply, new_state}\` to answer and store, or \`{:noreply, new_state}\` to answer later. Because one process handles messages sequentially, the state needs no locks.`,
      code: `def handle_call(:inc, _from, n) do
  {:reply, n + 1, n + 1}
end`,
    },
    {
      title: 'Publishing is message fan-out',
      body: `A broker holding topic to subscriber pids publishes by sending each subscriber a message. Delivery is asynchronous, so a slow subscriber only grows its own mailbox - which is why real brokers add backpressure or drop policies. Subscribers can die without stopping the broker.`,
      code: `for pid <- subscribers, do: send(pid, {:topic, msg})`,
    },
  ],
  'elixir-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a process, a map, a timer, a counter. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'One process owns the state',
      body: `Let a single GenServer own the state: updates arrive one message at a time, so no locks are needed. This is the standard BEAM answer to shared mutable state. The process is also the failure boundary - if it crashes, a supervisor can restart it.`,
      code: `def handle_call({:put, k, v}, _from, items) do
  {:reply, :ok, Map.put(items, k, v)}
end`,
    },
    {
      title: 'An LRU cache is a map plus a recency list',
      body: `The map gives O(1) lookup by key, and a list (or queue) tracks recency so the least recently used entry is easy to evict. On every access, move the key to the front. The GenServer wrapper from the previous card serializes those updates.`,
      code: `order = [k | List.delete(order, k)]
items = Map.put(items, k, v)
# evict when length(order) > capacity`,
    },
    {
      title: 'Debounce restarts the timer',
      body: `On each new message, cancel the pending timer and start a new one. The action then runs once, after a quiet period, instead of once per message. This suits search boxes; throttle, which allows one call per interval, suits scroll handlers.`,
      code: `if timer, do: Process.cancel_timer(timer)
timer = Process.send_after(self(), :fire, 300)`,
    },
    {
      title: 'Backoff doubles with a cap',
      body: `A retry waits longer after each failure - usually doubling the delay - so a struggling service gets time to recover. A cap bounds the wait, and jitter spreads clients out so they do not retry in sync. Without jitter, every client retries at the same moment.`,
      code: `delay = min(cap, base * 2 ** attempt) + jitter`,
    },
    {
      title: 'Match the head and ignore the rest',
      body: `\`[first, second | _rest]\` matches a list with at least two elements, binding the first two and discarding the tail. It is the usual way to read a few fields from split text. The pattern fails cleanly when there are too few elements.`,
      code: `[date, level | _] = String.split("2026-05-01 ERROR db timeout")
{date, level}  # {"2026-05-01", "ERROR"}`,
    },
  ],
  'elixir-strings': [
    {
      title: 'In this lesson',
      body: `Elixir strings are UTF-8 binaries, which explains both their flexibility and their counting surprises. These cards cover measuring, transforming and composing text.`,
    },
    {
      title: 'byte_size counts bytes, String.length counts graphemes',
      body: `"😀" is 4 UTF-8 bytes but one visible character (grapheme). Plain \`length/1\` is for lists, not binaries. Use \`byte_size/1\` for storage or protocol limits and \`String.length/1\` for what a reader sees.`,
      code: `byte_size("😀")     # 4
String.length("😀") # 1
length('abc')       # 3 - a charlist is a list`,
    },
    {
      title: 'String functions return new strings',
      body: `\`trim\`, \`split\` and \`join\` each build a new value, so chaining them in a pipeline is the normal way to clean text. Nothing is edited in place. Read the pipeline as successive transformations of the text.`,
      code: `"  alpha beta  "
|> String.trim()
|> String.split()
|> Enum.join("_")  # "alpha_beta"`,
    },
    {
      title: 'Interpolate with #{}',
      body: `Inside double quotes, \`#{expression}\` inserts any expression's result. Single quotes do not interpolate, because a charlist is not a binary. The expression can be arithmetic, a call or a variable.`,
      code: `name = "Ada"
IO.puts("#{name} costs $#{2 * 3}")  # Ada costs $6`,
    },
    {
      title: 'A binary and a charlist differ',
      body: `"abc" is a UTF-8 binary while 'abc' is the list [97, 98, 99], so they are not equal. \`to_string/1\` converts a charlist to a binary. Mixing the two is a common source of confusing comparisons.`,
      code: `"abc" == 'abc'            # false
to_string('abc') == "abc"  # true`,
    },
  ],
  'elixir-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards cover the built-ins' real performance and the lookup rules that decide whether an operation hits.`,
    },
    {
      title: 'A tuple indexes in O(1)',
      body: `Tuples are fixed-size and accessed by position in constant time, which makes them the usual shape for small groups and multiple return values. Growing or shrinking one copies it, so keep them small. Use a map when the set of fields varies.`,
      code: `{status, body} = {:ok, "hi"}
elem({:ok, "hi"}, 0)  # :ok`,
    },
    {
      title: 'A list is linked: prepend is O(1)',
      body: `Prepending with \`[x | list]\` is constant time, but appending (\`++\`), indexing, \`length\` and \`List.last\` must walk the list - O(n). That is why Elixir code often builds a reversed list and reverses once at the end. Choose by the operation you repeat most.`,
      code: `[x | list]   # O(1)
list ++ [x]  # O(n)`,
    },
    {
      title: 'Enum.frequencies counts values',
      body: `It returns a map from each element to how many times it appears, a one-line tally for words or characters. The result is a plain map, so lookup and update are the usual map operations. It is a fold in disguise.`,
      code: `Enum.frequencies(~w(a b a c a))  # %{"a" => 3, "b" => 1, "c" => 1}`,
    },
    {
      title: 'A keyword list may repeat keys',
      body: `A keyword list is an ordered list of \`{key, value}\` pairs, so the same key can appear twice. \`Keyword.get\` returns the first match, not the last. Use \`Keyword.put\` when you want the newest value to win - it removes duplicates and prepends.`,
      code: `opts = [retry: 1, retry: 5]
Keyword.get(opts, :retry)  # 1`,
    },
  ],
  'elixir-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few modules carry most day-to-day work - and each has a sharp edge worth knowing before it bites. These cards cover integer division, file I/O, dates and regex.`,
    },
    {
      title: 'div and rem truncate toward zero',
      body: `Integer \`div\` and \`rem\` cut toward zero, and \`rem\` keeps the dividend's sign. \`Integer.floor_div\` and \`Integer.mod\` instead round toward negative infinity, which pairs the remainder with the divisor. The choice matters for negative numbers, for example when wrapping an index.`,
      code: `{div(-7, 2), rem(-7, 2)}                       # {-3, -1}
{Integer.floor_div(-7, 2), Integer.mod(-7, 2)} # {-4, 1}`,
    },
    {
      title: 'Bang functions raise instead of tagging',
      body: `\`File.read\` returns \`{:ok, contents}\` or \`{:error, reason}\`; \`File.read!\` returns the contents directly and raises on failure. Choose the bang version when failure is exceptional, the tagged one when you want to handle it. The bang convention applies across the standard library.`,
      code: `File.read("in.txt")   # {:ok, "..."} | {:error, reason}
File.read!("in.txt")  # "..." or raises`,
    },
    {
      title: 'Dates diff in days',
      body: `\`~D[2026-01-31]\` is a Date sigil and \`Date.diff/2\` counts the days between two dates. \`DateTime\` adds time zones on top. Sigils are just literals: the compiler turns them into structs.`,
      code: `Date.diff(~D[2026-01-31], ~D[2026-01-01])  # 30`,
    },
    {
      title: '~r builds a regex',
      body: `A regex literal is written \`~r/pattern/\`, and \`String.replace\` replaces every match by default. \`\\d\` matches one digit, so "a1b2" becomes "a#b#". Pass \`global: false\` to change only the first match.`,
      code: `String.replace("a1b2", ~r/\\d/, "#")  # "a#b#"`,
    },
  ],
};
