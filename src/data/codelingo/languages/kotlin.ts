/**
 * CodeLingo Kotlin course: eleven units from an overview to machine coding.
 *
 * Each unit groups lessons of four multiple-choice challenges; half ask about a
 * short snippet (`select`) and half are concept prompts (`assist`).
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const KOTLIN_UNITS: CodeLingoUnit[] = [
  {
    id: 'kotlin-overview',
    title: 'Kotlin Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'kotlin-overview',
        title: 'What Kotlin is',
        challenges: [
          {
            id: 'kotlin-overview:1',
            type: 'assist',
            question: 'Where can Kotlin code run?',
            options: [
              { id: 'a', text: 'Only in Android apps' },
              { id: 'b', text: 'Only on the Java virtual machine' },
              { id: 'c', text: 'On the JVM, in JavaScript engines, and as native binaries' },
              { id: 'd', text: 'Only in web browsers' },
            ],
            correctOption: 'c',
            explanation:
              'The Kotlin compiler has several backends: JVM bytecode for Android and servers, JavaScript for browsers and Node.js, and native machine code for desktop, iOS and embedded targets.',
          },
          {
            id: 'kotlin-overview:2',
            type: 'select',
            question: 'How is Kotlin typed?',
            options: [
              { id: 'a', text: 'Dynamically: types are checked at runtime' },
              { id: 'b', text: 'Statically, with type inference and nullability in the type system' },
              { id: 'c', text: 'Untyped: every value is a string' },
              { id: 'd', text: 'Only the IDE checks types' },
            ],
            correctOption: 'b',
            explanation:
              'The compiler knows the type of every expression, but you can omit annotations when it can infer them. Nullability is part of the type: String is non-null and String? may hold null.',
          },
          {
            id: 'kotlin-overview:3',
            type: 'select',
            question: 'On the JVM, how does Kotlin code execute?',
            options: [
              { id: 'a', text: 'It is interpreted line by line, like a shell script' },
              { id: 'b', text: 'It is compiled to JVM bytecode and the JVM runs it with garbage-collected memory' },
              { id: 'c', text: 'The Kotlin compiler turns it straight into machine code' },
              { id: 'd', text: 'It runs inside the JavaScript engine' },
            ],
            correctOption: 'b',
            explanation:
              'kotlinc emits .class bytecode, the JVM just-in-time compiles the hot paths, objects live on the heap, and the garbage collector reclaims anything unreachable.',
          },
          {
            id: 'kotlin-overview:4',
            type: 'assist',
            question: 'Which feature is Kotlin\u2019s distinctive approach to concurrency?',
            options: [
              { id: 'a', text: 'Raw threads only' },
              { id: 'b', text: 'Callbacks registered on an event loop' },
              { id: 'c', text: 'Suspending functions and structured coroutines' },
              { id: 'd', text: 'Synchronized blocks only' },
            ],
            correctOption: 'c',
            explanation:
              'suspend functions pause without blocking a thread, and a coroutine scope keeps child jobs structured: they are cancelled together when the scope ends.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-basics',
    title: 'Kotlin Basics',
    description: 'Null safety, val versus var and the type distinctions that shape every Kotlin file.',
    color: '#58cc02',
    lessons: [
      {
        id: 'kotlin-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'kotlin-basics:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val name: String? = null
println(name?.length)`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: 'NullPointerException', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'b',
            explanation: '?. calls length only when name is non-null; otherwise the whole expression evaluates to null and nothing is dereferenced.',
          },
          {
            id: 'kotlin-basics:2',
            type: 'assist',
            question: 'What does val guarantee compared with var?',
            options: [
              { id: 'a', text: 'The reference cannot be reassigned' },
              { id: 'b', text: 'The value is a compile-time constant' },
              { id: 'c', text: 'The value is thread-local' },
              { id: 'd', text: 'var is deprecated' },
            ],
            correctOption: 'a',
            explanation: 'val makes the binding read-only while var allows reassignment; a val can still point at a mutable object, and const val is the compile-time constant form.',
          },
          {
            id: 'kotlin-basics:3',
            type: 'select',
            question: 'What exception does divide(4, 0) throw?',
            code: `fun divide(a: Int, b: Int): Int {
  require(b != 0) { "division by zero" }
  return a / b
}`,
            options: [
              { id: 'a', text: 'ArithmeticException', mono: true },
              { id: 'b', text: 'IllegalArgumentException', mono: true },
              { id: 'c', text: 'NullPointerException', mono: true },
              { id: 'd', text: 'IllegalStateException', mono: true },
            ],
            correctOption: 'b',
            explanation: 'require throws IllegalArgumentException when its condition is false, and the guard runs before the division that would otherwise throw ArithmeticException.',
          },
          {
            id: 'kotlin-basics:4',
            type: 'assist',
            question: 'Why does Kotlin distinguish List<String> from MutableList<String>?',
            options: [
              { id: 'a', text: 'It makes lists thread-safe' },
              { id: 'b', text: 'Mutable lists are faster' },
              { id: 'c', text: 'The type says whether callers may mutate the collection' },
              { id: 'd', text: 'Lists cannot be iterated' },
            ],
            correctOption: 'c',
            explanation: 'The read-only interface exposes no add or remove, so a function taking List promises not to mutate it while MutableList opts into mutation.',
          },
        ],
      },
      {
        id: 'kotlin-fundamentals-functions',
        title: 'Functions & scope',
        challenges: [
          {
            id: 'kotlin-fundamentals-functions:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `fun greet(name: String = "world") = "hi $name"
println(greet())`,
            options: [
              { id: 'a', text: 'hi world', mono: true },
              { id: 'b', text: 'hi', mono: true },
              { id: 'c', text: 'hi null', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The default value is used when the argument is omitted, so name is "world" and the template prints hi world.',
          },
          {
            id: 'kotlin-fundamentals-functions:2',
            type: 'assist',
            question: 'For `fun box(width: Int, height: Int)`, which call is valid?',
            options: [
              { id: 'a', text: 'box(height = 2, width = 1)' },
              { id: 'b', text: 'box(width = 1)' },
              { id: 'c', text: 'box(1, 2, 3)' },
              { id: 'd', text: 'box(1, width = 2)' },
            ],
            correctOption: 'a',
            explanation: 'Named arguments may be written in any order, but every parameter still needs a value: box(1, width = 2) passes width twice, and the other calls are missing arguments.',
          },
          {
            id: 'kotlin-fundamentals-functions:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `fun outer(): Int {
  val x = 2
  fun inner() = x * 3
  return inner()
}
println(outer())`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '6', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'c',
            explanation: 'A local function sees the local variables of the function that declares it, so inner can read x and returns 6.',
          },
          {
            id: 'kotlin-fundamentals-functions:4',
            type: 'assist',
            question: 'What is the return type of `fun max(a: Int, b: Int) = if (a > b) a else b`?',
            options: [
              { id: 'a', text: 'Unit' },
              { id: 'b', text: 'Int, inferred from the expression' },
              { id: 'c', text: 'Any' },
              { id: 'd', text: 'It must be declared; the code does not compile' },
            ],
            correctOption: 'b',
            explanation: 'An expression body returns the value of the expression, and the compiler infers Int; you can still write the type explicitly as : Int if you want it documented.',
          },
        ],
      },
      {
        id: 'kotlin-fundamentals-conversions',
        title: 'Type conversion',
        challenges: [
          {
            id: 'kotlin-fundamentals-conversions:1',
            type: 'select',
            question: 'What happens here?',
            code: `val i = 1
val l: Long = i`,
            options: [
              { id: 'a', text: 'l is 1L: Int widens to Long automatically' },
              { id: 'b', text: 'Compile error: Int is not Long' },
              { id: 'c', text: 'l overflows to -1L' },
              { id: 'd', text: 'It throws ClassCastException at runtime' },
            ],
            correctOption: 'b',
            explanation: 'Kotlin does no implicit numeric widening: write i.toLong(). A literal works (val l: Long = 1) because the compiler types the constant directly.',
          },
          {
            id: 'kotlin-fundamentals-conversions:2',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val n = 7
println(n / 2)
println(n / 2.0)`,
            options: [
              { id: 'a', text: '3.5 then 3.5', mono: true },
              { id: 'b', text: '3 then 3.5', mono: true },
              { id: 'c', text: '3 then 3', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Int / Int is integer division, so 7 / 2 is 3; the 2.0 makes the second division Double, giving 3.5. Convert with toDouble() when you need the fraction.',
          },
          {
            id: 'kotlin-fundamentals-conversions:3',
            type: 'assist',
            question: 'You read a number from user input that might be malformed. Which call returns null instead of throwing?',
            options: [
              { id: 'a', text: 'text.toInt()', mono: true },
              { id: 'b', text: 'text.toIntOrNull()', mono: true },
              { id: 'c', text: 'text as Int', mono: true },
              { id: 'd', text: 'Integer.parseInt(text)', mono: true },
            ],
            correctOption: 'b',
            explanation: 'toInt throws NumberFormatException on bad input, toIntOrNull returns null, the unsafe cast fails at runtime, and parseInt also throws.',
          },
          {
            id: 'kotlin-fundamentals-conversions:4',
            type: 'assist',
            question: 'What does `(2.9).toInt()` return?',
            options: [
              { id: 'a', text: '2' },
              { id: 'b', text: '3' },
              { id: 'c', text: '2.9' },
              { id: 'd', text: 'It throws' },
            ],
            correctOption: 'a',
            explanation: 'toInt truncates toward zero rather than rounding; use roundToInt() for 3, or floor/ceil when the direction matters.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-types',
    title: 'Kotlin Types & Access',
    description: 'JVM-backed basic types, numeric limits and module-aware visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'kotlin-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'kotlin-primitive-types:1',
            type: 'select',
            question: 'Which Kotlin type is 64-bit?',
            options: [
              { id: 'a', text: 'Int', mono: true },
              { id: 'b', text: 'Long', mono: true },
              { id: 'c', text: 'Short', mono: true },
              { id: 'd', text: 'Float', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Byte is 8, Short 16, Int 32, Long 64; Float is 32 and Double 64.',
          },
          {
            id: 'kotlin-primitive-types:2',
            type: 'assist',
            question: 'What is Int.MAX_VALUE?',
            options: [
              { id: 'a', text: '2^15 - 1' },
              { id: 'b', text: '2^31 - 1' },
              { id: 'c', text: '2^63 - 1' },
              { id: 'd', text: '2^32 - 1' },
            ],
            correctOption: 'b',
            explanation:
              'Int is a 32-bit signed type: 2147483647. Long.MAX_VALUE is 2^63 - 1.',
          },
          {
            id: 'kotlin-primitive-types:3',
            type: 'select',
            question: 'What happens on Int overflow in Kotlin?',
            options: [
              { id: 'a', text: 'It throws ArithmeticException' },
              { id: 'b', text: 'It wraps silently' },
              { id: 'c', text: 'It promotes to Long' },
              { id: 'd', text: 'It saturates' },
            ],
            correctOption: 'b',
            explanation:
              'JVM arithmetic wraps in two-complement. Use Math.addExact or widen to Long when overflow matters.',
          },
          {
            id: 'kotlin-primitive-types:4',
            type: 'assist',
            question: 'Which of these is NOT a Kotlin basic type?',
            options: [
              { id: 'a', text: 'Boolean', mono: true },
              { id: 'b', text: 'Char', mono: true },
              { id: 'c', text: 'String', mono: true },
              { id: 'd', text: 'Double', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'String is a class. The basic types map to JVM primitives when non-null; Int? boxes to java.lang.Integer instead.',
          },
        ],
      },
      {
        id: 'kotlin-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'kotlin-access-modifiers:1',
            type: 'select',
            question: 'What is the default visibility in Kotlin?',
            options: [
              { id: 'a', text: 'private' },
              { id: 'b', text: 'internal' },
              { id: 'c', text: 'protected' },
              { id: 'd', text: 'public' },
            ],
            correctOption: 'd',
            explanation:
              'Declarations are public unless marked otherwise - the opposite default of C# members.',
          },
          {
            id: 'kotlin-access-modifiers:2',
            type: 'assist',
            question: 'What does internal mean?',
            options: [
              { id: 'a', text: 'Same class' },
              { id: 'b', text: 'Same module' },
              { id: 'c', text: 'Same package' },
              { id: 'd', text: 'Subclasses only' },
            ],
            correctOption: 'b',
            explanation:
              'A module is a compilation unit such as one Gradle source set. internal is invisible to other modules even in the same package.',
          },
          {
            id: 'kotlin-access-modifiers:3',
            type: 'select',
            question: 'What does private mean for a top-level declaration?',
            options: [
              { id: 'a', text: 'Visible in the file' },
              { id: 'b', text: 'Visible in the module' },
              { id: 'c', text: 'Visible in the package' },
              { id: 'd', text: 'Visible in the class' },
            ],
            correctOption: 'a',
            explanation:
              'At top level, private is file-scoped. Inside a class it is class-scoped (including members of the same class).',
          },
          {
            id: 'kotlin-access-modifiers:4',
            type: 'assist',
            question: 'Is Kotlin protected visible from the same package, like Java?',
            options: [
              { id: 'a', text: 'Yes' },
              { id: 'b', text: 'No, only from subclasses' },
            ],
            correctOption: 'b',
            explanation:
              'Kotlin has no package-private visibility at all, and protected is subclass-only - unlike Java.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-control',
    title: 'Kotlin Control Flow',
    description: 'Expressions, branches, loops and the when/try forms that replace statements.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'kotlin-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'kotlin-control:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `fun grade(score: Int) = when {
  score >= 90 -> "A"
  score >= 80 -> "B"
  else -> "C"
}
println(grade(85))`,
            options: [
              { id: 'a', text: 'B', mono: true },
              { id: 'b', text: 'A', mono: true },
              { id: 'c', text: 'C', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'when tests branches top to bottom: 85 fails the 90 test but satisfies 80, so B prints.',
          },
          {
            id: 'kotlin-control:2',
            type: 'assist',
            question: 'How does Kotlin treat if?',
            options: [
              { id: 'a', text: 'As a statement only' },
              { id: 'b', text: 'As an expression that returns a value' },
              { id: 'c', text: 'As a macro' },
              { id: 'd', text: 'As a loop' },
            ],
            correctOption: 'b',
            explanation: 'if and when are expressions, so val max = if (a > b) a else b works; an if without else is only allowed when its value is unused.',
          },
          {
            id: 'kotlin-control:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val result = runCatching { "12".toInt() + 1 }
println(result.getOrNull())`,
            options: [
              { id: 'a', text: '12', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: '13', mono: true },
              { id: 'd', text: 'Failure(...)', mono: true },
            ],
            correctOption: 'c',
            explanation: 'runCatching wraps the block\u2019s value in Success, and getOrNull unwraps it, returning null only if the block threw.',
          },
          {
            id: 'kotlin-control:4',
            type: 'assist',
            question: 'Which Kotlin construct is designed for a finite state machine over a sealed class hierarchy?',
            options: [
              { id: 'a', text: 'A while loop with a flag' },
              { id: 'b', text: 'try/catch' },
              { id: 'c', text: 'A labeled break' },
              { id: 'd', text: 'when over the sealed subtypes' },
            ],
            correctOption: 'd',
            explanation: 'when over a sealed type is checked for exhaustiveness, so adding a subtype becomes a compile error until every branch handles it.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-collections',
    title: 'Kotlin Collections',
    description: 'Lists, maps and sets plus the standard operations that replace hand-written loops.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'kotlin-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'kotlin-collections:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val nums = listOf(3, 1, 2)
println(nums.sorted())`,
            options: [
              { id: 'a', text: '[1, 2, 3]', mono: true },
              { id: 'b', text: '[3, 1, 2]', mono: true },
              { id: 'c', text: '[3, 2, 1]', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'sorted() returns a new ordered list and leaves nums untouched; sort() would need a MutableList.',
          },
          {
            id: 'kotlin-collections:2',
            type: 'assist',
            question: 'Which operation keeps only the elements matching a predicate?',
            options: [
              { id: 'a', text: 'map', mono: true },
              { id: 'b', text: 'flatMap', mono: true },
              { id: 'c', text: 'fold', mono: true },
              { id: 'd', text: 'filter', mono: true },
            ],
            correctOption: 'd',
            explanation: 'filter returns the elements whose predicate is true, while map transforms each element and fold accumulates them into one result.',
          },
          {
            id: 'kotlin-collections:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val words = listOf("a", "bb", "ccc")
val byLength = words.groupBy { it.length }
println(byLength[2])`,
            options: [
              { id: 'a', text: 'bb', mono: true },
              { id: 'b', text: '[bb]', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'null', mono: true },
            ],
            correctOption: 'b',
            explanation: 'groupBy maps each key to the list of matching elements, so key 2 holds the single-element list [bb].',
          },
          {
            id: 'kotlin-collections:4',
            type: 'assist',
            question: 'You read a key from a Map<String, Int> that may be missing. Which call returns a default instead of null?',
            options: [
              { id: 'a', text: 'map[key]!!', mono: true },
              { id: 'b', text: 'map.getValue(key)', mono: true },
              { id: 'c', text: 'map.getOrDefault(key, 0)', mono: true },
              { id: 'd', text: 'map.keys.first()', mono: true },
            ],
            correctOption: 'c',
            explanation: 'getOrDefault returns the fallback when the key is absent, while !! throws on null and getValue throws NoSuchElementException.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-oop',
    title: 'Kotlin OOP',
    description: 'Data classes, sealed hierarchies and interface-based design in Kotlin.',
    color: '#ff9600',
    lessons: [
      {
        id: 'kotlin-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'kotlin-oop:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `data class User(val name: String, val age: Int)
val u = User("Ada", 36)
println(u.copy(age = 37))`,
            options: [
              { id: 'a', text: 'User(name=Ada, age=37)', mono: true },
              { id: 'b', text: '37', mono: true },
              { id: 'c', text: 'User(name=Ada, age=36)', mono: true },
              { id: 'd', text: 'compile error: data classes are immutable', mono: true },
            ],
            correctOption: 'a',
            explanation: 'copy builds a new instance with the named property replaced and the rest carried over, and the generated toString prints the components.',
          },
          {
            id: 'kotlin-oop:2',
            type: 'assist',
            question: 'What is a Kotlin sealed class for?',
            options: [
              { id: 'a', text: 'Preventing all subclassing' },
              { id: 'b', text: 'Making the class thread-safe' },
              { id: 'c', text: 'Restricting subclasses to a known set, usually in the same module' },
              { id: 'd', text: 'Making fields private' },
            ],
            correctOption: 'c',
            explanation: 'A sealed hierarchy is closed, which lets when be exhaustive; final would prevent subclassing entirely rather than listing the allowed subtypes.',
          },
          {
            id: 'kotlin-oop:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `open class Animal {
  open fun sound() = "..."
}
class Dog : Animal() {
  override fun sound() = "woof"
}
val a: Animal = Dog()
println(a.sound())`,
            options: [
              { id: 'a', text: '...', mono: true },
              { id: 'b', text: 'compile error', mono: true },
              { id: 'c', text: 'Animal', mono: true },
              { id: 'd', text: 'woof', mono: true },
            ],
            correctOption: 'd',
            explanation: 'sound is open and overridden, and member calls dispatch on the object\u2019s runtime type, so the Dog implementation runs through an Animal reference.',
          },
          {
            id: 'kotlin-oop:4',
            type: 'assist',
            question: 'Kotlin has no implements keyword. How does a class fulfill an interface?',
            options: [
              { id: 'a', text: 'With extends only' },
              { id: 'b', text: 'By listing it after the class name with :' },
              { id: 'c', text: 'With an annotation' },
              { id: 'd', text: 'Interfaces cannot be implemented' },
            ],
            correctOption: 'b',
            explanation: 'class Foo : Bar, Baz() lists interfaces after the colon, along with at most one superclass constructor.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-functional',
    title: 'Kotlin Functional',
    description: 'Lambdas, higher-order functions and treating transformations as values.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'kotlin-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'kotlin-functional:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `fun repeat(n: Int, action: (Int) -> Unit) {
  for (i in 0 until n) action(i)
}
repeat(3) { print(it) }`,
            options: [
              { id: 'a', text: '123', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'compile error', mono: true },
              { id: 'd', text: '012', mono: true },
            ],
            correctOption: 'd',
            explanation: 'The trailing lambda is passed as action, and it receives each index from 0 until 3, printing 0, 1 and 2.',
          },
          {
            id: 'kotlin-functional:2',
            type: 'assist',
            question: 'Which Kotlin feature adds a method to String without subclassing or editing its source?',
            options: [
              { id: 'a', text: 'A data class' },
              { id: 'b', text: 'A sealed interface' },
              { id: 'c', text: 'An extension function' },
              { id: 'd', text: 'A companion object' },
            ],
            correctOption: 'c',
            explanation: 'An extension such as fun String.shout() = uppercase() looks like a member at the call site and is resolved statically, without changing String itself.',
          },
          {
            id: 'kotlin-functional:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val nums = listOf(1, 2, 3, 4)
val result = nums.fold(0) { acc, n -> acc + n * n }
println(result)`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '30', mono: true },
              { id: 'c', text: '20', mono: true },
              { id: 'd', text: '16', mono: true },
            ],
            correctOption: 'b',
            explanation: 'fold starts the accumulator at 0 and adds each square: 1 + 4 + 9 + 16 = 30.',
          },
          {
            id: 'kotlin-functional:4',
            type: 'assist',
            question: 'What does an exhaustive when over a sealed class give you?',
            options: [
              { id: 'a', text: 'Faster runtime' },
              { id: 'b', text: 'Automatic null checks' },
              { id: 'c', text: 'It avoids pattern matching' },
              { id: 'd', text: 'The compiler flags a branch you forgot to handle' },
            ],
            correctOption: 'd',
            explanation: 'Exhaustiveness is checked at compile time, so a new subtype breaks the build where a branch is missing instead of failing at runtime.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-concurrency',
    title: 'Kotlin Concurrency',
    description: 'Coroutines, structured concurrency and the suspending primitives behind safe sharing.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'kotlin-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'kotlin-concurrency:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `runBlocking {
  val a = async { 10 }
  val b = async { 20 }
  println(a.await() + b.await())
}`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '30', mono: true },
              { id: 'c', text: '20', mono: true },
              { id: 'd', text: 'deadlock', mono: true },
            ],
            correctOption: 'b',
            explanation: 'async starts both computations and await joins each result, so the printed sum is 30.',
          },
          {
            id: 'kotlin-concurrency:2',
            type: 'assist',
            question: 'What does suspend do to a Kotlin function?',
            options: [
              { id: 'a', text: 'Makes it run on a new thread' },
              { id: 'b', text: 'Makes it blocking' },
              { id: 'c', text: 'Marks it callable only from a coroutine or another suspend function' },
              { id: 'd', text: 'Makes it synchronized' },
            ],
            correctOption: 'c',
            explanation: 'A suspend function can pause without blocking a thread, but it needs a coroutine context to run; it does not pick a thread by itself.',
          },
          {
            id: 'kotlin-concurrency:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val flow = flowOf(1, 2, 3).map { it * 2 }
runBlocking { flow.collect { print(it) } }`,
            options: [
              { id: 'a', text: '123', mono: true },
              { id: 'b', text: '24', mono: true },
              { id: 'c', text: 'compile error', mono: true },
              { id: 'd', text: '246', mono: true },
            ],
            correctOption: 'd',
            explanation: 'Flow is lazy and cold: map runs for each collected value, so the collector receives 2, 4 and 6.',
          },
          {
            id: 'kotlin-concurrency:4',
            type: 'assist',
            question: 'Many launch blocks update a shared counter. Which fix is idiomatic?',
            options: [
              { id: 'a', text: 'Protect it with a Mutex or use an atomic' },
              { id: 'b', text: 'Call Thread.sleep' },
              { id: 'c', text: 'Mark the variable val' },
              { id: 'd', text: 'Use a var and hope' },
            ],
            correctOption: 'a',
            explanation: 'Coroutines interleave at suspension points, so the read-modify-write needs mutual exclusion (Mutex.withLock) or an atomic type; val only fixes the reference.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-machine-coding',
    title: 'Kotlin Machine Coding',
    description: 'Choosing Kotlin types and APIs for caches, queues, retries and parsers.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'kotlin-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'kotlin-machine-coding:1',
            type: 'assist',
            question: 'You implement debounce with coroutines. Which pairing does the job?',
            options: [
              { id: 'a', text: 'Flow with debounce(300)', mono: true },
              { id: 'b', text: 'delay inside map', mono: true },
              { id: 'c', text: 'Mutex', mono: true },
              { id: 'd', text: 'Channel with unlimited capacity', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Flow\u2019s debounce operator drops values that arrive within the window and emits only after a quiet period; a Mutex serializes access but delays nothing.',
          },
          {
            id: 'kotlin-machine-coding:2',
            type: 'select',
            question: 'What does this loop build?',
            code: `val counts = mutableMapOf<String, Int>()
for (word in words) {
  counts[word] = counts.getOrDefault(word, 0) + 1
}`,
            options: [
              { id: 'a', text: 'A set of unique words' },
              { id: 'b', text: 'A word-to-frequency map' },
              { id: 'c', text: 'A sorted list of words' },
              { id: 'd', text: 'The longest word' },
            ],
            correctOption: 'b',
            explanation: 'Each iteration reads the current count (0 when absent) and stores it plus one, ending with a frequency for every word.',
          },
          {
            id: 'kotlin-machine-coding:3',
            type: 'assist',
            question: 'You need a bounded queue where producers suspend when it is full. Which Kotlin primitive fits?',
            options: [
              { id: 'a', text: 'CompletableFuture', mono: true },
              { id: 'b', text: 'MutableList', mono: true },
              { id: 'c', text: 'Channel(capacity = 10)', mono: true },
              { id: 'd', text: 'A synchronized block' },
            ],
            correctOption: 'c',
            explanation: 'A Channel is a suspending queue: send waits when the buffer is full and receive waits when it is empty, which is exactly producer-consumer backpressure.',
          },
          {
            id: 'kotlin-machine-coding:4',
            type: 'select',
            question: 'After the second failed attempt, how long does this helper sleep?',
            code: `fun retry(times: Int, block: () -> Int): Int {
  repeat(times) { attempt ->
    runCatching(block).onSuccess { return it }
    Thread.sleep(100L * (attempt + 1))
  }
  error("retries exhausted")
}`,
            options: [
              { id: 'a', text: '0 ms' },
              { id: 'b', text: '100 ms' },
              { id: 'c', text: '300 ms' },
              { id: 'd', text: '200 ms' },
            ],
            correctOption: 'd',
            explanation: 'attempt is 1 on the second failure, so the delay is 100 * (1 + 1) = 200 ms: a simple linear backoff.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-strings',
    title: 'Kotlin Strings & text',
    description: 'Kotlin strings are immutable UTF-16 sequences, so templates, slicing and Unicode length follow the JVM rules.',
    color: '#ffc800',
    lessons: [
      {
        id: 'kotlin-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'kotlin-strings:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val s = "😀"
println(s.length)
println(s.codePointCount(0, s.length))`,
            options: [
              { id: 'a', text: '2 1', mono: true },
              { id: 'b', text: '1 4', mono: true },
              { id: 'c', text: '1 1', mono: true },
              { id: 'd', text: '4 2', mono: true },
            ],
            correctOption: 'a',
            explanation: 'On the JVM a Kotlin String is an immutable sequence of UTF-16 code units: the emoji is one code point made of a surrogate pair, so length is 2 while codePointCount is 1.',
          },
          {
            id: 'kotlin-strings:2',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val csv = " ada, linus , grace "
println(csv.trim().split(",").map { it.trim().uppercase() })`,
            options: [
              { id: 'a', text: '[ADA, LINUS, GRACE]', mono: true },
              { id: 'b', text: '[ada, linus, grace]', mono: true },
              { id: 'c', text: '[ADA,LINUS,GRACE]', mono: true },
              { id: 'd', text: '[ ada, linus , grace ]', mono: true },
            ],
            correctOption: 'a',
            explanation: 'trim removes the outer spaces, split returns a List<String>, and map trims and uppercases each element; printing a List joins it with ", ".',
          },
          {
            id: 'kotlin-strings:3',
            type: 'assist',
            question: 'In a Kotlin string template, which form embeds an arbitrary expression?',
            options: [
              { id: 'a', text: '$expr', mono: true },
              { id: 'b', text: '${expr}', mono: true },
              { id: 'c', text: '%(expr)', mono: true },
              { id: 'd', text: '{{ expr }}', mono: true },
            ],
            correctOption: 'b',
            explanation: '$name only embeds a simple identifier, while ${...} evaluates any expression; use \\$ for a literal dollar and raw strings to avoid escaping backslashes.',
          },
          {
            id: 'kotlin-strings:4',
            type: 'assist',
            question: 'For two strings with identical text, `a == b` is true but `a === b` can be false. Why?',
            options: [
              { id: 'a', text: '== compares references and === compares contents' },
              { id: 'b', text: '== calls equals (contents) and === compares reference identity' },
              { id: 'c', text: '=== only works on primitives' },
              { id: 'd', text: 'Strings are never interned' },
            ],
            correctOption: 'b',
            explanation: 'Kotlin == is structural equality via equals, while === checks that both sides are the same object; literals may be interned, but a string built at runtime is a different instance.',
          },
        ],
      },
    ],
  },
  {
    id: 'kotlin-stdlib',
    title: 'Kotlin Standard library',
    description: 'Read-only versus mutable collections, complexity guarantees and the math, I/O, regex and serialization helpers around them.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'kotlin-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'kotlin-collections-framework:1',
            type: 'assist',
            question: 'You need unique values with fast membership tests and no ordering requirement. Which Kotlin type fits best?',
            options: [
              { id: 'a', text: 'ArrayList', mono: true },
              { id: 'b', text: 'HashSet', mono: true },
              { id: 'c', text: 'ArrayDeque', mono: true },
              { id: 'd', text: 'HashMap', mono: true },
            ],
            correctOption: 'b',
            explanation: 'HashSet stores unique elements by hash, so contains is average O(1); ArrayList scans O(n), ArrayDeque is for ends, and HashMap holds key-value pairs.',
          },
          {
            id: 'kotlin-collections-framework:2',
            type: 'assist',
            question: 'Which statement about Kotlin/JVM collection complexity is correct?',
            options: [
              { id: 'a', text: 'ArrayList get is O(1), and HashMap get is average O(1) but worst-case O(n)' },
              { id: 'b', text: 'HashMap get is always O(1), even with collisions' },
              { id: 'c', text: 'LinkedList get is O(1)' },
              { id: 'd', text: 'HashSet preserves insertion order' },
            ],
            correctOption: 'a',
            explanation: 'An array-backed list indexes in constant time, while a hash map degrades to scanning one bucket when many keys collide; LinkedList get walks nodes and HashSet makes no order promise (LinkedHashSet does).',
          },
          {
            id: 'kotlin-collections-framework:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val names = listOf("Ada", "Linus")
val ages = listOf(36, 54)
println(names.zip(ages))`,
            options: [
              { id: 'a', text: '[(Ada, 36), (Linus, 54)]', mono: true },
              { id: 'b', text: '[Ada, Linus, 36, 54]', mono: true },
              { id: 'c', text: '{Ada=36, Linus=54}', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'zip pairs elements by index into List<Pair<String, Int>>, and a Pair prints as (first, second) inside the list.',
          },
          {
            id: 'kotlin-collections-framework:4',
            type: 'select',
            question: 'Why does the last line throw at runtime?',
            code: `val readOnly = listOf(1, 2, 3)
val mutable = readOnly as MutableList<Int>
mutable.add(4)`,
            options: [
              { id: 'a', text: 'listOf returns a fixed-size list, so add throws UnsupportedOperationException' },
              { id: 'b', text: 'The cast itself throws ClassCastException' },
              { id: 'c', text: 'It does not throw; it prints [1, 2, 3, 4]' },
              { id: 'd', text: 'add returns a new list instead of mutating' },
            ],
            correctOption: 'a',
            explanation: 'MutableList is only a compile-time view: the cast passes because the object is a java.util.List, but listOf is backed by a fixed-size implementation whose add is unsupported. Call toMutableList() to get a copy you can change.',
          },
        ],
      },
      {
        id: 'kotlin-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'kotlin-stdlib-tour:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val a = -7
println("\${a / 2} \${a % 2}")`,
            options: [
              { id: 'a', text: '-3 -1', mono: true },
              { id: 'b', text: '-4 1', mono: true },
              { id: 'c', text: '-3 1', mono: true },
              { id: 'd', text: '-4 -1', mono: true },
            ],
            correctOption: 'a',
            explanation: 'JVM integer division truncates toward zero (-7 / 2 is -3), and the remainder takes the sign of the dividend (-7 % 2 is -1), unlike Python floor semantics.',
          },
          {
            id: 'kotlin-stdlib-tour:2',
            type: 'assist',
            question: 'On the JVM, which call reads an entire file into a String?',
            options: [
              { id: 'a', text: 'File("data.txt").readLines()', mono: true },
              { id: 'b', text: 'File("data.txt").readText()', mono: true },
              { id: 'c', text: 'File("data.txt").readBytes()', mono: true },
              { id: 'd', text: 'readln()', mono: true },
            ],
            correctOption: 'b',
            explanation: 'readText returns the whole file as one String; readLines returns List<String>, readBytes returns ByteArray, and readln reads a line from stdin.',
          },
          {
            id: 'kotlin-stdlib-tour:3',
            type: 'assist',
            question: 'The Kotlin standard library has no JSON parser. Which is the idiomatic first-party choice for JSON?',
            options: [
              { id: 'a', text: 'kotlinx.serialization', mono: true },
              { id: 'b', text: 'kotlin.math', mono: true },
              { id: 'c', text: 'java.util.Random', mono: true },
              { id: 'd', text: 'kotlin.text.Regex', mono: true },
            ],
            correctOption: 'a',
            explanation: 'kotlinx.serialization is the JetBrains multiplatform library with a Json format (encodeToString/decodeFromString); Gson or Jackson are common JVM alternatives, but none of them live in the stdlib.',
          },
          {
            id: 'kotlin-stdlib-tour:4',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val text = "a1 b22 c333"
println(Regex("""\\d+""").findAll(text).map { it.value.toInt() }.sum())`,
            options: [
              { id: 'a', text: '356', mono: true },
              { id: 'b', text: '123', mono: true },
              { id: 'c', text: '336', mono: true },
              { id: 'd', text: '6', mono: true },
            ],
            correctOption: 'a',
            explanation: 'findAll yields the matches 1, 22 and 333, map converts each to Int and sum adds them: 1 + 22 + 333 = 356.',
          },
        ],
      },
    ],
  },
];
