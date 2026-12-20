/**
 * Curated lesson guides for the Scala CodeLingo track, keyed by lesson id.
 *
 * Every guide opens with an "In this lesson" overview, then one card per
 * concept in plain language with a small sample. The lesson's multiple-choice
 * exercises then check them. Content is static and client-side, like the
 * exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const SCALA_GUIDES: Record<string, CodeLingoGuide> = {
  'scala-overview': [
    {
      title: 'In this lesson',
      body: `This first lesson maps the language: where Scala runs, how it types and executes code, and the design idea - object-oriented and functional programming in one type system - that the rest of the track builds on.`,
    },
    {
      title: 'One language, many hosts',
      body: `Scala compiles to JVM bytecode, so it runs anywhere a Java virtual machine runs, and Scala.js or Scala Native add browser and native backends. The host decides the libraries: a JVM server has threads, files and sockets, while a browser has the DOM. Core Scala is the same everywhere.`,
      code: `object Main extends App {
  println("hello, scala")
}`,
    },
    {
      title: 'Static types, inferred',
      body: `Scala is statically typed: every expression has a type fixed before the program runs, and the compiler rejects mismatches instead of failing later. Inference means you rarely write it - the compiler derives the type from the value - though annotations help when they document an API.`,
      code: `val n = 42                 // Int inferred
val name: String = "ana"    // explicit`,
    },
    {
      title: 'Compiled, then JIT-compiled',
      body: `The Scala compiler (scalac) turns source into JVM bytecode, not machine code. The JVM loads that bytecode and its just-in-time (JIT) compiler optimizes hot paths while the program runs, which is why startup is slower than steady-state throughput suggests.`,
      code: `scalac Main.scala   // source -> bytecode
scala Main          // JVM loads and runs it`,
    },
    {
      title: 'Memory is garbage-collected',
      body: `You allocate objects with literals or new and never free them yourself. The garbage collector (GC) reclaims objects that nothing references anymore, so a "leak" in Scala means something is still referenced, not that a free was forgotten.`,
      code: `var a = Array.fill(3)(0)
a = Array.empty[Int]   // the first array is unreachable now`,
    },
    {
      title: 'OOP and FP share one type system',
      body: `Everything in Scala is an object, including functions, which are values of type FunctionN. Classes, traits, pattern matching and higher-order functions therefore compose in one language instead of living in separate worlds. That fusion is its signature.`,
      code: `val doubled = List(1, 2, 3).map(_ * 2)`,
    },
  ],
  'scala-basics': [
    {
      title: 'In this lesson',
      body: `The smallest Scala ideas the rest of the course assumes: how numbers divide, how bindings differ, why Option exists, and why every construct returns a value.`,
    },
    {
      title: 'Int division truncates',
      body: `When both operands are \`Int\`, \`/\` is integer division: the fractional part is discarded, so \`7 / 2\` is \`3\`. Make one operand a \`Double\` and the result is floating point (\`3.5\`).`,
      code: `println(7 / 2)     // 3
println(7.0 / 2)   // 3.5`,
    },
    {
      title: 'val binds once, var reassigns',
      body: `\`val\` creates an immutable binding: the name cannot point at a different value later. \`var\` creates a mutable one that can be reassigned. Prefer \`val\` - immutability makes code easier to reason about - and keep \`var\` for local state such as a loop counter.`,
      code: `val x = 1
var y = 1
y = 2      // fine
// x = 2   // error`,
    },
    {
      title: 'lazy val defers initialization',
      body: `A \`lazy val\` is computed the first time it is read, then cached. It is a \`val\` with deferred initialization, useful for expensive values or for breaking initialization-order cycles.`,
      code: `lazy val expensive = { println("once"); 42 }
expensive   // prints once
expensive   // cached, no print`,
    },
    {
      title: 'Option replaces null',
      body: `\`Option[T]\` is either \`Some(value)\` or \`None\`, so the type itself says a value may be missing. \`Option(null)\` normalizes null to \`None\`, and \`getOrElse\` supplies a fallback - no null check needed.`,
      code: `val name: String = null
println(Option(name).getOrElse("anon"))   // anon`,
    },
    {
      title: 'Everything is an expression',
      body: `\`if\`, \`match\`, \`try\` and blocks all return a value, so you can bind or return them directly instead of assigning inside each branch. This expression-oriented style removes "forgot to assign in one branch" bugs.`,
      code: `val label = if (n > 0) "positive" else "other"`,
    },
  ],
  'scala-fundamentals-equality': [
    {
      title: 'In this lesson',
      body: `Equality looks simple until objects, numbers and collections disagree. These cards separate value equality from reference identity and show when each one is used.`,
    },
    {
      title: '== calls equals, eq compares references',
      body: `\`==\` is universal equality: it null-checks and delegates to \`equals\`, so it works even on null. \`eq\` is reference identity on \`AnyRef\` - it asks whether two names point at the very same object.`,
      code: `val a = List(1)
val b = List(1)
a == b   // true: equal values
a eq b   // false: different objects`,
    },
    {
      title: 'Case classes compare structurally',
      body: `A \`case class\` gets an \`equals\` that compares every field, plus a matching \`hashCode\`. Two separately constructed instances with equal fields are \`==\`, though they are not \`eq\`.`,
      code: `case class P(x: Int)
P(1) == P(1)   // true
P(1) eq P(1)   // false`,
    },
    {
      title: 'Numeric == widens',
      body: `Numeric equality compares mathematical values across numeric types: \`1 == 1.0\` is true and \`1L == 1\` is true. It does not coerce strings - \`1 == "1"\` is false - so parse text before comparing.`,
      code: `1 == 1.0     // true
1 == "1"     // false`,
    },
    {
      title: 'equals and hashCode travel together',
      body: `Hash-based collections (\`HashSet\`, \`HashMap\`) find a bucket by \`hashCode\` and then confirm with \`equals\`. If equal objects had different hashes, lookups would land in the wrong bucket and miss, so override both together.`,
      code: `case class User(id: Int, name: String)
// the compiler's equals and hashCode agree`,
    },
  ],
  'scala-fundamentals-functions': [
    {
      title: 'In this lesson',
      body: `Functions in Scala are values, and that one fact explains currying, higher-order calls and closures. These cards cover the habits that follow from it.`,
    },
    {
      title: 'Functions are values',
      body: `A \`def\` is a method, not a value; where a function type is expected, the compiler eta-expands it into a \`FunctionN\` instance. Once it is a value you can store, pass and return it - the basis of higher-order functions like \`map\`.`,
      code: `def inc(x: Int) = x + 1
val f: Int => Int = inc   // eta-expansion
f(1)                     // 2`,
    },
    {
      title: 'Default and named arguments',
      body: `A default parameter fills in when the argument is missing, and a named argument matches by name regardless of position. Together they keep long parameter lists readable without writing overloads.`,
      code: `def greet(name: String, greeting: String = "hello") =
  s"$greeting $name"
greet("ana")                        // hello ana
greet(greeting = "hi", name = "bo")  // hi bo`,
    },
    {
      title: 'Currying splits parameter lists',
      body: `Multiple parameter lists curry a function: each list is one application step, so \`add(1)\` returns a function waiting for the second list. That makes partial application natural and lets each list infer its own types.`,
      code: `def add(a: Int)(b: Int) = a + b
add(1)(2)   // 3`,
    },
    {
      title: 'Closures capture their scope',
      body: `A closure is a function that keeps access to variables from where it was defined, even after that scope returns. If it captures a \`var\`, every call sees and can change the same cell - which is how a counter works, and how bugs hide.`,
      code: `def counter() = { var n = 0; () => { n += 1; n } }
val c = counter()
c(); c()   // 1, 2`,
    },
  ],
  'scala-primitive-types': [
    {
      title: 'In this lesson',
      body: `Scala's type hierarchy starts at AnyVal and AnyRef, and the numeric types have JVM limits worth knowing before they bite: widths, overflow and floating-point inexactness.`,
    },
    {
      title: 'AnyVal versus AnyRef',
      body: `\`Int\`, \`Boolean\`, \`Char\` and \`Unit\` are \`AnyVal\` - value types that behave like primitives. \`String\` is \`AnyRef\`, a JVM object, even though it feels primitive. The split decides what can be null and how equality and boxing behave.`,
      code: `val v: AnyVal = 1
val r: AnyRef = "hi"   // String is a reference`,
    },
    {
      title: 'Int is 32 bits',
      body: `\`Int\` is a 32-bit signed integer, \`Long\` is 64, \`Short\` 16 and \`Byte\` 8. The width sets the range, so picking \`Long\` for ids or counters is a deliberate decision, not a style one.`,
      code: `println(Int.MaxValue)   // 2147483647`,
    },
    {
      title: 'Overflow wraps silently',
      body: `JVM arithmetic wraps in two's complement: \`Int.MaxValue + 1\` is \`Int.MinValue\`, with no exception. That is fine for hashing and bit tricks, dangerous for counters and money - use \`Long\`, \`BigInt\` or checked math when the range matters.`,
      code: `println(Int.MaxValue + 1)   // -2147483648`,
    },
    {
      title: 'Double is binary floating point',
      body: `\`Double\` follows IEEE-754 binary floating point, so many decimals - including \`0.1\` and \`0.2\` - have no exact representation. Sums drift (\`0.1 + 0.2\` is not \`0.3\`) and equality is unreliable; compare with a tolerance instead.`,
      code: `println(0.1 + 0.2)   // 0.30000000000000004`,
    },
    {
      title: 'BigDecimal keeps decimals exact',
      body: `\`BigDecimal\` stores decimal digits exactly, so \`0.1 + 0.2\` is \`0.3\` as expected - the right choice for money and measurements. The cost is speed and allocation, so use it where exactness matters, not in hot numeric loops.`,
      code: `println(BigDecimal("0.1") + BigDecimal("0.2"))   // 0.3`,
    },
  ],
  'scala-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Who can see a member is part of its design. These cards cover Scala's visibility rules, from the public default to qualified private and sealed hierarchies.`,
    },
    {
      title: 'Public is the default',
      body: `Members are public unless you write a modifier, so every \`def\` and \`val\` is visible outside its class by default. \`private\` and \`protected\` opt into narrower visibility.`,
      code: `class A {
  def visible = 1   // public
}`,
    },
    {
      title: 'private is class-level',
      body: `\`private\` hides a member from outside the class, but a companion object of the same class can still see it. That is why a companion can build or inspect instances while outside code cannot.`,
      code: `class Account {
  private var balance = 0
}
object Account {
  def reset(a: Account) = a.balance = 0   // companion sees it
}`,
    },
    {
      title: 'Qualified private[pkg]',
      body: `\`private[models]\` widens visibility to the named enclosing package. Scala has no separate package-private keyword - the qualifier replaces it.`,
      code: `package shop
class Account {
  private[shop] def audit(): Int = 0
}`,
    },
    {
      title: 'protected is subclasses only',
      body: `Unlike Java, \`protected\` in Scala is not package-visible: only subclasses can see the member. If you want package access you must say \`protected[pkg]\` explicitly.`,
      code: `class Base { protected def helper = 1 }
class Child extends Base { def use = helper }`,
    },
    {
      title: 'sealed limits subclasses to one file',
      body: `\`sealed\` allows subclasses only in the same file, so the compiler knows every case and can check that a \`match\` is exhaustive. It is the standard shape for a closed algebraic data type.`,
      code: `sealed trait Shape
case class Circle(r: Double) extends Shape`,
    },
    {
      title: 'final forbids subclassing',
      body: `\`final\` on a class forbids extending it at all, and on a member forbids overriding it. Use it to close a design that is not meant to be specialized - one step stricter than \`sealed\`.`,
    },
  ],
  'scala-control': [
    {
      title: 'In this lesson',
      body: `Branches, recursion and errors are all expressions in Scala, and the compiler can check two of them - exhaustiveness and tail calls - if you write them in the expected shape.`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive method calls itself on a smaller input and stops at a base case; without one it recurses until the stack overflows. \`fact(4)\` multiplies on the way back: 4 * 3 * 2 * 1 = 24.`,
      code: `def fact(n: Int): Int =
  if (n <= 1) 1 else n * fact(n - 1)
println(fact(4))   // 24`,
    },
    {
      title: 'match branches and destructures',
      body: `\`match\` is a branch that also inspects shape: it picks the first matching case and can bind parts of the value - fields, tuple elements, types - in the same step. The compiler can warn when cases are missing.`,
      code: `val label = n match {
  case 0 => "zero"
  case x if x < 0 => "negative"
  case _ => "positive"
}`,
    },
    {
      title: 'try/catch is an expression',
      body: `\`try\` returns the value of its body, or of the matching \`catch\` case when an exception is thrown, so no separate result variable is needed. \`finally\` runs regardless and is for cleanup, not for producing the value.`,
      code: `val result = try {
  "10".toInt / 0
} catch {
  case _: ArithmeticException => -1
}
println(result)   // -1`,
    },
    {
      title: '@tailrec verifies tail calls',
      body: `A tail call is a call in the last position, whose result is returned immediately with nothing left to do afterwards. \`@tailrec\` makes the compiler error if a recursive call is not in tail position, and when it is, compiles the method to a loop that does not grow the stack.`,
      code: `@tailrec
def sum(xs: List[Int], acc: Int = 0): Int = xs match {
  case Nil    => acc
  case h :: t => sum(t, acc + h)
}`,
    },
  ],
  'scala-collections': [
    {
      title: 'In this lesson',
      body: `Collections are where Scala's immutable default shows: every transformation returns a new value, and the shape of the collection - list chain, hash set - decides the cost of each operation.`,
    },
    {
      title: 'Transformations return new collections',
      body: `\`List\`, \`Vector\` and \`Map\` are immutable by default: \`sorted\`, \`map\` and \`updated\` return new values and leave the original untouched. That is what makes sharing a collection across threads safe without locks.`,
      code: `val xs = List(3, 1, 2)
val sorted = xs.sorted   // List(1, 2, 3)
println(xs)             // List(3, 1, 2)`,
    },
    {
      title: 'List is a linked chain',
      body: `A \`List\` is a cons chain - each cell holds a head and a pointer to the rest - so the head is O(1) but the last element walks every link, O(n). Pattern matching \`h :: t\` peels the first element cheaply for the same reason.`,
      code: `val xs = 1 :: 2 :: Nil
xs.head   // 1, O(1)
xs.last   // 2, O(n)`,
    },
    {
      title: 'getOrElse supplies a default',
      body: `\`map.get(key)\` returns an \`Option\` - \`Some(value)\` or \`None\` - so a missing key is visible in the type instead of being null. \`getOrElse(key, default)\` unwraps it in one step, returning the default on a miss.`,
      code: `val counts = Map("a" -> 1)
println(counts.getOrElse("c", 0))   // 0`,
    },
    {
      title: 'Set is unique and unordered',
      body: `The default immutable \`Set\` is hash-based: duplicates collapse and membership is O(1) on average. \`List\` and \`Vector\` allow duplicates and check membership by scanning, O(n) - choose Set when uniqueness is the point.`,
      code: `val s = Set(1, 2, 2)
println(s)        // Set(1, 2)
s.contains(2)     // true`,
    },
  ],
  'scala-oop': [
    {
      title: 'In this lesson',
      body: `Scala's object model is small but powerful: case classes for data, traits for mixable behavior, dynamic dispatch, and objects for singletons.`,
    },
    {
      title: 'case class generates the boilerplate',
      body: `\`case class\` gives you \`apply\`, \`equals\`, \`hashCode\` and \`toString\` for free, so instances print readably and compare structurally. Use it for data carriers instead of hand-writing those methods.`,
      code: `case class Point(x: Int, y: Int)
println(Point(1, 2))   // Point(1, 2)`,
    },
    {
      title: 'copy derives a changed instance',
      body: `\`copy\` builds a new instance with named fields replaced and every other field carried over, leaving the original intact. It is how you "update" an immutable case class.`,
      code: `val p = Point(1, 2)
println(p.copy(y = 5))   // Point(1, 5)`,
    },
    {
      title: 'Traits mix in, classes extend once',
      body: `A class extends at most one class but can mix in many traits with \`with\`, which is how Scala stacks behavior. Traits are not limited to interfaces: they can hold concrete methods and fields.`,
      code: `trait A; trait B
class C extends AnyRef with A with B`,
    },
    {
      title: 'Dispatch follows the runtime type',
      body: `Calling a method through a trait or base-class reference still runs the implementation of the object's actual class - that is dynamic dispatch, the JVM's normal virtual call. The static type decides what you may call; the runtime type decides what runs.`,
      code: `val g: Greeter = new Friendly
println(g.greet)   // hi`,
    },
    {
      title: 'object is a singleton',
      body: `\`object\` declares exactly one lazily created instance, used for companions, factories and entry points. A \`main\` method or an \`extends App\` object is where a JVM program starts.`,
      code: `object Main {
  def main(args: Array[String]): Unit = println("hi")
}`,
    },
  ],
  'scala-functional': [
    {
      title: 'In this lesson',
      body: `Functional style treats functions as values and data as immutable: you transform collections with filter, map and fold instead of mutating them, and referential transparency tells you when that is safe.`,
    },
    {
      title: 'filter keeps matching elements',
      body: `\`filter\` returns the elements for which the predicate is true, preserving order and leaving the original untouched. The predicate is a function \`A => Boolean\`, so it can be a lambda, a method or a pattern.`,
      code: `List(1, 2, 3, 4).filter(_ % 2 == 0)   // List(2, 4)`,
    },
    {
      title: 'map transforms each element',
      body: `\`map\` applies a function to every element and returns a collection of the results, preserving shape and order. Chaining \`map\` with \`filter\` is the core of collection pipelines.`,
      code: `List(2, 4).map(_ * 10)   // List(20, 40)`,
    },
    {
      title: 'Referential transparency',
      body: `An expression is referentially transparent when you can replace it with its result without changing behavior - which needs a deterministic result and no side effects. Such expressions can be cached, reordered or parallelized safely.`,
      code: `val a = 2 + 3   // replace with 5: same program`,
    },
    {
      title: 'Patterns can carry guards',
      body: `A guard is an extra \`if\` condition on a case: \`case n: Int if n > 0\` matches only while it holds, so a later case can handle the rest of the same type. Order matters - the first matching case wins.`,
      code: `x match {
  case n: Int if n > 0 => "positive"
  case _: Int         => "other int"
  case _              => "unknown"
}`,
    },
    {
      title: 'foldLeft carries an accumulator',
      body: `\`foldLeft\` threads an accumulator through the collection from left to right and loops internally, so it is stack-safe on long lists. The accumulator can be any type - a count, a map, another collection.`,
      code: `List(1, 2, 3).foldLeft(0)(_ + _)   // 6`,
    },
  ],
  'scala-concurrency': [
    {
      title: 'In this lesson',
      body: `Concurrency in Scala is mostly two tools: Future for asynchronous results and actors for message-passing state. Both depend on understanding who blocks whom.`,
    },
    {
      title: 'Future is an asynchronous result',
      body: `\`Future { ... }\` starts work on an implicit \`ExecutionContext\` (a thread pool) and completes later with a value or an exception. \`Await.result\` blocks the current thread for that value - fine in tests and at the edge, not inside app code.`,
      code: `val f = Future { 20 + 22 }
println(Await.result(f, 1.second))   // 42`,
    },
    {
      title: 'Blocking starves the pool',
      body: `The global execution context has limited threads, so a blocked thread cannot run queued futures - a few blocking calls can freeze everything else. Put blocking work in a dedicated pool, or wrap it in \`blocking { }\` so the pool can grow.`,
      code: `val blockingEc = ExecutionContext.fromExecutor(
  Executors.newFixedThreadPool(8))`,
    },
    {
      title: 'for on Futures stays a Future',
      body: `\`for { x <- f1; y <- f2 } yield x + y\` is \`flatMap\`/\`map\`: it composes futures into one \`Future\` of the sum, not an immediate value. The result completes when both inputs do, and a failure short-circuits.`,
      code: `val sum: Future[Int] = for { a <- f1; b <- f2 } yield a + b`,
    },
    {
      title: 'Actors talk in messages',
      body: `An actor processes one immutable message at a time from its mailbox, keeping state private inside itself. Coordination is message passing, not shared memory, so races disappear by construction - Akka is the usual library.`,
      code: `case class Deposit(amount: Int)
account ! Deposit(10)   // enqueue a message`,
    },
  ],
  'scala-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small designs built from ordinary pieces - a map, a list, a buffer - where the data structure you choose is the algorithm.`,
    },
    {
      title: 'An LRU pairs a map with a list',
      body: `An LRU (least-recently-used) cache needs O(1) lookup and O(1) eviction: a hash map finds a node, and a doubly linked list moves it to the front or drops the tail. Either structure alone makes one operation O(n).`,
      code: `val node = index(key)   // O(1) lookup
moveToFront(node)       // O(1) reorder
evict(tail.prev)        // O(1) eviction`,
    },
    {
      title: 'Patterns destructure values',
      body: `A pattern like \`case Array(k, v)\` matches the shape and binds its parts to names in one step. Extractors - objects with an \`unapply\` method - make your own types matchable the same way.`,
      code: `line.split(",") match {
  case Array(k, v) => s"$k=$v"
  case _           => line
}`,
    },
    {
      title: 'toIntOption reports failure in the type',
      body: `\`toIntOption\` returns \`Some(n)\` for numeric text and \`None\` otherwise, instead of throwing like \`toInt\`. That turns a parse failure into an ordinary value you can \`map\`, \`getOrElse\` or pattern match.`,
      code: `"12".toIntOption   // Some(12)
"x".toIntOption    // None`,
    },
    {
      title: 'A sliding window stores timestamps',
      body: `A sliding-window rate limiter keeps the timestamps of recent requests, counts those still inside the window and evicts older ones as time moves. A single counter cannot slide - it cannot tell which requests expired.`,
      code: `val recent = queue.filter(_ > now - window)
recent.size < limit   // allow?`,
    },
    {
      title: 'A broker needs per-subscriber state',
      body: `One shared buffer has no topics, no per-subscriber delivery and no unsubscribe - every consumer sees everything. A real broker gives each subscriber its own queue and routes messages by topic.`,
      code: `subscribers.foreach(_.enqueue(topic, msg))`,
    },
  ],
  'scala-strings': [
    {
      title: 'In this lesson',
      body: `Text in Scala is java.lang.String plus a pile of methods from StringOps: immutable, UTF-16 based, and full of small traps around splitting and formatting.`,
    },
    {
      title: 'String is immutable UTF-16',
      body: `Scala reuses \`java.lang.String\`: an immutable sequence of UTF-16 code units, so an emoji outside the BMP takes two units. \`StringOps\` adds methods like \`map\`, \`filter\` and \`toInt\`, and every method returns a new string.`,
      code: `val s = "😀"
s.length   // 2: a surrogate pair`,
    },
    {
      title: 'Text methods chain',
      body: `\`trim\`, \`split\` and \`mkString\` each return a new value, so you can clean and rejoin text in one expression. Read a chain left to right: each step feeds the next.`,
      code: `"  ana, bo ".trim.split(",").map(_.trim).mkString("|")   // ana|bo`,
    },
    {
      title: 'The f interpolator formats',
      body: `\`f"$pi%.2f"\` applies printf-style specifiers to interpolated values, while \`s"$pi"\` just inserts the full value. Use \`f\` when output width or precision matters.`,
      code: `val pi = 3.14159
println(f"$pi%.2f")   // 3.14`,
    },
    {
      title: 'split takes a regex',
      body: `\`split\` treats its argument as a regular expression, so \`"a.b".split(".")\` splits on every character - the dot matches anything. Escape a literal dot as \`"\\\\."\` or wrap it in \`Pattern.quote\`.`,
      code: `"a.b".split("\\\\.").toList   // List(a, b)`,
    },
  ],
  'scala-collections-framework': [
    {
      title: 'In this lesson',
      body: `Picking a collection is picking a cost model. These cards cover the built-ins' real performance - Vector indexing, hash tries - and the subtle rules that decide whether a lookup or comparison hits.`,
    },
    {
      title: 'Vector indexes in constant time',
      body: `\`Vector\` is a bitmapped trie: effectively O(1) indexing and updates (O(log32 n) worst case) and it keeps order. \`List\` is O(1) at the head but O(n) by index - use List for prepending and Vector for random access.`,
      code: `val v = Vector(1, 2, 3)
v(1)   // 2, fast`,
    },
    {
      title: 'Hash maps average O(1)',
      body: `The default immutable \`HashMap\` is a hash trie: O(1) average lookup, degrading to O(n) when many keys collide. \`TreeMap\` guarantees O(log n) and stays sorted, which matters for range queries.`,
      code: `val counts = Map("a" -> 1, "b" -> 2)
counts.get("a")   // O(1) average`,
    },
    {
      title: 'view keeps operations lazy',
      body: `\`view\` turns a collection into a lazy view: \`map\` and \`filter\` only describe work, and nothing runs until a strict operation like \`toList\` forces it. That lets \`take\` stop early instead of transforming the whole range.`,
      code: `(1 to 10).view.map(_ * 2).filter(_ % 3 == 0).take(2).toList   // List(6, 12)`,
    },
    {
      title: 'Array equality is reference equality',
      body: `A JVM array does not override \`==\`, so two arrays with equal contents compare false - \`==\` falls back to reference identity. Use \`sameElements\` or compare \`.toSeq\` for structural equality.`,
      code: `Array(1, 2) == Array(1, 2)              // false
Array(1, 2).sameElements(Array(1, 2))   // true`,
    },
  ],
  'scala-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `A tour of the standard-library corners Scala programmers reach for daily - math, resources, dates and regex - with the sharp edge of each.`,
    },
    {
      title: 'math.pow returns Double',
      body: `\`scala.math.pow\` takes and returns \`Double\`, so \`pow(2, 10)\` is \`1024.0\`, not an Int. For exact integers use \`BigInt(2).pow(10)\`; \`^\` on integers is XOR, not power.`,
      code: `println(math.pow(2, 10))   // 1024.0
println(2 ^ 10)            // 8`,
    },
    {
      title: 'Using.resource closes reliably',
      body: `\`scala.util.Using.resource(open)(use)\` closes the resource whether the body succeeds or throws, like try-with-resources. Leaving a file handle to the garbage collector can exhaust descriptors long before memory runs out.`,
      code: `Using.resource(Source.fromFile(path))(_.mkString)`,
    },
    {
      title: 'java.time rolls dates over',
      body: `\`java.time\` is available on the JVM, and \`LocalDate\` normalizes out-of-range days: in the leap year 2024, 2024-02-29 plus one day is 2024-03-01. Dates print in ISO-8601 by default.`,
      code: `LocalDate.parse("2024-02-29").plusDays(1)   // 2024-03-01`,
    },
    {
      title: 'Regex extractors bind groups',
      body: `\`"""(\\d+)-(\\d+)""".r\` compiles a regex into an extractor: in a \`match\`, its capture groups bind as strings. Call \`.toInt\` on them when you need numbers.`,
      code: `val R = """(\\d+)-(\\d+)""".r
"12-34" match {
  case R(a, b) => a.toInt + b.toInt   // 46
  case _       => 0
}`,
    },
  ],
};
