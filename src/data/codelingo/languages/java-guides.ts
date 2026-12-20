/**
 * Curated lesson guides for the Java CodeLingo track, keyed by lesson id.
 *
 * Every guide opens with an "In this lesson" overview, then one card per
 * concept: a plain-language explanation with jargon defined on first use and,
 * on most cards, a tiny Java sample. The lesson's multiple-choice exercises
 * then check them. Content is static and client-side, like the exercises
 * themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const JAVA_GUIDES: Record<string, CodeLingoGuide> = {
  'java-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where Java runs, how its type system and JVM shape the way you write code, and which habits the rest of the course builds on.`,
    },
    {
      title: 'Bytecode runs on the JVM',
      body: `Java source compiles to bytecode, and the Java Virtual Machine (JVM) - a program that executes that bytecode - runs it. Because the JVM is software, any operating system with one can run the same compiled program: servers, desktops and Android all embed one.`,
      code: `// Main.java
public class Main { }
// javac Main.java -> Main.class (bytecode)
// java Main        -> the JVM runs it`,
    },
    {
      title: 'The JIT compiles hot code',
      body: `The JVM starts by interpreting bytecode, which is portable but slow. A just-in-time (JIT) compiler then watches which methods run often and compiles those to native machine code, so startup stays flexible while long-running code gets fast.`,
    },
    {
      title: 'The garbage collector frees memory',
      body: `You create objects with \`new\`, and a garbage collector (GC) later reclaims the ones no longer reachable - there is no \`free()\`. Objects live on the heap shared by all threads, while each thread has its own stack for local variables and calls.`,
      code: `var name = new String("Ada"); // on the heap
name = null;                 // unreachable: the GC may reclaim it`,
    },
    {
      title: 'Types are checked at compile time',
      body: `Java is statically typed: every variable has a declared type and the compiler rejects mismatches before the program runs. Primitives such as \`int\` hold raw values, while reference types such as \`String\` or arrays hold a pointer to an object.`,
      code: `int n = 1;
// n = "one"; // compile error
Object o = "one"; // a reference upcasts`,
    },
    {
      title: 'Checked exceptions are in the signature',
      body: `A checked exception, such as \`IOException\`, must be caught or declared with \`throws\`; unchecked ones such as \`RuntimeException\` are not enforced. This puts failure into the type system, which is a Java hallmark and a deliberate design choice.`,
      code: `try {
    Files.readString(Path.of("in.txt"));
} catch (IOException e) {
    e.printStackTrace();
}`,
    },
  ],
  'java-basics': [
    {
      title: 'In this lesson',
      body: `The first Java lesson is about the small rules that decide what a line actually does: how numbers divide, what a type is, how references compare, and what a variable holds before you assign it.`,
    },
    {
      title: 'Integer division happens before widening',
      body: `When both operands are \`int\`, the \`/\` operator returns an \`int\` and drops the fraction. Only then is the result widened to fit a \`double\` variable, so the fraction never comes back. Make one operand a double when you want the exact quotient.`,
      code: `int count = 7;
double ratio = count / 2;    // 3.0
double exact = count / 2.0;  // 3.5`,
    },
    {
      title: 'Primitives are lowercase; wrappers are objects',
      body: `\`boolean\`, \`int\` and \`char\` are primitives: lowercase keywords holding raw values. Each has a wrapper class - \`Boolean\`, \`Integer\`, \`Character\` - which is an object, needed when a collection or generic requires one. Java converts between the two automatically, a process called autoboxing.`,
      code: `boolean flag = true;   // primitive
Boolean boxed = flag;  // wrapper object`,
    },
    {
      title: '== compares references, equals compares content',
      body: `String literals are interned - stored once in a shared pool - so two identical literals are the same object. \`new String(...)\` allocates a fresh object, so \`==\` is false even when the text matches; \`equals\` compares the characters instead.`,
      code: `String a = "code", b = "code";
String c = new String("code");
a == b       // true (interned)
a == c       // false
a.equals(c)  // true`,
    },
    {
      title: 'Fields get defaults; locals do not',
      body: `An object field is zero-initialized: 0 for numbers, false for boolean, null for references. A local variable is not, and the compiler rejects reading it before it is assigned.`,
      code: `class Point { int x; }             // x is 0
System.out.println(new Point().x); // 0
int local;
// System.out.println(local);      // compile error`,
    },
  ],
  'java-fundamentals-objects': [
    {
      title: 'In this lesson',
      body: `Java separates raw values from objects, and the bridge between them - boxing - is where identity, null and equality get subtle. These cards cover what lives where and when a primitive becomes an object.`,
    },
    {
      title: 'Primitives hold values, objects live on the heap',
      body: `The eight primitives such as \`int\` and \`boolean\` store a raw value directly, while a reference type stores the address of an object created with \`new\`. Locals of both kinds sit on the stack, but the objects themselves live on the heap.`,
      code: `int n = 42;            // the value itself
Integer boxed = 42;    // a reference to an Integer object`,
    },
    {
      title: 'Autoboxing converts automatically',
      body: `When an \`int\` is needed where an \`Integer\` is expected - in a generic collection, for example - the compiler inserts \`Integer.valueOf(n)\`; that is boxing. On the way back it calls \`intValue()\`, which is unboxing. The conversion is invisible in the source but real in the bytecode.`,
      code: `List<Integer> xs = new ArrayList<>();
xs.add(1);            // boxes 1 to Integer
int first = xs.get(0); // unboxes`,
    },
    {
      title: 'Wrapper identity is not value equality',
      body: `Two \`Integer\` objects with the same value may or may not be the same object: \`Integer.valueOf\` caches -128..127, so small boxes are shared while larger ones are allocated fresh. That is why \`==\` can be true for 127 and false for 1000, and why \`equals\` is the right comparison for wrapper values.`,
      code: `Integer a = 127, b = 127;
Integer c = 1000, d = 1000;
a == b; // true (cached)
c == d; // false (two objects)`,
    },
    {
      title: 'Unboxing null throws',
      body: `A wrapper can hold \`null\`, but unboxing it - assigning it to a primitive, doing arithmetic - calls \`intValue()\` on null and throws \`NullPointerException\`. Check for null before unboxing, or keep the value primitive.`,
      code: `Integer n = null;
int x = n; // NullPointerException`,
    },
  ],
  'java-fundamentals-exceptions': [
    {
      title: 'In this lesson',
      body: `An exception is an object that interrupts normal flow, and Java separates the ones you must handle from the ones you may ignore. These cards cover that split, the try/catch/finally lifecycle and the resource-closing idiom.`,
    },
    {
      title: 'Checked versus unchecked exceptions',
      body: `An exception is checked when it extends \`Exception\` but not \`RuntimeException\`: the compiler makes you catch it or declare it in \`throws\`. Unchecked ones - \`RuntimeException\` and subclasses such as \`NullPointerException\` - are optional to handle and usually signal a bug, while checked ones usually mean an external failure such as a missing file.`,
      code: `void read() throws IOException { ... } // checked: must declare
int[] xs = {1, 2};
xs[5];                                // unchecked: optional`,
    },
    {
      title: 'catch matches by type, first wins',
      body: `A \`catch\` clause handles an exception if it is an instance of that clause's type, and the first matching clause wins. List specific types before general ones, or the general clause makes the specific one unreachable - which is actually a compile error.`,
      code: `try { throw new IllegalStateException(); }
catch (IllegalStateException e) { /* runs first */ }
catch (RuntimeException e) { /* would be unreachable above */ }`,
    },
    {
      title: 'finally always runs',
      body: `\`finally\` runs after \`try\`/\`catch\` whether the block completed normally, threw, or was caught - and even when a \`return\` is about to happen. That makes it the place for cleanup, though try-with-resources is safer for closing things.`,
      code: `try { risky(); }
catch (Exception e) { log(e); }
finally { close(); } // always`,
    },
    {
      title: 'try-with-resources closes automatically',
      body: `Any \`AutoCloseable\` declared in the \`try\` header is closed when the block exits, even if an exception is thrown, and a failure while closing is attached as a suppressed exception. This replaced the error-prone \`finally { if (r != null) r.close(); }\` pattern.`,
      code: `try (var br = Files.newBufferedReader(path)) {
    return br.readLine();
} // br.close() runs here`,
    },
  ],
  'java-primitive-types': [
    {
      title: 'In this lesson',
      body: `Java's eight primitives are fixed-width values, and their limits explain overflow, rounding and the odd behavior of char. This lesson pins down what each type can hold and what happens when it cannot.`,
    },
    {
      title: 'There are exactly eight primitives',
      body: `The primitives are \`byte\`, \`short\`, \`int\`, \`long\`, \`float\`, \`double\`, \`char\` and \`boolean\`. Everything else - \`String\`, \`Integer\`, arrays - is a reference type that points at an object.`,
      code: `int n = 1;        // primitive
String s = "hi";  // reference type`,
    },
    {
      title: 'Each primitive has a fixed width',
      body: `\`int\` is a 32-bit two's-complement integer, \`long\` is 64-bit, \`char\` is a 16-bit unsigned UTF-16 unit, and \`double\` is a 64-bit IEEE floating-point number. Two's complement is the binary scheme where the top bit means negative, so \`int\` spans -2^31 to 2^31 - 1.`,
      code: `int max = Integer.MAX_VALUE; // 2147483647
long big = max + 1L;          // widens to long first`,
    },
    {
      title: 'Overflow wraps silently',
      body: `Going past a primitive's range wraps around instead of throwing: \`Integer.MAX_VALUE + 1\` is \`Integer.MIN_VALUE\`. \`Math.addExact\` throws an \`ArithmeticException\` instead, and widening to \`long\` before the arithmetic avoids the wrap.`,
      code: `int max = Integer.MAX_VALUE;
max + 1;               // -2147483648
Math.addExact(max, 1);  // throws ArithmeticException`,
    },
    {
      title: 'String is a reference type',
      body: `\`String\` is an object even though it has literal syntax and is used everywhere. Its wrapper companions such as \`Integer\` are objects too; only the lowercase keywords are primitives.`,
      code: `String s = "hi"; // a reference to a String object`,
    },
  ],
  'java-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Access modifiers decide who can see a class or member, and the default when you write nothing is easy to forget. These cards line up the four levels and the special rules for interfaces.`,
    },
    {
      title: 'No modifier means package-private',
      body: `Without a keyword, a member is visible to every class in the same package - often called package-private - and to nothing outside it. That is narrower than \`protected\` and wider than \`private\`.`,
      code: `class Account {
    int balance;  // package-private
}`,
    },
    {
      title: 'protected adds subclasses',
      body: `\`protected\` means package access plus subclasses, even subclasses in other packages. \`public\` is everyone and \`private\` is the declaring class only.`,
      code: `protected void audit() { } // package + subclasses`,
    },
    {
      title: 'The four levels, widest first',
      body: `From widest to narrowest: \`public\` > \`protected\` > package-private > \`private\`. Choose the narrowest level that works, so the public surface stays small and easy to change.`,
    },
    {
      title: 'Interface methods are implicitly public',
      body: `A method declared in an interface is \`public\` by default, even with no keyword. Since Java 9 an interface may also have \`private\` helper methods, but those must say \`private\` explicitly.`,
      code: `interface Shape {
    double area();  // implicitly public
}`,
    },
  ],
  'java-control': [
    {
      title: 'In this lesson',
      body: `Control flow is the set of tools that decides which line runs next: branches, loops, recursion, exceptions and lambdas. Each card takes one tool and shows the rule that is easiest to get wrong.`,
    },
    {
      title: 'continue skips one iteration',
      body: `\`continue\` jumps to the loop's next iteration and skips the rest of the body; \`break\` exits the loop entirely. In a \`for\` loop the update step still runs after \`continue\`.`,
      code: `for (int i = 0; i < 3; i++) {
    if (i == 1) continue;
    System.out.print(i);  // 02
}`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive method calls itself with a smaller input, so every path must eventually reach a base case that returns without recursing. Otherwise the call stack fills up and the JVM throws \`StackOverflowError\`.`,
      code: `int fact(int n) {
    if (n == 0) return 1;  // base case
    return n * fact(n - 1);
}`,
    },
    {
      title: 'catch handles a thrown exception',
      body: `An invalid operation such as reading past an array's end throws an exception, which aborts normal flow. A \`catch\` clause whose type matches the exception handles it instead of letting the program crash.`,
      code: `try { int[] xs = {1, 2}; xs[5]; }
catch (ArrayIndexOutOfBoundsException e) { System.out.println("caught"); }`,
    },
    {
      title: 'A lambda matches a functional interface',
      body: `A lambda implements the single abstract method of a functional interface, and its shape must match: \`(a, b) -> a + b\` takes two values and returns one, so it fits \`BinaryOperator<T>\`. \`Predicate<T>\` must return a boolean, and \`Supplier<T>\` takes no arguments.`,
      code: `BinaryOperator<Integer> add = (a, b) -> a + b;
add.apply(1, 2); // 3`,
    },
  ],
  'java-collections': [
    {
      title: 'In this lesson',
      body: `The collections you choose decide the cost of the operations you repeat, and each implementation trades ordering for speed. These cards compare the everyday ones and the methods that make counting easy.`,
    },
    {
      title: 'Collections.sort orders in place',
      body: `\`Collections.sort\` reorders the list itself, not a copy, using the elements' natural ordering or a comparator you pass. Because \`ArrayList\` iterates in index order, printing it shows the sorted sequence.`,
      code: `List<Integer> nums = new ArrayList<>(List.of(3, 1, 2));
Collections.sort(nums); // [1, 2, 3]`,
    },
    {
      title: 'HashMap is the O(1) lookup by key',
      body: `When you need constant-time lookup by key and do not care about order, \`HashMap\` hashes the key for average O(1) \`get\` and \`put\`. Scanning an \`ArrayList\` is O(n), and a sorted \`TreeSet\` or \`TreeMap\` is O(log n).`,
      code: `Map<String, Integer> ages = new HashMap<>();
ages.put("ada", 36);
ages.get("ada"); // 36`,
    },
    {
      title: 'merge inserts or combines',
      body: `\`map.merge(key, value, fn)\` inserts the value when the key is absent, otherwise it stores \`fn(oldValue, value)\`. Passing \`Integer::sum\` therefore turns any map into a counter.`,
      code: `Map<String, Integer> counts = new HashMap<>();
counts.merge("a", 1, Integer::sum); // 1
counts.merge("a", 1, Integer::sum); // 2`,
    },
    {
      title: 'TreeSet keeps elements sorted',
      body: `A \`TreeSet\` is backed by a balanced tree, so \`add\` and \`contains\` cost O(log n) and iteration is in sorted order. \`HashSet\` is unordered with average O(1) operations, and \`LinkedHashSet\` keeps insertion order.`,
      code: `Set<Integer> sorted = new TreeSet<>(List.of(3, 1, 2)); // [1, 2, 3]`,
    },
  ],
  'java-oop': [
    {
      title: 'In this lesson',
      body: `Java's object model is about what an object promises: records carry data, modifiers control extension, overrides decide which method runs, and dependencies decide how testable a class is. Each card takes one of those decisions.`,
    },
    {
      title: 'A record is a named data carrier',
      body: `\`record Point(int x, int y)\` generates a constructor, accessors \`x()\` and \`y()\`, plus \`equals\`, \`hashCode\` and \`toString\`. Its fields stay private and final, so a record is the compact way to say "this is just data".`,
      code: `record Point(int x, int y) {}
var p = new Point(1, 2);
p.x() + p.y(); // 3`,
    },
    {
      title: 'final closes a class; sealed restricts it',
      body: `\`final\` forbids subclassing entirely, while \`sealed\` allows only an explicit list of permitted subclasses. Use \`sealed\` when the set of cases is fixed but you still want a hierarchy, such as shapes or syntax-tree nodes.`,
      code: `final class Closed {}
sealed interface Node permits Leaf {}`,
    },
    {
      title: 'Overrides dispatch at runtime',
      body: `When a subclass overrides a method, a call through a base-class reference runs the version belonging to the object's actual runtime class. This is dynamic dispatch, and it is why \`Shape s = new Square()\` still runs \`Square.area()\`.`,
      code: `abstract class Shape { abstract double area(); }
class Square extends Shape { double area() { return 4.0; } }
Shape s = new Square();
s.area(); // 4.0 - Square's version runs`,
    },
    {
      title: 'Constructor injection decouples',
      body: `Passing a dependency into the constructor instead of creating it with \`new\` lets the caller choose the implementation. Tests can pass a fake logger, and the class is no longer tied to one concrete type - that is dependency injection.`,
      code: `class Service {
    private final Logger log;
    Service(Logger log) { this.log = log; }
}`,
    },
  ],
  'java-functional': [
    {
      title: 'In this lesson',
      body: `Functional Java treats functions as values: pipelines transform data, composition builds new functions, and Optional makes absence visible in the type. These cards cover the idioms that make that style work.`,
    },
    {
      title: 'Streams chain steps into a pipeline',
      body: `\`filter\`, \`map\` and similar steps are lazy: they describe work but do not run until a terminal operation such as \`sum\`, \`collect\` or \`forEach\` asks for a result. Each element then flows through the whole chain once.`,
      code: `List.of(1, 2, 3, 4).stream()
    .filter(n -> n % 2 == 0)
    .mapToInt(n -> n * n)
    .sum(); // 20`,
    },
    {
      title: 'A pure function has no surprises',
      body: `A pure function returns the same output for the same input and changes nothing outside itself. Being static or taking no arguments does not make a method pure - it can still read a clock or mutate a field.`,
      code: `Function<Integer, Integer> pure = x -> x * 2;
// impure: x -> { counter++; return x; }`,
    },
    {
      title: 'andThen composes functions',
      body: `\`f.andThen(g)\` returns a new function that applies \`f\` first and feeds its result to \`g\`. Composition reads left to right, so \`inc.andThen(inc).apply(5)\` is 7.`,
      code: `Function<Integer, Integer> inc = x -> x + 1;
inc.andThen(inc).apply(5); // 7`,
    },
    {
      title: 'Optional makes absence explicit',
      body: `\`Optional.ofNullable(v)\` says in the return type that the value may be missing, pushing callers toward \`map\` and \`orElse\` instead of risking a \`NullPointerException\`. It is best used for return values, not fields or parameters.`,
      code: `Optional.ofNullable(map.get(k)).orElse(0);`,
    },
  ],
  'java-concurrency': [
    {
      title: 'In this lesson',
      body: `Threads let work overlap, but only if shared state is handed off safely and async results are composed deliberately. These cards cover the executor, the atomicity trap, futures and the queue that connects producers to consumers.`,
    },
    {
      title: 'An executor pools threads',
      body: `\`ExecutorService\` reuses a pool of threads instead of starting one per task: \`submit\` returns a \`Future\`, and \`get\` blocks until the result is ready. Shut the pool down when you are done, or its threads keep the JVM alive.`,
      code: `var pool = Executors.newFixedThreadPool(2);
Future<Integer> f = pool.submit(() -> 21 * 2);
f.get();  // 42
pool.shutdown();`,
    },
    {
      title: 'count++ is not atomic',
      body: `\`count++\` is three steps - read, add, write - and two threads can interleave between them, so an increment is lost. A lock or \`AtomicInteger\` makes the whole update atomic.`,
      code: `AtomicInteger count = new AtomicInteger();
count.incrementAndGet();`,
    },
    {
      title: 'CompletableFuture composes async steps',
      body: `\`supplyAsync\` starts work on a pool, \`thenApply\` transforms the result, and \`join\` waits for the chain. Unlike \`Future.get\`, the methods compose without blocking between steps.`,
      code: `CompletableFuture.supplyAsync(() -> 2)
    .thenApply(n -> n + 3)
    .join(); // 5`,
    },
    {
      title: 'BlockingQueue hands off between threads',
      body: `\`put\` and \`take\` block when the queue is full or empty, which makes it a safe handoff between a producer and a consumer. \`poll\` returns null instead of waiting when you want to keep going.`,
      code: `BlockingQueue<Integer> q = new ArrayBlockingQueue<>(10);
q.put(1);  // producer
q.take();  // consumer blocks until an item is there`,
    },
  ],
  'java-machine-coding': [
    {
      title: 'In this lesson',
      body: `Machine-coding questions test whether you can pick the right structure for a small system. These cards cover the four pieces used most often: an LRU cache, a frequency counter, retry timing and text cleanup.`,
    },
    {
      title: 'Access-order LinkedHashMap is an LRU',
      body: `With access order enabled, every \`get\` moves the key to the end, so the eldest entry is exactly the least recently used one. Overriding \`removeEldestEntry\` evicts past the capacity, and both access and eviction stay O(1).`,
      code: `var lru = new LinkedHashMap<K, V>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<K, V> e) {
        return size() > capacity;
    }
};`,
    },
    {
      title: 'merge counts occurrences',
      body: `\`hits.merge(key, 1, Integer::sum)\` inserts 1 for a new key and adds 1 for an existing one, so a map becomes a frequency counter in one line. It replaces the get-or-default-then-put dance.`,
      code: `for (String line : lines) {
    hits.merge(line.split(" ")[0], 1, Integer::sum);
}`,
    },
    {
      title: 'Jitter avoids retry stampedes',
      body: `Without jitter, clients that failed together retry at the same instant - a thundering herd that hammers the service again. Randomizing the delay spreads the retries out while exponential backoff keeps them rare.`,
      code: `long backoff = Math.min(cap, base * (1L << attempt));
long delay = backoff + random.nextInt(jitter);`,
    },
    {
      title: 'replaceAll takes a regex',
      body: `\`String.replaceAll\` matches a regular expression, not a literal string: \`[^a-z0-9]+\` collapses each run of non-alphanumerics into one separator. Two calls - one to collapse, one to strip edge dashes - produce a slug.`,
      code: `"Hello, World!".toLowerCase()
    .replaceAll("[^a-z0-9]+", "-") // "hello-world-"
    .replaceAll("(^-|-$)", "");    // "hello-world"`,
    },
  ],
  'java-strings': [
    {
      title: 'In this lesson',
      body: `Strings look like editable text but are immutable UTF-16 sequences, which explains both their method style and their counting quirks. These cards cover what a method returns, how formatting works, and why an emoji has length 2.`,
    },
    {
      title: 'Strings are immutable',
      body: `A \`String\` never changes: every method returns a new string and leaves the original alone. That is why chaining works so naturally, and why building text in a loop should use \`StringBuilder\` instead.`,
      code: `String s = "abc";
s.toUpperCase(); // "ABC" - a new string
s;               // still "abc"`,
    },
    {
      title: 'String methods return new strings',
      body: `\`trim\`, \`split\`, \`join\` and \`replace\` each build a result rather than editing in place. Chaining them transforms text step by step: trim the ends, split into parts, join with a separator.`,
      code: `" a,b,c ".trim().split(",");  // ["a", "b", "c"]
String.join("-", "a", "b");   // "a-b"
"banana".replace('a', 'o');   // "bonono"`,
    },
    {
      title: 'String.format builds formatted text',
      body: `A format string mixes literal text with conversions: \`%.2f\` renders a floating-point number with two decimals, \`%s\` uses the default representation, and \`%d\` expects an integer and rejects a double at runtime.`,
      code: `String.format("%.2f", 3.14159); // "3.14"`,
    },
    {
      title: 'length() counts UTF-16 code units',
      body: `Java stores text as UTF-16 code units, so a character outside the basic plane - most emoji - is a surrogate pair and counts 2. \`codePointCount\` gives the real character count, while \`length\` is still what indexes use.`,
      code: `String e = "😀";
e.length();                      // 2
e.codePointCount(0, e.length());  // 1`,
    },
  ],
  'java-collections-framework': [
    {
      title: 'In this lesson',
      body: `The framework's interfaces hide very different cost models, and a collection is only as good as the operation you do most. These cards compare deque order and complexity, and end with the mutation bug that breaks hash lookups.`,
    },
    {
      title: 'ArrayDeque is O(1) at both ends',
      body: `\`ArrayDeque\` is a resizable circular array: adding or removing at either end is constant time. \`ArrayList\` shifts every element to insert at the front, so it is the wrong queue.`,
      code: `Deque<Integer> dq = new ArrayDeque<>();
dq.addFirst(1);
dq.addLast(2);`,
    },
    {
      title: 'Pick the implementation by complexity',
      body: `\`ArrayList.get\` is O(1) because it indexes an array; \`HashMap.get\` is average O(1) but O(n) worst case when hashes collide; \`TreeMap\` is O(log n); and \`LinkedList.get\` walks the list in O(n). Choose based on the operation you repeat.`,
      code: `// ArrayList: O(1) get
// HashMap: O(1) average
// TreeMap: O(log n)
// LinkedList: O(n) get`,
    },
    {
      title: 'A deque adds at both ends',
      body: `\`addFirst\` puts an element at the head and \`addLast\` at the tail, and printing shows head-to-tail order. That double-ended access is exactly what a stack or a queue needs.`,
      code: `Deque<String> dq = new ArrayDeque<>(List.of("a", "b"));
dq.addFirst("c"); dq.addLast("d");
dq; // [c, a, b, d]`,
    },
    {
      title: 'Never mutate a map key',
      body: `A \`HashMap\` stores a key's hash when it is inserted, so changing the key afterwards changes its \`hashCode\` and \`equals\` and the entry can no longer be found - even by searching with the original contents. Use immutable keys.`,
      code: `List<Integer> k = new ArrayList<>(List.of(1));
m.put(k, "x");
k.add(2);
m.get(List.of(1)); // null`,
    },
  ],
  'java-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The JDK covers everyday work - math, files, dates and regex - and each corner has one sharp edge worth knowing. These cards take one API at a time and show the exact behavior that surprises people.`,
    },
    {
      title: 'Math.round rounds half up',
      body: `On a tie, \`Math.round\` rounds toward positive infinity, so \`-2.5\` becomes \`-2\` while \`2.5\` becomes 3. For a double argument the result is a \`long\`, not a double.`,
      code: `Math.round(2.5);  // 3
Math.round(-2.5); // -2`,
    },
    {
      title: 'readLine returns null at EOF',
      body: `\`BufferedReader.readLine\` returns the next line or \`null\` once the file ends, which is what terminates a counting loop. Try-with-resources closes the reader for you even if reading throws.`,
      code: `try (var br = new BufferedReader(new FileReader("in.txt"))) {
    while (br.readLine() != null) n++;
}`,
    },
    {
      title: 'Date arithmetic clamps to a valid day',
      body: `\`LocalDate.plusYears\` keeps the result a real date: Feb 29 plus one year is Feb 28 when the next year is not a leap year. \`LocalDate\` is immutable, so the method returns a new date.`,
      code: `LocalDate.of(2024, 2, 29).plusYears(1); // 2025-02-28`,
    },
    {
      title: 'replaceAll takes a regex',
      body: `\`String.replaceAll\` treats its first argument as a regular expression: \`[0-9]+\` matches each run of digits, so 1 and 22 each become one \`#\`. Use \`Pattern.quote\` when you mean a literal.`,
      code: `"a1b22".replaceAll("[0-9]+", "#"); // "a#b#"`,
    },
  ],
};
