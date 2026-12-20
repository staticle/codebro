/**
 * Curated lesson guides for the Kotlin CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const KOTLIN_GUIDES: Record<string, CodeLingoGuide> = {
  'kotlin-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: what Kotlin is, where it runs, and the design choices - static types, managed memory, coroutines - that the rest of the course keeps building on.`,
    },
    {
      title: 'One language, many targets',
      body: `Kotlin compiles to several targets. The JVM target produces bytecode for Android and servers, the JavaScript target runs in browsers and Node.js, and Kotlin/Native produces machine code for desktop, iOS and embedded systems. The language is the same; the host decides which libraries and APIs are available.`,
      code: `fun main() {
    println("the same source, any target")
}`,
    },
    {
      title: 'Static types, inferred',
      body: `Kotlin is statically typed: the compiler knows the type of every expression before the program runs, so mistakes are caught at compile time. You rarely write annotations by hand because type inference derives them from the initializer. Nullability is part of the type system: \`String\` never holds null, \`String?\` may.`,
      code: `val city = "Paris"       // inferred String
val zip: String? = null  // nullable String
zip?.length              // safe call: Int?`,
    },
    {
      title: 'Compiled to bytecode, garbage-collected',
      body: `On the JVM, the Kotlin compiler emits ordinary \`.class\` bytecode, which the JVM loads, just-in-time compiles and runs - the same pipeline as Java. Objects live on the heap and are freed by the garbage collector once nothing reachable points at them, so you never free memory by hand.`,
      code: `val names = listOf("Ada", "Linus") // a heap object
// once names is unreachable, the GC reclaims it`,
    },
    {
      title: 'Coroutines for concurrency',
      body: `Kotlin's signature concurrency tool is the coroutine: a \`suspend\` function can pause without blocking its thread, and the compiler turns it into a small state machine. Scopes tie the lifetimes of child jobs together, so cancelling a scope cancels its work - that idea is called structured concurrency.`,
      code: `suspend fun load(): Int {
    delay(100) // the thread is free while waiting
    return 1
}`,
    },
    {
      title: 'Java interop on the JVM',
      body: `On the JVM, Kotlin compiles to the same bytecode as Java, so it calls Java classes directly and Java can call Kotlin. That is why Android and server projects mix both languages in one module without a bridge.`,
      code: `val list = java.util.ArrayList<Int>()
list.add(1)   // a Java class used as if it were Kotlin`,
    },
  ],
  'kotlin-basics': [
    {
      title: 'In this lesson',
      body: `Two declarations, one nullable type and two collection interfaces: these are the Kotlin habits you will use in every file - what \`val\` really protects, what \`?\` really does, and when a function may mutate its argument.`,
    },
    {
      title: 'val is a read-only binding',
      body: `\`val\` names a value once; \`var\` allows reassignment. Read-only means you cannot rebind the name - it says nothing yet about the object behind it. Use \`val\` by default and switch to \`var\` only when you must reassign.`,
      code: `var n = 1
n = 2    // fine: var
val m = 1
// m = 2    not allowed: val`,
    },
    {
      title: 'A val can still point at a mutable object',
      body: `The binding is fixed, not the value. A \`val\` holding a mutable list can still change that list. \`const val\` is a different form: a compile-time constant.`,
      code: `val xs = mutableListOf(1)
xs.add(2)   // fine: the list changes, not the binding`,
    },
    {
      title: 'A nullable type needs a safe call',
      body: `\`String?\` may hold null. \`?.\` calls the member only when the value is non-null; otherwise the whole expression is null and nothing is dereferenced. That turns a possible crash into a value you can handle.`,
      code: `val name: String? = null
println(name?.length)    // null, no crash`,
    },
    {
      title: 'require throws when its check fails',
      body: `\`require(condition)\` throws \`IllegalArgumentException\` when the condition is false. It is how a function rejects bad input before doing any work. \`check\` is the sibling for state, throwing \`IllegalStateException\`.`,
      code: `fun divide(a: Int, b: Int): Int {
    require(b != 0) { "division by zero" }
    return a / b
}`,
    },
    {
      title: 'List is read-only, MutableList is not',
      body: `A \`List\` has no add or remove, so a function that takes one promises not to change it. \`MutableList\` is the opt-in to mutation. The read-only interface is a compile-time view: the object underneath may still be mutable, which is why a cast can compile and then fail at runtime.`,
      code: `fun total(xs: List<Int>) = xs.sum()
fun addOne(xs: MutableList<Int>) { xs.add(1) }`,
    },
  ],
  'kotlin-fundamentals-functions': [
    {
      title: 'In this lesson',
      body: `Functions in Kotlin are short to write and flexible to call. These cards cover default values, named arguments, expression bodies and the local functions that make a helper's scope explicit.`,
    },
    {
      title: 'Defaults fill missing arguments',
      body: `A default parameter value applies when the caller omits that argument. Passing anything - including \`null\` - overrides it. Defaults are evaluated left to right at call time, so one default can use an earlier parameter.`,
      code: `fun greet(name: String = "world") = "hi $name"
greet()        // hi world
greet("Ada")   // hi Ada`,
    },
    {
      title: 'Named arguments make order explicit',
      body: `Named arguments write the parameter name at the call site, in any order. They document intent when a call has several values of the same type, and they pair naturally with defaults: name only the arguments you want to change.`,
      code: `fun box(width: Int, height: Int) = width * height
box(height = 2, width = 1)   // 2`,
    },
    {
      title: 'Expression bodies return the expression',
      body: `A function written with \`=\` instead of a block returns the value of its expression. The compiler infers the return type from that expression, though you can still declare it explicitly. Use a block body when you need several statements.`,
      code: `fun max(a: Int, b: Int) = if (a > b) a else b
fun square(x: Int): Int = x * x`,
    },
    {
      title: 'Local functions see their scope',
      body: `A function declared inside another function is local: it can only be called there, and it sees the enclosing function's local variables. That keeps a helper close to its only use without leaking it to the rest of the file.`,
      code: `fun outer(): Int {
    val x = 2
    fun inner() = x * 3
    return inner()
}`,
    },
  ],
  'kotlin-fundamentals-conversions': [
    {
      title: 'In this lesson',
      body: `Kotlin never converts numbers behind your back, so the type you write is the type you get. These cards cover widening, division, parsing text and what a cast to Int really does.`,
    },
    {
      title: 'No implicit widening',
      body: `Kotlin never converts a number to a wider type on its own. Assigning an \`Int\` to a \`Long\` does not compile; you must write \`i.toLong()\`. The one exception is a literal, which the compiler types to fit the declared type.`,
      code: `val i = 1
val l: Long = i.toLong()
val k: Long = 1   // a literal is typed directly`,
    },
    {
      title: 'Division follows the operand types',
      body: `\`Int / Int\` is integer division: the fraction is dropped. If either operand is a \`Double\`, the result is floating point. Convert with \`toDouble()\` when you need the exact quotient.`,
      code: `val n = 7
n / 2            // 3
n / 2.0          // 3.5
n.toDouble() / 2 // 3.5`,
    },
    {
      title: 'Parsing: toInt throws, toIntOrNull does not',
      body: `\`String.toInt()\` throws \`NumberFormatException\` when the text is not a number. \`toIntOrNull()\` returns null instead, which composes with \`?:\` or \`?.\` for input you do not trust. Both accept an optional radix, such as 16 for hex.`,
      code: `"12".toInt()       // 12
"x".toIntOrNull()  // null
"ff".toInt(16)     // 255`,
    },
    {
      title: 'toInt truncates, it does not round',
      body: `Converting a \`Double\` to \`Int\` drops everything after the decimal point, toward zero. Use \`roundToInt()\` to round to the nearest integer, or \`floor\`/\`ceil\` when the direction matters. The same truncation applies to \`Long\` and other integral targets.`,
      code: `(2.9).toInt()      // 2
(-2.9).toInt()     // -2
(2.9).roundToInt() // 3`,
    },
  ],
  'kotlin-primitive-types': [
    {
      title: 'In this lesson',
      body: `Kotlin's basic types have exact widths and sharp edges. These cards cover their sizes, the signed ranges, what overflow does, and where a "primitive" is really a class or a box.`,
    },
    {
      title: 'Every number type has a fixed width',
      body: `\`Byte\` is 8 bits, \`Short\` 16, \`Int\` 32 and \`Long\` 64; \`Float\` is 32 and \`Double\` 64. The width decides how large a value the type can hold, and it never changes at runtime. On the JVM a non-null number is a primitive, the same \`int\` or \`long\` Java uses.`,
      code: `println(Int.SIZE_BITS)    // 32
println(Long.SIZE_BITS)   // 64`,
    },
    {
      title: 'A signed type spends a bit on the sign',
      body: `Half the range of a signed integer is negative, so \`Int.MAX_VALUE\` is 2^31 - 1 and \`Long.MAX_VALUE\` is 2^63 - 1. The minimum is one larger in magnitude, because zero takes a place on the positive side. \`UInt\` and \`ULong\` shift the range to non-negative values instead.`,
      code: `println(Int.MAX_VALUE)   // 2147483647
println(Int.MIN_VALUE)   // -2147483648`,
    },
    {
      title: 'Overflow wraps silently',
      body: `Adding one to the maximum rolls over to the minimum - no exception. This is two's-complement arithmetic, the same on every JVM. Use \`Long\` or \`Math.addExact\` when overflow matters.`,
      code: `val max = Int.MAX_VALUE
println(max + 1)                 // -2147483648
println(Math.addExact(max, 1))   // throws ArithmeticException`,
    },
    {
      title: 'String is a class, not a basic type',
      body: `\`Int\`, \`Boolean\`, \`Char\` and friends are the basic types that map to JVM primitives when non-null. \`String\` is an ordinary class - immutable, with a literal syntax - so it never becomes a primitive. The distinction matters when you reason about nullability and boxing.`,
      code: `val a: Int = 1       // primitive int
val s: String = "x"  // a class`,
    },
    {
      title: 'Nullability boxes a number',
      body: `A non-null \`Int\` maps to the JVM primitive \`int\`, but \`Int?\` must be able to hold null, so it becomes \`java.lang.Integer\`. That boxing costs an allocation and changes identity: two boxed values with the same number are equal with \`==\` but may not be the same object for \`===\` outside the small-integer cache.`,
      code: `val a: Int = 1    // primitive int
val b: Int? = 1   // boxed java.lang.Integer`,
    },
  ],
  'kotlin-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Visibility decides what other code can see, and Kotlin's defaults differ from Java's. These cards cover the four modifiers and the exact scope each one means.`,
    },
    {
      title: 'public is the default',
      body: `A declaration without a modifier is \`public\`: visible everywhere. You only write a modifier to restrict it, and \`public\` is rarely spelled out. That is the opposite of C# members, which default to private.`,
      code: `class Repo { fun size() = 0 }   // public`,
    },
    {
      title: 'internal means the module',
      body: `\`internal\` hides a declaration from other modules. A module is one compilation unit, such as a Gradle source set or a Maven project - not a package, so another module in the same package still cannot see it. It is the right tool for library internals that tests need to reach.`,
      code: `internal class Repo   // visible in this module only`,
    },
    {
      title: 'private depends on where it sits',
      body: `At the top level, \`private\` means the file. Inside a class, it means that class - including all of its own members, so two instances of the same class can read each other's private fields.`,
      code: `private val fileOnly = 1            // this file
class A { private val hidden = 2 }   // this class`,
    },
    {
      title: 'protected means subclasses',
      body: `\`protected\` is open to the class and its subclasses only. Kotlin has no package-private visibility, so it never means "anyone in the same package" the way Java's does. Inside an object or a top-level function, \`protected\` is not available at all.`,
      code: `open class A { protected fun hook() {} }
class B : A() { fun use() = hook() }   // allowed
// A().hook()                          not allowed`,
    },
  ],
  'kotlin-control': [
    {
      title: 'In this lesson',
      body: `Control flow in Kotlin is expression-oriented: branches, \`when\` and \`try\` all produce values. These cards cover the forms that replace statements and the one the compiler checks for you.`,
    },
    {
      title: 'if returns a value',
      body: `\`if\`/\`else\` is an expression, so it can stand on the right of \`=\`. An \`if\` without \`else\` is only allowed when its value is not used. That is why Kotlin has no ternary operator: the plain \`if\` already returns a value.`,
      code: `val max = if (a > b) a else b`,
    },
    {
      title: 'when takes the first matching branch',
      body: `Branches are tested top to bottom. With a subject, \`when\` matches values; without one, each branch is a condition, so the first true one wins. Once a branch matches, the rest are skipped - order them from most specific to most general.`,
      code: `when {
    score >= 90 -> "A"
    score >= 80 -> "B"   // 85 lands here
    else -> "C"
}`,
    },
    {
      title: 'runCatching wraps the outcome',
      body: `\`runCatching\` turns a block's result into a \`Result\`: \`Success(value)\` or \`Failure(exception)\`. \`getOrNull\` unwraps it, returning null if the block threw. It is a convenient boundary around code that may fail, though an explicit \`try\`/\`catch\` is clearer when each error needs different handling.`,
      code: `val result = runCatching { "12".toInt() + 1 }
println(result.getOrNull())   // 13`,
    },
    {
      title: 'when over a sealed type is checked',
      body: `Because a sealed hierarchy has a known set of subtypes, the compiler requires every branch - a missing one is a compile error, not a runtime surprise. That turns "did I handle the new case?" into a build failure. Add an \`else\` branch only when you really want to swallow future subtypes.`,
      code: `when (shape) {
    is Circle -> ...
    is Square -> ...   // all subtypes covered
}`,
    },
  ],
  'kotlin-collections': [
    {
      title: 'In this lesson',
      body: `Kotlin's collection operations replace most hand-written loops. These cards show the four you will reach for first and the difference between a copy and a mutation.`,
    },
    {
      title: 'sorted returns a new list',
      body: `\`sorted()\` builds a new ordered list and leaves the original alone. \`sort()\` reorders in place and needs a \`MutableList\`. The same split applies to \`filter\` versus \`removeAll\` and \`map\` versus \`replaceAll\`.`,
      code: `val nums = listOf(3, 1, 2)
nums.sorted()   // [1, 2, 3], nums unchanged
// nums.sort()  // in place, on a MutableList`,
    },
    {
      title: 'filter keeps matching elements',
      body: `\`filter\` returns the elements whose predicate is true, in their original order. \`map\` transforms each element instead, and \`fold\` accumulates them into one result - pick by the shape of the output you want.`,
      code: `listOf(1, 2, 3, 4).filter { it % 2 == 0 }   // [2, 4]`,
    },
    {
      title: 'groupBy maps each key to a list',
      body: `\`groupBy\` collects elements into lists under the key your lambda returns. Every key always holds a list, even when only one element maps to it. The result is a \`Map<K, List<T>>\` in first-seen key order.`,
      code: `listOf("a", "bb", "ccc").groupBy { it.length }
// {1=[a], 2=[bb], 3=[ccc]}`,
    },
    {
      title: 'getOrDefault handles a missing key',
      body: `\`map[key]\` is null when the key is absent; \`getOrDefault\` returns your fallback instead. \`!!\` and \`getValue\` throw instead of defaulting. Use \`map[key] ?: fallback\` when a stored null should be treated like a missing key.`,
      code: `val m = mapOf("a" to 1)
m["b"]                  // null
m.getOrDefault("b", 0)  // 0`,
    },
  ],
  'kotlin-oop': [
    {
      title: 'In this lesson',
      body: `Kotlin's object model is small but has strong defaults: final classes, generated value methods, closed hierarchies. These cards cover what each construct is for and how a call resolves at runtime.`,
    },
    {
      title: 'A data class is a value type',
      body: `\`data class\` generates \`equals\`, \`hashCode\`, \`toString\` and \`copy\` from the constructor properties. \`copy\` returns a new instance with named fields replaced, leaving the original unchanged. That makes data classes the natural choice for immutable values passed around a program.`,
      code: `data class User(val name: String, val age: Int)
val u = User("Ada", 36)
u.copy(age = 37)   // User(name=Ada, age=37), u unchanged`,
    },
    {
      title: 'sealed restricts the subtypes',
      body: `A \`sealed\` type allows only a known set of subclasses, usually declared in the same module. That closed set is what lets \`when\` be checked for exhaustiveness. Use it to model a fixed choice - a result, a state, an event - where a new subtype should force every handler to update.`,
      code: `sealed interface Shape
class Circle : Shape
class Square : Shape`,
    },
    {
      title: 'Classes and members are final by default',
      body: `Classes and members are final by default; \`open\` allows subclassing and overriding. This is the opposite of Java, where methods are virtual unless marked final. Kotlin asks you to opt in to inheritance, which keeps accidental overrides out of your design.`,
      code: `open class Animal { open fun sound() = "..." }
// class Dog : Animal() { override fun sound() = "woof" }`,
    },
    {
      title: 'Calls dispatch on the runtime type',
      body: `A member call resolves on the object's runtime type, not the reference's compile-time type. So an \`Animal\` reference holding a \`Dog\` runs \`Dog\`'s override. Extension functions are the exception: they resolve statically, on the declared type.`,
      code: `val a: Animal = Dog()
a.sound()   // "woof": runtime type decides`,
    },
    {
      title: 'Interfaces come after the colon',
      body: `Kotlin has no \`implements\` keyword: list interfaces after \`:\`, with at most one superclass. When you inherit both a class and interfaces, call the superclass constructor with parentheses (\`Base()\`). Interfaces may declare default implementations, which is why a class can implement many of them.`,
      code: `class Repo : Closeable, Base()
// Base() is the one superclass; Closeable is an interface`,
    },
  ],
  'kotlin-functional': [
    {
      title: 'In this lesson',
      body: `Functional style treats behavior as a value. These cards cover passing functions, writing functions outside a class, folding data, and the sealed-type check that keeps branches honest.`,
    },
    {
      title: 'Functions are values',
      body: `A function type such as \`(Int) -> Unit\` is a value, so you can store behavior in a variable or pass it into a function. \`Unit\` is Kotlin's "returns nothing" type. Lambdas are written in braces: \`{ i -> ... }\`.`,
      code: `fun repeat(n: Int, action: (Int) -> Unit) {
    for (i in 0 until n) action(i)
}`,
    },
    {
      title: 'A trailing lambda is the last argument',
      body: `When the last parameter is a function, its lambda can be written outside the parentheses - that is the trailing lambda. Inside a one-parameter lambda the parameter is \`it\`. Both forms are the same call.`,
      code: `repeat(3) { print(it) }        // trailing lambda
repeat(3, { i -> print(i) })   // the same call`,
    },
    {
      title: 'Extension functions add methods',
      body: `\`fun String.shout()\` looks like a member at the call site but is resolved statically, without subclassing or editing \`String\`. The receiver becomes a hidden first parameter, so inside the body you can use \`this\`. Extensions are the idiomatic way to add a helper to a type you do not own.`,
      code: `fun String.shout() = uppercase()
"hi".shout()   // "HI"`,
    },
    {
      title: 'fold carries an accumulator',
      body: `\`fold\` starts with an initial value and updates it once per element, returning the final accumulator. It is \`reduce\` with an explicit starting point, so an empty list still has a result. The accumulator type can differ from the element type, which is what makes it so general.`,
      code: `listOf(1, 2, 3).fold(0) { acc, n -> acc + n }      // 6
listOf(1, 2, 3).fold(0) { acc, n -> acc + n * n }  // 14`,
    },
    {
      title: 'Exhaustive when catches missing branches',
      body: `Over a sealed type, \`when\` is checked at compile time: adding a subtype breaks the build wherever a branch is missing, instead of failing at runtime. That is the main reason to model a fixed set of cases with \`sealed\` rather than an interface. An \`else\` branch disables the check, so leave it out when you want the failure.`,
      code: `when (shape) {
    is Circle -> ...
    is Square -> ...
}`,
    },
  ],
  'kotlin-concurrency': [
    {
      title: 'In this lesson',
      body: `Coroutines make waiting cheap and keep related work together. These cards cover suspending, starting parallel work, streaming values, sharing state safely and who owns the lifecycle.`,
    },
    {
      title: 'suspend pauses without blocking',
      body: `A \`suspend\` function can pause and resume without holding a thread. It can only be called from a coroutine or another suspend function - it does not pick a thread by itself. The compiler turns it into a state machine, so a paused call costs an object, not a blocked thread.`,
      code: `suspend fun load(): Int {
    delay(100)   // the thread is free meanwhile
    return 1
}`,
    },
    {
      title: 'async returns a Deferred',
      body: `\`async\` starts a computation and hands back a \`Deferred\`, a value that will arrive. \`await\` joins it, so work started in parallel is collected when needed. An exception inside \`async\` surfaces at \`await\`; \`launch\` reports it to the scope instead.`,
      code: `val a = async { 10 }
val b = async { 20 }
a.await() + b.await()   // 30`,
    },
    {
      title: 'Flow is cold and lazy',
      body: `A \`Flow\` is a cold stream: its chain runs once per collector, and nothing happens until \`collect\`. Each collection repeats the work, unlike a shared \`SharedFlow\`. Operators such as \`map\` and \`debounce\` describe the pipeline; the collector drives it.`,
      code: `val flow = flowOf(1, 2, 3).map { it * 2 }
flow.collect { print(it) }   // 246`,
    },
    {
      title: 'Shared state needs a Mutex or atomics',
      body: `Coroutines interleave at suspension points, so a read-modify-write on shared state can race. Guard it with a \`Mutex\` or use an atomic type; \`val\` only protects the reference, not what it points at. Even on a single thread the race is real, because another coroutine can run between the read and the write.`,
      code: `launch { mutex.withLock { counter++ } }
// or: counter.incrementAndGet()`,
    },
    {
      title: 'A scope owns its coroutines',
      body: `A coroutine scope owns its children: cancelling the scope cancels them all, and in a regular scope a failing child cancels its siblings. That relationship is structured concurrency - you never leak a background job by accident. \`coroutineScope { }\` waits for its children before returning, so \`launch\` inside it is tied to that lifetime.`,
      code: `coroutineScope {
    launch { work() }   // cancelled when the scope ends
}`,
    },
  ],
  'kotlin-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a Flow operator, a Map, a Channel, a timer. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'debounce waits for quiet',
      body: `Debouncing drops calls that arrive too soon after the previous one and acts only after a quiet period. Flow has it built in as \`debounce(ms)\`. It suits search boxes; throttle, which allows one call per interval, suits scroll handlers.`,
      code: `flow.debounce(300)   // emits after 300 ms with no new value`,
    },
    {
      title: 'Count with a map and a default',
      body: `A frequency map reads the current count (0 when the key is absent), adds one and stores it back. \`getOrDefault(key, 0)\` supplies the zero for the first occurrence. \`groupingBy { ... }.eachCount()\` is the standard-library shortcut.`,
      code: `counts[word] = counts.getOrDefault(word, 0) + 1`,
    },
    {
      title: 'A Channel is a suspending queue',
      body: `\`Channel\` passes values between coroutines: \`send\` waits while the buffer is full and \`receive\` waits while it is empty. That waiting is exactly producer-consumer backpressure. Unlike a \`MutableList\`, it is safe across coroutines and suspends instead of spinning.`,
      code: `val ch = Channel<Int>(capacity = 10)
ch.send(1)     // suspends when full
ch.receive()   // suspends when empty`,
    },
    {
      title: 'Backoff grows the delay',
      body: `Retrying immediately usually fails again, so the delay grows with each attempt - here linearly, \`100 * (attempt + 1)\`. Production code usually doubles it with a cap and adds jitter. The cap bounds the worst-case wait and jitter stops many clients retrying in lockstep.`,
      code: `repeat(times) { attempt ->
    Thread.sleep(100L * (attempt + 1))
}`,
    },
  ],
  'kotlin-strings': [
    {
      title: 'In this lesson',
      body: `Kotlin strings are immutable UTF-16 sequences, so templates, slicing and Unicode length follow the JVM's rules. These cards cover measuring, building and comparing text without surprises.`,
    },
    {
      title: 'length counts UTF-16 code units',
      body: `A Kotlin String is an immutable sequence of UTF-16 code units. An emoji outside the basic plane takes a surrogate pair, so \`length\` is 2 while \`codePointCount\` is 1. Grapheme clusters - what a human calls one character - can be even longer.`,
      code: `val s = "😀"
s.length                     // 2
s.codePointCount(0, s.length) // 1`,
    },
    {
      title: 'Templates: $name or ${expr}',
      body: `\`$name\` embeds a simple variable; \`\${expression}\` evaluates any expression. Prefix a dollar with a backslash to print it literally. Raw strings with triple quotes avoid escaping backslashes but still interpolate.`,
      code: `val name = "ada"
println("hi $name, \${name.length}")   // hi ada, 3`,
    },
    {
      title: 'String operations return new strings',
      body: `Strings never change in place: \`trim\`, \`split\`, \`map\` and \`uppercase\` each produce a new value. Printing a list joins its items with commas. Chaining is therefore the natural style - each step returns a fresh string or list.`,
      code: `val csv = " ada, linus , grace "
csv.trim().split(",").map { it.trim().uppercase() }
// [ADA, LINUS, GRACE]`,
    },
    {
      title: '== compares contents, === identity',
      body: `\`==\` calls \`equals\`, so it compares text; \`===\` asks whether both sides are the same object. Two equal strings built at runtime are different objects. Literals may be interned, but never rely on it - use \`==\` for content.`,
      code: `val a = "ab"
val b = String(charArrayOf('a', 'b'))
a == b    // true: same contents
a === b   // false: different objects`,
    },
  ],
  'kotlin-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards cover the built-ins' real performance, how to combine two lists, and the identity rules behind a lookup that surprisingly misses.`,
    },
    {
      title: 'HashSet: unique values, fast lookup',
      body: `A \`HashSet\` stores each value once and answers \`in\` in average O(1), which is exactly what you want for deduplication and membership. Order is not preserved - \`LinkedHashSet\` keeps insertion order at a small cost. Adding a duplicate is a no-op.`,
      code: `val seen = HashSet<Int>()
seen.add(1); seen.add(1)   // one element
1 in seen                 // O(1) average`,
    },
    {
      title: 'Know the cost of each operation',
      body: `\`ArrayList\` indexes in O(1). \`HashMap\` lookup is average O(1) but degrades to O(n) when many keys collide. \`LinkedList\` indexing walks nodes, O(n). Choose the structure for the operation you do most.`,
      code: `arrayList[0]   // O(1)
hashMap[key]   // average O(1), worst O(n)
linkedList[0]  // O(n)`,
    },
    {
      title: 'zip pairs by index',
      body: `\`zip\` combines two lists into a list of pairs, matching elements by position. It stops at the shorter list, so extra elements are dropped. \`unzip\` does the reverse, and \`zipWithNext\` pairs neighbors instead.`,
      code: `names.zip(ages)   // [(Ada, 36), (Linus, 54)]`,
    },
    {
      title: 'Read-only is a compile-time view',
      body: `A \`List\` may really be a mutable list underneath, so casting to \`MutableList\` compiles - but \`listOf\` is fixed-size and \`add\` throws at runtime. \`toMutableList()\` makes a real copy. The read-only interface is a promise to callers, not a guarantee about the object.`,
      code: `val ro = listOf(1, 2, 3)
val m = ro as MutableList<Int>   // compiles
m.add(4)                        // throws: fixed-size
val copy = ro.toMutableList()    // this one works`,
    },
  ],
  'kotlin-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is broad, but a few corners carry most day-to-day work - and each has a sharp edge worth knowing before it bites. These cards cover arithmetic, file I/O, JSON and regex.`,
    },
    {
      title: 'Integer division truncates toward zero',
      body: `JVM division drops the fraction toward zero, and the remainder keeps the dividend's sign. Python floors instead, so results differ for negatives. If you need floor division in Kotlin, use \`Math.floorDiv\`.`,
      code: `val a = -7
a / 2   // -3
a % 2   // -1: sign of the dividend`,
    },
    {
      title: 'readText reads a whole file',
      body: `\`readText\` returns the entire file as one String; \`readLines\` returns a list of lines and \`readBytes\` the raw bytes. \`readln\` reads from standard input. All of them throw on a missing file, so wrap the call when the path is not guaranteed.`,
      code: `File("data.txt").readText()    // whole file
File("data.txt").readLines()   // List<String>`,
    },
    {
      title: 'JSON comes from kotlinx.serialization',
      body: `The Kotlin standard library has no JSON parser. \`kotlinx.serialization\` is the first-party choice: mark a class serializable and encode or decode it. Gson and Jackson are common JVM alternatives, but none of them live in the stdlib.`,
      code: `@Serializable data class User(val name: String)
Json.encodeToString(User("Ada"))   // {"name":"Ada"}`,
    },
    {
      title: 'Regex.findAll finds every match',
      body: `\`findAll\` returns each match of a pattern, which you can map to values and then aggregate. \`Regex\` compiles the pattern once, so reuse it instead of building it in a loop. \`find\` returns only the first match, and \`containsMatchIn\` answers yes or no.`,
      code: `val text = "a1 b22 c333"
Regex("""\\d+""").findAll(text).map { it.value.toInt() }.sum()
// 1 + 22 + 333 = 356`,
    },
  ],
};
