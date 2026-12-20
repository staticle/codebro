/**
 * Curated lesson guides for the C# CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: each card explains one
 * concept in plain language, with at most a tiny sample, and the lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const CSHARP_GUIDES: Record<string, CodeLingoGuide> = {
  'csharp-overview': [
    {
      title: 'In this lesson',
      body: `Before learning syntax, it helps to know what kind of language C# is: a statically typed, garbage-collected language that runs on the .NET platform. This lesson gives you that map so the details later have somewhere to fit.`,
    },
    {
      title: 'C# runs on .NET, on any OS',
      body: `C# compiles to a portable intermediate language, and the .NET runtime (the CLR) executes it on Windows, Linux and macOS. That is why the same code powers a web server, a desktop app, a Unity game or a phone app - only the host application around it changes.`,
      code: `Console.WriteLine(Environment.OSVersion);
// Windows, Linux or macOS: same IL, different CLR`,
    },
    {
      title: 'Types are checked before the program runs',
      body: `C# is statically typed: the compiler knows the type of every variable and expression, so mistakes like assigning a string to an int are caught at build time instead of at runtime. \`var\` does not change that - it only lets the compiler infer the type from the initializer.`,
      code: `int n = 42;
// n = "text"; // compile error
var m = n;     // still an int`,
    },
    {
      title: 'Code compiles to IL, then JIT',
      body: `The C# compiler emits Intermediate Language (IL), a platform-neutral bytecode. When the program runs, the CLR's just-in-time (JIT) compiler turns each method into machine code for the actual CPU, so a compiled app is portable but still runs at native speed.`,
      code: `// source.cs -> Roslyn -> app.dll (IL)
// app.dll   -> CLR JIT -> machine code at runtime`,
    },
    {
      title: 'The garbage collector frees memory',
      body: `C# is managed: you create objects with \`new\` and the garbage collector (GC) reclaims them once nothing references them, so there is no \`free\`. Cleanup of files and connections is still your job, which is what \`IDisposable\` and \`using\` are for.`,
      code: `var buffer = new byte[1024]; // on the heap
// no free: the GC reclaims it when unreachable`,
    },
    {
      title: 'Properties look like fields, run code',
      body: `A property is a member with \`get\` and \`set\` accessors: callers use it like a field, but you can validate or compute inside. It is the C# alternative to a public field plus hand-written getter and setter methods.`,
      code: `private int age;
public int Age
{
    get => age;
    set => age = Math.Max(0, value);
}`,
    },
  ],
  'csharp-basics': [
    {
      title: 'In this lesson',
      body: `This lesson is the ground floor of C#: what a variable actually holds, how null sneaks in, and what \`var\` really means. Getting these straight explains most of the surprises later.`,
    },
    {
      title: 'Value types copy on assignment',
      body: `A struct or primitive is a value type: assigning it copies the whole value, so two variables hold independent data. Changing one never changes the other.`,
      code: `int a = 10;
int b = a;
b = 20;
Console.WriteLine(a); // 10`,
    },
    {
      title: 'Reference types share one object',
      body: `A class instance is a reference type: the variable holds a reference, and assigning it copies only that reference. Both names then point at the same object, so a change through one is visible through the other.`,
      code: `var list = new List<int> { 1 };
var same = list;
same.Add(2);
Console.WriteLine(list.Count); // 2`,
    },
    {
      title: 'string is a reference type',
      body: `A string variable holds a reference to a text object, not the characters inline. It feels like a value because strings are immutable and \`==\` compares their contents.`,
      code: `string a = "hi";
string b = a;
b += "!";
Console.WriteLine(a); // hi`,
    },
    {
      title: 'int? can also be null',
      body: `\`int?\` is short for \`Nullable<int>\`: a struct that adds a HasValue flag, so it can hold an int or null. A plain \`int\` cannot be null.`,
      code: `int? maybe = null;
Console.WriteLine(maybe.HasValue); // False`,
    },
    {
      title: 'string? documents a possible null',
      body: `With nullable reference types enabled, \`string?\` tells the compiler and the reader that null is allowed, while plain \`string\` promises non-null. It is a compile-time annotation, not a different runtime type.`,
      code: `string? name = null;
string sure = "hi";
// name.Length warns; sure.Length does not`,
    },
    {
      title: '?. and ?? handle null safely',
      body: `\`?.\` yields null instead of throwing when the receiver is null, and \`??\` supplies a fallback for that null. Chaining them keeps a whole null check in one expression.`,
      code: `string? name = null;
int length = name?.Length ?? 0; // 0`,
    },
    {
      title: 'var is inference, not dynamic typing',
      body: `\`var\` asks the compiler to infer the type from the initializer; the variable is still statically typed and cannot change type later.`,
      code: `var list = new List<int>(); // List<int>
// list = "text"; // compile error`,
    },
  ],
  'csharp-fundamentals-equality': [
    {
      title: 'In this lesson',
      body: `Two variables can be equal in more than one sense: same value, or same object. This lesson separates those meanings, because mixing them up causes bugs that are hard to see.`,
    },
    {
      title: 'Numbers compare by value',
      body: `For primitives, \`==\` compares the values directly: 1 equals 1 no matter where it is stored. This is the intuitive case, and it is the exception rather than the rule for objects.`,
      code: `int a = 1;
long b = 1;
Console.WriteLine(a == b); // True`,
    },
    {
      title: 'Classes compare by reference',
      body: `For a class that does not overload \`==\`, the operator compares references: are these the same object? Two objects with identical fields are still different. \`Equals\` is the virtual method you override for value semantics.`,
      code: `var x = new List<int> { 1 };
var y = new List<int> { 1 };
Console.WriteLine(x == y); // False`,
    },
    {
      title: 'string compares by content',
      body: `\`string\` overloads \`==\` to compare characters, so two different string objects with the same text are equal. Convenient, but it means \`==\` no longer tells you whether they are the same instance.`,
      code: `string a = "hello";
string b = "HELLO".ToLower();
Console.WriteLine(a == b);               // True
Console.WriteLine(ReferenceEquals(a, b)); // False`,
    },
    {
      title: 'Equals and GetHashCode agree',
      body: `Hash-based collections compare the hash first, then \`Equals\`. Override both together and keep the contract: equal objects must have equal hash codes, or an equal object becomes unreachable in a \`Dictionary\` or \`HashSet\`.`,
      code: `public override bool Equals(object? o) => o is Money m && m.Cents == Cents;
public override int GetHashCode() => Cents;`,
    },
  ],
  'csharp-fundamentals-conversions': [
    {
      title: 'In this lesson',
      body: `C# rarely converts types silently, and that is deliberate: every conversion either widens safely or needs a cast that can lose data. This lesson covers the three ways values move between types - casts, parsing and boxing - so you know which one you are getting.`,
    },
    {
      title: 'Widening conversions are implicit',
      body: `A value can move into a wider type without a cast because nothing is lost: \`int\` fits in \`long\`, which fits in \`double\`. The compiler inserts the conversion for you.`,
      code: `int i = 42;
long l = i;   // implicit
double d = l; // implicit`,
    },
    {
      title: 'Narrowing needs a cast',
      body: `Going the other way - \`double\` to \`int\`, \`long\` to \`int\` - can lose information, so the compiler demands an explicit cast. From floating point to integer it truncates toward zero; it does not round.`,
      code: `double d = 3.9;
int i = (int)d; // 3, not 4`,
    },
    {
      title: 'Parse throws, TryParse returns',
      body: `\`int.Parse\` throws \`FormatException\` on bad text, while \`int.TryParse\` returns false and leaves the out value at 0. Prefer \`TryParse\` when the input comes from a user or a file.`,
      code: `int.TryParse("4x", out int n); // false, n = 0`,
    },
    {
      title: 'Boxing wraps a value in an object',
      body: `Assigning a value type to \`object\` (or an interface) boxes a copy into a heap object; casting back unboxes another copy. It is a conversion with a hidden allocation, which matters in hot loops.`,
      code: `object o = 42;  // box
int i = (int)o; // unbox`,
    },
  ],
  'csharp-primitive-types': [
    {
      title: 'In this lesson',
      body: `C# has a small set of built-in types, and each has a fixed size and precision. Knowing which to reach for - and what happens when arithmetic overflows - prevents the classic numerical bugs.`,
    },
    {
      title: 'Value types are copied',
      body: `\`int\`, \`char\`, \`bool\`, structs and enums derive from \`System.ValueType\`, and assigning them copies the data. \`int\` is an alias for \`System.Int32\`, just as \`string\` is \`System.String\`.`,
      code: `int a = 1;
int b = a;
b = 2;
Console.WriteLine(a); // 1`,
    },
    {
      title: 'string is a reference type',
      body: `\`string\` is a class, not a value type: the variable holds a reference to the text object. It behaves a little like a value because it is immutable and overloads \`==\` to compare contents.`,
      code: `string s = "hi";
string t = s; // same immutable text
Console.WriteLine(s == t); // True`,
    },
    {
      title: 'Sizes are fixed across platforms',
      body: `\`int\` is 32 bits and \`long\` is 64 everywhere, \`short\` is 16 and \`byte\` is 8. \`nint\` is the exception: it is pointer-sized, 32 or 64 bits depending on the platform.`,
      code: `Console.WriteLine(sizeof(int));  // 4
Console.WriteLine(sizeof(long)); // 8`,
    },
    {
      title: 'char is a UTF-16 code unit',
      body: `A \`char\` is one UTF-16 code unit, not a whole character: most text fits, but an emoji is a surrogate pair of two chars. Use \`string\` or \`Rune\` when you need complete code points.`,
      code: `char c = 'A';
Console.WriteLine(char.IsDigit('7')); // True`,
    },
    {
      title: 'decimal is exact base-10',
      body: `\`decimal\` stores base-10 digits (~28-29 significant ones), so \`0.1m + 0.2m\` is exactly \`0.3m\` - the right choice for money. \`double\` is binary floating point: faster and wider, but \`0.1 + 0.2\` is not \`0.3\`.`,
      code: `decimal exact = 0.1m + 0.2m; // 0.3
Console.WriteLine(0.1 + 0.2 == 0.3); // False`,
    },
    {
      title: 'Unchecked arithmetic wraps',
      body: `By default C# arithmetic is unchecked: overflow silently wraps around, so \`int.MaxValue + 1\` becomes \`int.MinValue\`. That is fast, but it can hide a real bug.`,
      code: `int max = int.MaxValue;
Console.WriteLine(max + 1); // int.MinValue`,
    },
    {
      title: 'checked turns overflow into an exception',
      body: `Inside a \`checked\` block (or with \`checked(...)\`), the same expression throws \`OverflowException\` instead of wrapping. Use it where a wrong number matters more than speed.`,
      code: `int max = int.MaxValue;
checked { max + 1; } // OverflowException`,
    },
  ],
  'csharp-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Access modifiers decide who can see a type or member, and C# has more levels than most languages. These cards separate them - especially the two combinations that look alike but mean opposite things.`,
    },
    {
      title: 'Members default to private',
      body: `A class member with no modifier is \`private\`, visible only inside its own type. Top-level types are different: they default to \`internal\`, which surprises people coming from Java.`,
      code: `class Box
{
    int hidden; // private
}`,
    },
    {
      title: 'internal means the assembly',
      body: `\`internal\` is visible anywhere inside the same assembly - one .dll or .exe - not the same namespace. The assembly boundary is what counts.`,
      code: `internal class Helper { } // this .dll only`,
    },
    {
      title: 'protected means derived classes',
      body: `\`protected\` is visible to the declaring class and to subclasses, but not to arbitrary outside code. It models a detail that an inheritance hierarchy shares.`,
      code: `class Animal { protected int legs; }
class Dog : Animal { void F() => legs = 4; }`,
    },
    {
      title: 'protected internal is OR',
      body: `\`protected internal\` grants access if the caller is in the same assembly OR is a subclass. One modifier, two ways to qualify.`,
      code: `protected internal int shared;`,
    },
    {
      title: 'private protected is AND',
      body: `\`private protected\` requires both conditions: same assembly AND a subclass. It is the narrowest combination, useful for inheritance details that should not leave the assembly.`,
      code: `private protected int detail;`,
    },
    {
      title: 'Properties expose controlled access',
      body: `A property keeps the field private while offering a getter, a setter, or only one of them. \`public int Balance => balance;\` is read-only from outside, so callers cannot corrupt the value.`,
      code: `private int balance;
public int Balance => balance;`,
    },
  ],
  'csharp-control': [
    {
      title: 'In this lesson',
      body: `Control flow decides which code runs and how often: branches, loops, method calls and errors. These cards cover the parts of that toolkit whose exact behavior is easiest to guess wrong.`,
    },
    {
      title: 'continue skips to the next iteration',
      body: `\`continue\` jumps to the next round of the loop, skipping the rest of the body - it does not exit the loop. \`break\` is the one that exits.`,
      code: `foreach (int n in new[] { 1, 2, 3, 4 }) {
    if (n % 2 == 0) continue;
    Console.Write(n); // 13
}`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive method calls itself on a smaller input and stops at a base case. Without one the calls never end and the stack overflows.`,
      code: `static int Fact(int n) => n <= 1 ? 1 : n * Fact(n - 1);`,
    },
    {
      title: 'out flows back to the caller',
      body: `An \`out\` parameter is for results: the method must assign it on every path before returning. The caller may declare the variable inline and need not initialize it first.`,
      code: `if (int.TryParse("42", out int n)) { /* n is set */ }`,
    },
    {
      title: 'Only Exception-derived objects can be thrown',
      body: `The runtime requires every thrown object to derive from \`System.Exception\`, and \`throw\` is allowed anywhere - not just inside a catch block.`,
      code: `throw new InvalidOperationException("not now");`,
    },
    {
      title: 'finally always runs',
      body: `A \`finally\` block runs whether the \`try\` succeeded, threw, or returned. It is where cleanup belongs, and it runs before the exception continues outward.`,
      code: `try { /* may throw */ }
finally { /* always runs */ }`,
    },
  ],
  'csharp-collections': [
    {
      title: 'In this lesson',
      body: `Most C# code is data in, data out, so the collection you pick decides the cost of everything you do with it. This lesson compares the everyday ones and the interfaces that keep code flexible.`,
    },
    {
      title: 'List is a growable array',
      body: `\`List<T>\` wraps an array that grows as needed: O(1) append, O(1) indexing, O(n) search. \`Sort\` orders it in place, ascending by default.`,
      code: `var list = new List<int> { 3, 1, 2 };
list.Sort(); // 1, 2, 3`,
    },
    {
      title: 'Dictionary hashes keys',
      body: `\`Dictionary<TKey, TValue>\` maps keys to values with average O(1) lookup. \`GetValueOrDefault\` returns a default for a missing key instead of throwing.`,
      code: `var counts = new Dictionary<string, int>();
counts[w] = counts.GetValueOrDefault(w) + 1;`,
    },
    {
      title: 'HashSet keeps unique values',
      body: `\`HashSet<T>\` rejects duplicates and answers \`Contains\` by hashing, so membership is fast. A \`List<T>\` allows duplicates and scans linearly.`,
      code: `var seen = new HashSet<string>();
seen.Add("a"); // true
seen.Add("a"); // false, already there`,
    },
    {
      title: 'Program to interfaces when reading',
      body: `If a method only reads a collection, accept \`IEnumerable<T>\` or \`IReadOnlyList<T>\`: callers can then pass an array, a list or a query. The concrete type is only needed when you mutate.`,
      code: `static int Sum(IEnumerable<int> xs) => xs.Sum();
Sum(new[] { 1, 2 });
Sum(new List<int> { 1, 2 });`,
    },
    {
      title: 'LINQ queries are lazy',
      body: `\`Where\` only builds an iterator: nothing runs until you enumerate it. Changes made before that enumeration are visible in the result, which is either handy or a bug.`,
      code: `var query = nums.Where(n => n > 1); // not run yet
nums.Add(4);                       // included later
foreach (var n in query) { }`,
    },
  ],
  'csharp-oop': [
    {
      title: 'In this lesson',
      body: `C# has a full object model with a twist: some types are values and some are references. These cards cover the types you will design with - structs, records, classes, interfaces - and how they dispatch and clean up.`,
    },
    {
      title: 'struct is a value type',
      body: `A \`struct\` groups data and methods but is copied by value, and it cannot inherit from a class. It derives implicitly from \`System.ValueType\` and suits small, immutable data.`,
      code: `struct Point { public int X, Y; }
var p = new Point { X = 1 };`,
    },
    {
      title: 'A record is data with value equality',
      body: `A record compares by its values rather than by reference, and \`with\` makes a modified copy. A positional record declares its properties in the constructor.`,
      code: `public record Circle(double Radius) : IShape;
var bigger = new Circle(2) with { Radius = 3 };`,
    },
    {
      title: 'One base class, many interfaces',
      body: `C# allows a single class base but any number of interfaces. An interface is a contract (a capability); an abstract class can also carry shared state and code.`,
      code: `class Circle : Shape, IArea, IComparable<Circle>
{ /* ... */ }`,
    },
    {
      title: 'virtual and override dispatch at runtime',
      body: `A \`virtual\` method called through a base reference runs the derived \`override\`: the object's real type decides, not the variable's declared type.`,
      code: `Animal pet = new Dog();
Console.WriteLine(pet.Speak()); // Woof`,
    },
    {
      title: 'IDisposable means "needs cleanup"',
      body: `\`using\` calls \`Dispose\` at the end of scope, even on an exception. That is how files, streams and connections release their resources deterministically instead of waiting for the GC.`,
      code: `using var stream = File.OpenRead("data.bin");`,
    },
  ],
  'csharp-functional': [
    {
      title: 'In this lesson',
      body: `C# is object-oriented but has first-class functions: lambdas, closures and LINQ. These cards cover the functional toolkit and the one rule that keeps queries predictable.`,
    },
    {
      title: 'Where keeps matching elements',
      body: `\`Where\` takes a predicate - a function returning true or false - and yields the elements where it is true. The result is a new lazy sequence; the source is unchanged.`,
      code: `var evens = nums.Where(n => n % 2 == 0);`,
    },
    {
      title: 'Select transforms each element',
      body: `\`Select\` applies a function to every element and yields the results, one for one. Chaining Where then Select is the standard filter-then-map pipeline.`,
      code: `var labels = nums.Select(n => $"#{n}");`,
    },
    {
      title: 'A closure captures variables',
      body: `A lambda or local function that uses a variable from its enclosing method keeps it alive. The compiler lifts it into a generated class, so the delegate still sees it after the method returns.`,
      code: `int factor = 3;
Func<int, int> times = x => x * factor;`,
    },
    {
      title: 'Delegates hold methods',
      body: `A delegate is a type whose value is a method reference, so you can store, pass and invoke it. \`Func<...>\` is the generic shape for a method that returns a value, and \`Action<...>\` for one that returns void.`,
      code: `Func<int, int> square = x => x * x;`,
    },
    {
      title: 'Aggregate folds to one value',
      body: `\`Aggregate\` threads an accumulator through the sequence with a combining function - a sum, a running max, anything. \`Select\` maps, \`Where\` filters and \`Distinct\` deduplicates.`,
      code: `int total = new[] { 1, 2, 3 }.Aggregate(0, (sum, x) => sum + x); // 6`,
    },
    {
      title: 'Keep queries free of side effects',
      body: `A LINQ query may run more than once, and it runs whenever you enumerate it. Mutating state inside it duplicates work or corrupts the result; materialize with \`ToList\` when you need a stable snapshot.`,
      code: `var snapshot = query.ToList(); // runs once`,
    },
  ],
  'csharp-concurrency': [
    {
      title: 'In this lesson',
      body: `Async C# is about not blocking a thread while work waits, and shared state is the danger that comes with it. These cards cover the await model, races, events and channels.`,
    },
    {
      title: 'await suspends, it does not block',
      body: `\`await\` returns control to the caller while the task runs, then resumes the method when it finishes. It does not create a thread; the work happens on the task's scheduler and the continuation resumes later.`,
      code: `var data = await http.GetStringAsync(url);`,
    },
    {
      title: 'Read-modify-write is not atomic',
      body: `\`counter++\` loads, adds and stores, so two tasks can interleave and lose updates. Use \`Interlocked.Increment\` or a \`lock\` around the whole operation.`,
      code: `Interlocked.Increment(ref counter);`,
    },
    {
      title: 'Events encapsulate delegates',
      body: `Outside code can only subscribe (\`+=\`) or unsubscribe (\`-=\`) from an event; only the declaring type can raise it. A plain delegate field lets anyone invoke or overwrite it.`,
      code: `publisher.Changed += OnChanged;
publisher.Changed -= OnChanged;`,
    },
    {
      title: 'Channel is a producer/consumer queue',
      body: `\`Channel<T>\` passes values between async producers and consumers thread-safely, without manual locking. \`Writer.WriteAsync\` and \`Reader.ReadAsync\` are the two ends.`,
      code: `await channel.Writer.WriteAsync(42);`,
    },
    {
      title: 'Never block on async',
      body: `Calling \`.Result\` or \`.Wait()\` on a task parks a thread and can deadlock, especially on a UI or ASP.NET context. Make the call chain async and await it instead.`,
      code: `var text = await client.GetStringAsync(url);
// not: client.GetStringAsync(url).Result`,
    },
  ],
  'csharp-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a dictionary, a timer, a query. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'An LRU cache is a dictionary plus a linked list',
      body: `The dictionary finds a \`LinkedListNode\` in O(1); the list moves it to the front on use and evicts the tail when full. Neither structure alone gives O(1) get and put.`,
      code: `var map = new Dictionary<K, LinkedListNode<V>>();
var lru = new LinkedList<V>();`,
    },
    {
      title: 'Backoff doubles per attempt',
      body: `\`100 << attempt\` gives 100, 200, 400 ms: exponential backoff. Capping the attempt count prevents an endless retry loop, and jitter keeps clients from retrying in lockstep.`,
      code: `await Task.Delay(100 << attempt);`,
    },
    {
      title: 'Debounce cancels the previous delay',
      body: `On each keystroke, cancel the pending delay and start a new one, so the request fires only after typing pauses. A \`CancellationTokenSource\` makes the cancellation clean.`,
      code: `cts.Cancel();
cts = new CancellationTokenSource();`,
    },
    {
      title: 'GroupBy buckets by key',
      body: `\`GroupBy\` yields one \`IGrouping\` per distinct key: each group is a sequence that also exposes its \`Key\`. It is the LINQ way to count or aggregate per category.`,
      code: `lines.GroupBy(l => l.Split(' ')[0])`,
    },
    {
      title: 'Select projects each bucket',
      body: `Each group has a \`Key\` and is itself enumerable, so \`Select(g => (g.Key, g.Count()))\` turns buckets into results. A tuple keeps the two values together without a class.`,
      code: `.Select(g => (Host: g.Key, Count: g.Count()));`,
    },
    {
      title: 'Dispose what lives long',
      body: `A resource that outlives one call - a file handle, a stream, a connection - needs \`Dispose\`, usually via \`using\` so it runs even on an exception. Ownership stays one-way: whoever creates it disposes it.`,
      code: `using var stream = File.OpenRead("data.bin");`,
    },
  ],
  'csharp-strings': [
    {
      title: 'In this lesson',
      body: `Text is everywhere, and .NET strings have two properties that shape every operation: they are immutable, and they are measured in UTF-16 code units. These cards cover what follows from that.`,
    },
    {
      title: 'Strings are immutable',
      body: `Every string operation returns a new string: \`Replace\` does nothing to \`s\` unless you assign the result. Chaining works because each call returns a fresh string.`,
      code: `string s = "hello";
s.Replace("l", "L");
Console.WriteLine(s); // hello, unchanged
s = s.Replace("l", "L"); // now heLLo`,
    },
    {
      title: 'Length counts UTF-16 code units',
      body: `\`Length\` counts UTF-16 code units, not characters: an emoji outside the basic plane is a surrogate pair, so it counts as 2. Use \`StringInfo\` or runes when you need user-perceived characters.`,
      code: `Console.WriteLine("😀".Length); // 2`,
    },
    {
      title: 'Ranges slice strings',
      body: `\`s[..i]\` is everything before index i and \`s[(i + 1)..]\` everything after it, so \`IndexOf\` finds the split point. Ranges are end-exclusive, like \`Substring\`.`,
      code: `int i = s.IndexOf(' ');
Console.WriteLine(s[..i] + "|" + s[(i + 1)..]);`,
    },
    {
      title: 'Interpolation: {value,alignment:format}',
      body: `In \`$"{price,8:F2}"\`, the alignment comes before the colon and the format after it: right-aligned in 8 columns with two decimals. A negative alignment left-aligns instead.`,
      code: `double price = 3.14159;
Console.WriteLine($"{price,8:F2}");`,
    },
    {
      title: 'StringBuilder amortizes appends',
      body: `Because strings are immutable, repeated concatenation allocates a new string each time. \`StringBuilder\` appends into one buffer and builds the final string once.`,
      code: `var sb = new StringBuilder();
foreach (var w in words) sb.Append(w).Append(',');`,
    },
  ],
  'csharp-collections-framework': [
    {
      title: 'In this lesson',
      body: `The BCL ships many collections, and they differ in cost, order and safety. These cards cover how to choose one and the runtime rules they enforce.`,
    },
    {
      title: 'Match the collection to the workload',
      body: `\`List<T>\`: O(1) append, O(n) search. \`Dictionary\`/\`HashSet\`: average O(1). \`SortedSet\`/\`SortedDictionary\`: O(log n) and ordered. \`Queue\`/\`Stack\`: O(1) at the ends. \`PriorityQueue\`: O(log n) enqueue and dequeue.`,
      code: `var pq = new PriorityQueue<string, int>();
pq.Enqueue("low", 10);`,
    },
    {
      title: 'Hash lookup is average O(1)',
      body: `A dictionary's hash picks a bucket, so lookup is average O(1) but O(n) if keys collide. Never change a key's hash while it is stored, or it becomes unreachable.`,
      code: `var map = new Dictionary<string, int>();
map["a"] = 1;`,
    },
    {
      title: 'Queue is FIFO',
      body: `\`Enqueue\` adds at the back, \`Dequeue\` removes the front, \`Peek\` shows the front and \`Count\` reports the size. A \`Stack\` is the same API at one end: last in, first out.`,
      code: `var q = new Queue<int>();
q.Enqueue(1); q.Dequeue();`,
    },
    {
      title: 'Enumerators are fail-fast',
      body: `Modifying a \`List\` inside \`foreach\` bumps its version, and the next step throws \`InvalidOperationException\`. Iterate over a copy, or use \`RemoveAll\` outside the loop.`,
      code: `foreach (var n in list.ToList()) // iterate a copy
    if (n == 2) list.Remove(n);`,
    },
  ],
  'csharp-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few APIs carry most day-to-day work - and each has a sharp edge worth knowing before it bites. These cards cover the ones you will actually reach for.`,
    },
    {
      title: "Math.Round is banker's by default",
      body: `The default midpoint rule is ToEven, so 2.5 rounds to 2 and 3.5 to 4. Pass \`MidpointRounding.AwayFromZero\` for schoolbook rounding.`,
      code: `Math.Round(2.5); // 2
Math.Round(2.5, MidpointRounding.AwayFromZero); // 3`,
    },
    {
      title: 'File.ReadLines streams lazily',
      body: `\`ReadLines\` yields lines one at a time and keeps the file open until fully enumerated; \`ReadAllLines\` loads everything into an array first. Use the lazy one for big logs, and consume or dispose it promptly.`,
      code: `foreach (var line in File.ReadLines("app.log"))
    if (line.Contains("ERROR")) Console.WriteLine(line);`,
    },
    {
      title: 'JsonDocument navigates without a class',
      body: `Parse the JSON and read \`RootElement.GetProperty("name")\` when you only need one field; \`JsonSerializer.Deserialize<T>\` is for mapping the whole payload. Dispose the document.`,
      code: `using var doc = JsonDocument.Parse(json);
var name = doc.RootElement.GetProperty("name").GetString();`,
    },
    {
      title: 'Regex groups capture parts',
      body: `In \`(\\w+)-(\\d+)\`, group 1 is the word before the hyphen and group 2 the digits after. \`\\w+\` stops at the hyphen because a hyphen is not a word character.`,
      code: `var m = Regex.Match("order-42", @"(\\w+)-(\\d+)");
m.Groups[1].Value; // order
m.Groups[2].Value; // 42`,
    },
    {
      title: 'Know the BCL defaults',
      body: `\`Math\` for rounding, \`DateTimeOffset\` for time, \`File\`/\`Path\` for I/O and \`Random.Shared\` for randomness. \`System.Text.Json\` and \`System.Text.RegularExpressions\` cover data and text.`,
      code: `var now = DateTimeOffset.UtcNow;
var roll = Random.Shared.Next(1, 7);`,
    },
  ],
};
