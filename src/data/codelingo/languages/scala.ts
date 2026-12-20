/**
 * CodeLingo Scala course: eleven units from an overview to machine coding.
 *
 * Each lesson is four multiple-choice challenges; half ask about a short
 * snippet (`select`) and half are concept prompts (`assist`).
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const SCALA_UNITS: CodeLingoUnit[] = [
  {
    id: 'scala-overview',
    title: 'Scala Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'scala-overview',
        title: 'What Scala is',
        challenges: [
          {
            id: 'scala-overview:1',
            type: 'assist',
            question: 'Where does Scala run, and what is it used for?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              { id: 'b', text: 'On the JVM (also JS and native via Scala.js and Scala Native), for backend services, data pipelines and distributed systems' },
              { id: 'c', text: 'Only as a scripting language inside spreadsheets' },
              { id: 'd', text: 'Only on Android' },
            ],
            correctOption: 'b',
            explanation: 'Scala compiles to JVM bytecode, so any JVM host runs it; Scala.js and Scala Native add other backends. Its ecosystem - Akka, Spark, Kafka clients - explains its use in services and data engineering.',
          },
          {
            id: 'scala-overview:2',
            type: 'select',
            question: 'What does "statically typed with inference" mean in Scala?',
            options: [
              { id: 'a', text: 'Types are optional and only checked at runtime' },
              { id: 'b', text: 'Every expression has a type checked at compile time, and the compiler infers most of them' },
              { id: 'c', text: 'Variables may change type at runtime' },
              { id: 'd', text: 'Types exist only in the editor' },
            ],
            correctOption: 'b',
            explanation: 'The compiler knows the type of every expression before the program runs and rejects mismatches; inference means val n = 42 is an Int without you writing the annotation.',
          },
          {
            id: 'scala-overview:3',
            type: 'assist',
            question: 'How does Scala code execute, and how is memory managed?',
            options: [
              { id: 'a', text: 'It is interpreted line by line with manual malloc and free' },
              { id: 'b', text: 'scalac compiles it to JVM bytecode, the JVM JIT-compiles and runs it, and a garbage collector reclaims unreachable objects' },
              { id: 'c', text: 'It is compiled straight to machine code with manual memory management' },
              { id: 'd', text: 'It runs only inside a JavaScript engine' },
            ],
            correctOption: 'b',
            explanation: 'The JVM executes bytecode and optimizes hot code with a JIT compiler. You allocate with literals or new, and the garbage collector reclaims what is no longer reachable, so there is no free.',
          },
          {
            id: 'scala-overview:4',
            type: 'select',
            question: 'What makes Scala distinctive as a language design?',
            options: [
              { id: 'a', text: 'It is purely functional and forbids objects' },
              { id: 'b', text: 'It is purely object-oriented and has no functions' },
              { id: 'c', text: 'It unifies object-oriented and functional programming: every value is an object, and functions are values too' },
              { id: 'd', text: 'It has no static type system' },
            ],
            correctOption: 'c',
            explanation: 'In Scala everything is an object - including functions - so classes, traits, pattern matching and higher-order functions all compose in one type system instead of being separate worlds.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-basics',
    title: 'Scala Basics',
    description: 'Values, types, Options and the expression-oriented style Scala builds on.',
    color: '#58cc02',
    lessons: [
      {
        id: 'scala-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'scala-basics:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val x = 7
val y = 2
println(x / y)`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '3.5', mono: true },
              { id: 'c', text: '4', mono: true },
              { id: 'd', text: '3.0', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Both operands are Int, so / is integer division and prints 3; 7.0 / 2 would print 3.5.',
          },
          {
            id: 'scala-basics:2',
            type: 'assist',
            question: 'What is the difference between val and var in Scala?',
            options: [
              { id: 'a', text: 'val is lazy' },
              { id: 'b', text: 'var is immutable' },
              { id: 'c', text: 'val cannot be reassigned' },
              { id: 'd', text: 'val must be a primitive' },
            ],
            correctOption: 'c',
            explanation: 'val binds a name once and var allows reassignment; lazy val is a separate modifier for deferred initialization.',
          },
          {
            id: 'scala-basics:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val name: String = null
println(Option(name).getOrElse("anon"))`,
            options: [
              { id: 'a', text: 'null', mono: true },
              { id: 'b', text: 'anon', mono: true },
              { id: 'c', text: 'Some(null)', mono: true },
              { id: 'd', text: 'NullPointerException', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Option(null) is None, so getOrElse falls back to "anon"; Some(null) is never produced because Option applies the null check.',
          },
          {
            id: 'scala-basics:4',
            type: 'assist',
            question: 'Why does Scala favor expressions over statements?',
            options: [
              { id: 'a', text: 'It makes code faster' },
              { id: 'b', text: 'It removes the need for types' },
              { id: 'c', text: 'It avoids garbage collection' },
              { id: 'd', text: 'Every construct returns a value, so if, match and try compose' },
            ],
            correctOption: 'd',
            explanation: 'Because if, match, try and blocks all yield values, you can assign or return them directly instead of mutating a variable from each branch.',
          },
        ],
      },
      {
        id: 'scala-fundamentals-equality',
        title: 'Values & equality',
        challenges: [
          {
            id: 'scala-fundamentals-equality:1',
            type: 'assist',
            question: 'What is the difference between == and eq in Scala?',
            options: [
              { id: 'a', text: '== compares references, eq compares values' },
              { id: 'b', text: '== calls equals (value equality), while eq compares references' },
              { id: 'c', text: 'They are aliases with different names' },
              { id: 'd', text: 'eq compares values, == only works on numbers' },
            ],
            correctOption: 'b',
            explanation: '== is universal equality: it checks for null and delegates to equals, so case classes compare structurally. eq is reference identity, defined only on AnyRef - two equal but distinct objects are not eq.',
          },
          {
            id: 'scala-fundamentals-equality:2',
            type: 'select',
            question: 'What does this snippet print?',
            code: `case class P(x: Int)
val a = P(1)
val b = P(1)
println(a == b, a eq b)`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation: 'A case class gets a structural equals, so == finds both fields equal; eq asks whether they are the same object, and a and b are separate instances.',
          },
          {
            id: 'scala-fundamentals-equality:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `println(1 == 1.0, 1 == "1")`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false false', mono: true },
              { id: 'd', text: 'false true', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Numeric == widens for comparison, so 1 and 1.0 are equal; an Int never equals a String, so 1 == "1" is false.',
          },
          {
            id: 'scala-fundamentals-equality:4',
            type: 'assist',
            question: 'Why should equals and hashCode be overridden together?',
            options: [
              { id: 'a', text: 'hashCode is only needed for strings' },
              { id: 'b', text: 'equals calls hashCode internally' },
              { id: 'c', text: 'Hash-based collections find a bucket by hashCode and then confirm with equals, so equal objects must share a hashCode' },
              { id: 'd', text: 'The compiler refuses to run the program otherwise' },
            ],
            correctOption: 'c',
            explanation: 'In a HashSet or HashMap, unequal hashes send a lookup to the wrong bucket, so an object that equals another but hashes differently would be lost.',
          },
        ],
      },
      {
        id: 'scala-fundamentals-functions',
        title: 'Functions',
        challenges: [
          {
            id: 'scala-fundamentals-functions:1',
            type: 'assist',
            question: 'What does this definition provide?',
            code: `def add(a: Int)(b: Int): Int = a + b`,
            options: [
              { id: 'a', text: 'A curried function: add(1) returns a function you call with (2)' },
              { id: 'b', text: 'A function with two parameters in one list' },
              { id: 'c', text: 'A compile error: Scala allows only one parameter list' },
              { id: 'd', text: 'A variadic function taking any number of Ints' },
            ],
            correctOption: 'a',
            explanation: 'Each parameter list is one application step: add(1) returns a function of b, and add(1)(2) is 3. Currying makes partial application natural.',
          },
          {
            id: 'scala-fundamentals-functions:2',
            type: 'select',
            question: 'What does this snippet print?',
            code: `def greet(name: String, greeting: String = "hello"): String =
  s"$greeting $name"
println(greet("ana") + "," + greet(greeting = "hi", name = "bo"))`,
            options: [
              { id: 'a', text: 'hello ana,hi bo', mono: true },
              { id: 'b', text: 'hello ana,hello bo', mono: true },
              { id: 'c', text: 'hello ana,hi hi', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'A default fills the missing argument, and named arguments match by name regardless of order, so the second call swaps the greeting.',
          },
          {
            id: 'scala-fundamentals-functions:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `def counter(): () => Int = {
  var n = 0
  () => { n += 1; n }
}
val c = counter()
println(c(), c())`,
            options: [
              { id: 'a', text: '1 2', mono: true },
              { id: 'b', text: '0 1', mono: true },
              { id: 'c', text: '1 1', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The returned function closes over the same local n, so the two calls share one counter: each increments before returning.',
          },
          {
            id: 'scala-fundamentals-functions:4',
            type: 'assist',
            question: 'What is eta-expansion in Scala?',
            options: [
              { id: 'a', text: 'Converting a method into a function value when a function type is expected' },
              { id: 'b', text: 'Making a val lazy' },
              { id: 'c', text: 'Expanding a tuple into separate arguments' },
              { id: 'd', text: 'Turning a function into a method' },
            ],
            correctOption: 'a',
            explanation: 'A def is a method, not a value; where an Int => Int is expected, the compiler wraps it as a function value. Writing val f: Int => Int = inc triggers it automatically.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-types',
    title: 'Scala Types & Access',
    description: 'AnyVal versus AnyRef, JVM numeric limits and qualified visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'scala-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'scala-primitive-types:1',
            type: 'assist',
            question: 'Which of these is NOT a subtype of AnyVal?',
            options: [
              { id: 'a', text: 'Int', mono: true },
              { id: 'b', text: 'Boolean', mono: true },
              { id: 'c', text: 'Char', mono: true },
              { id: 'd', text: 'String', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'String is AnyRef (a JVM object). AnyVal covers Byte, Short, Int, Long, Float, Double, Char, Boolean and Unit.',
          },
          {
            id: 'scala-primitive-types:2',
            type: 'select',
            question: 'How wide is Scala Int?',
            options: [
              { id: 'a', text: '8 bits' },
              { id: 'b', text: '16 bits' },
              { id: 'c', text: '32 bits' },
              { id: 'd', text: '64 bits' },
            ],
            correctOption: 'c',
            explanation:
              'Int is a 32-bit signed integer on the JVM; Long is 64, Short 16, Byte 8.',
          },
          {
            id: 'scala-primitive-types:3',
            type: 'select',
            question: 'What happens on Int overflow in Scala?',
            options: [
              { id: 'a', text: 'It throws' },
              { id: 'b', text: 'It wraps' },
              { id: 'c', text: 'It promotes to BigInt' },
              { id: 'd', text: 'It saturates' },
            ],
            correctOption: 'b',
            explanation:
              'JVM arithmetic wraps in two-complement. Use BigInt or Long when the range matters.',
          },
          {
            id: 'scala-primitive-types:4',
            type: 'assist',
            question: 'When should you use BigDecimal instead of Double?',
            options: [
              { id: 'a', text: 'For exact decimal money math' },
              { id: 'b', text: 'For speed' },
              { id: 'c', text: 'For bit operations' },
              { id: 'd', text: 'For nullability' },
            ],
            correctOption: 'a',
            explanation:
              'Double is binary floating point, so 0.1 + 0.2 is not 0.2. BigDecimal keeps decimal digits exact at the cost of speed.',
          },
        ],
      },
      {
        id: 'scala-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'scala-access-modifiers:1',
            type: 'select',
            question: 'What is the default visibility in Scala?',
            options: [
              { id: 'a', text: 'private' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'public' },
              { id: 'd', text: 'package' },
            ],
            correctOption: 'c',
            explanation:
              'Members are public by default; private and protected must be written.',
          },
          {
            id: 'scala-access-modifiers:2',
            type: 'assist',
            question: 'What does private[models] mean?',
            options: [
              { id: 'a', text: 'Visible in package models' },
              { id: 'b', text: 'Visible in class models' },
              { id: 'c', text: 'Visible in file models' },
              { id: 'd', text: 'Visible everywhere' },
            ],
            correctOption: 'a',
            explanation:
              'A qualified private (or protected) narrows visibility to the named enclosing package or class instead of the default scope.',
          },
          {
            id: 'scala-access-modifiers:3',
            type: 'select',
            question: 'What does protected allow?',
            options: [
              { id: 'a', text: 'Anyone' },
              { id: 'b', text: 'Subclasses only, not the package' },
              { id: 'c', text: 'Same package only' },
              { id: 'd', text: 'Nothing' },
            ],
            correctOption: 'b',
            explanation:
              'Unlike Java, Scala protected is not package-visible: only subclasses can see it.',
          },
          {
            id: 'scala-access-modifiers:4',
            type: 'assist',
            question: 'Which modifier restricts subclassing to the same file?',
            options: [
              { id: 'a', text: 'final' },
              { id: 'b', text: 'sealed' },
              { id: 'c', text: 'private' },
              { id: 'd', text: 'abstract' },
            ],
            correctOption: 'b',
            explanation:
              'sealed allows subclasses only in the same file, which enables exhaustive pattern matching. final allows none at all.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-control',
    title: 'Scala Control Flow',
    description: 'Branches, recursion and error handling as expressions.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'scala-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'scala-control:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `def fact(n: Int): Int =
  if (n <= 1) 1 else n * fact(n - 1)
println(fact(4))`,
            options: [
              { id: 'a', text: '4', mono: true },
              { id: 'b', text: '12', mono: true },
              { id: 'c', text: '24', mono: true },
              { id: 'd', text: 'stack overflow', mono: true },
            ],
            correctOption: 'c',
            explanation: 'The base case returns 1 at n <= 1, and each frame multiplies on the way back: 4 * 3 * 2 * 1 = 24.',
          },
          {
            id: 'scala-control:2',
            type: 'assist',
            question: 'Which Scala construct is a catch-all branch that also destructures values?',
            options: [
              { id: 'a', text: 'match', mono: true },
              { id: 'b', text: 'for', mono: true },
              { id: 'c', text: 'try', mono: true },
              { id: 'd', text: 'while', mono: true },
            ],
            correctOption: 'a',
            explanation: 'match combines branching with pattern matching on case classes, tuples, types and guards.',
          },
          {
            id: 'scala-control:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val result = try {
  "10".toInt / 0
} catch {
  case e: ArithmeticException => -1
}
println(result)`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '-1', mono: true },
              { id: 'c', text: 'ArithmeticException', mono: true },
              { id: 'd', text: '10', mono: true },
            ],
            correctOption: 'b',
            explanation: '"10".toInt is 10 and dividing by zero throws ArithmeticException, which the catch pattern turns into -1.',
          },
          {
            id: 'scala-control:4',
            type: 'assist',
            question: 'What does @tailrec on a recursive Scala method guarantee?',
            options: [
              { id: 'a', text: 'The method is faster in all cases' },
              { id: 'b', text: 'It makes the method thread-safe' },
              { id: 'c', text: 'It memoizes results' },
              { id: 'd', text: 'The compiler verifies the recursive call is in tail position and compiles it to a loop' },
            ],
            correctOption: 'd',
            explanation: 'With @tailrec the compiler errors if the call is not in tail position; when it is, the method becomes a loop that does not grow the stack.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-collections',
    title: 'Scala Collections',
    description: 'Immutable lists, maps and sets and the complexity hiding in their shapes.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'scala-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'scala-collections:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val xs = List(3, 1, 2)
println(xs.sorted)`,
            options: [
              { id: 'a', text: 'List(3, 1, 2)', mono: true },
              { id: 'b', text: 'List(3, 2, 1)', mono: true },
              { id: 'c', text: 'List(1, 2, 3)', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'c',
            explanation: 'sorted returns a new sorted list and leaves the original immutable list unchanged.',
          },
          {
            id: 'scala-collections:2',
            type: 'assist',
            question: 'On an immutable Scala List, why is head O(1) but last O(n)?',
            options: [
              { id: 'a', text: 'head is cached' },
              { id: 'b', text: 'A List is a linked chain, so the head is the first cell while last must walk every link' },
              { id: 'c', text: 'last sorts the list first' },
              { id: 'd', text: 'Lists are arrays' },
            ],
            correctOption: 'b',
            explanation: 'A List is a cons chain: the first element is immediate, but reaching the last one follows all n links.',
          },
          {
            id: 'scala-collections:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val counts = Map("a" -> 1, "b" -> 2)
println(counts.getOrElse("c", 0))`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: 'Some(0)', mono: true },
              { id: 'd', text: 'NoSuchElementException', mono: true },
            ],
            correctOption: 'a',
            explanation: 'getOrElse returns the mapped value when the key exists and the default 0 when it does not; get would return an Option instead.',
          },
          {
            id: 'scala-collections:4',
            type: 'assist',
            question: 'Which Scala collection keeps elements unique and unordered with average constant-time membership?',
            options: [
              { id: 'a', text: 'List', mono: true },
              { id: 'b', text: 'Vector', mono: true },
              { id: 'c', text: 'Set', mono: true },
              { id: 'd', text: 'Seq', mono: true },
            ],
            correctOption: 'c',
            explanation: 'The default immutable Set is hash-based: membership is O(1) average and duplicates collapse; List and Vector allow duplicates and scan linearly.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-oop',
    title: 'Scala OOP',
    description: 'Case classes, traits and objects: Scala\u2019s take on data and behavior.',
    color: '#ff9600',
    lessons: [
      {
        id: 'scala-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'scala-oop:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `case class Point(x: Int, y: Int)
val p = Point(1, 2)
println(p.copy(y = 5))`,
            options: [
              { id: 'a', text: 'Point(1, 2)', mono: true },
              { id: 'b', text: 'Point(5, 2)', mono: true },
              { id: 'c', text: 'Point(1, 5)', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'c',
            explanation: 'copy creates a new case-class instance with y replaced and x carried over, and the generated toString prints the fields.',
          },
          {
            id: 'scala-oop:2',
            type: 'assist',
            question: 'What can a Scala trait do that an abstract class cannot?',
            options: [
              { id: 'a', text: 'Have method bodies' },
              { id: 'b', text: 'Have fields' },
              { id: 'c', text: 'Be generic' },
              { id: 'd', text: 'Be mixed into many classes at once' },
            ],
            correctOption: 'd',
            explanation: 'A class can mix in many traits but extend only one class, which is why traits are the tool for stacking behavior; both can hold concrete methods and fields.',
          },
          {
            id: 'scala-oop:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `trait Greeter { def greet: String }
class Friendly extends Greeter { def greet = "hi" }
val g: Greeter = new Friendly
println(g.greet)`,
            options: [
              { id: 'a', text: '""', mono: true },
              { id: 'b', text: 'hi', mono: true },
              { id: 'c', text: 'compile error', mono: true },
              { id: 'd', text: 'null', mono: true },
            ],
            correctOption: 'b',
            explanation: 'The call dispatches on the runtime type, so Friendly\u2019s implementation runs even through a Greeter reference.',
          },
          {
            id: 'scala-oop:4',
            type: 'assist',
            question: 'What is a Scala object?',
            options: [
              { id: 'a', text: 'A Java record' },
              { id: 'b', text: 'A mutable class' },
              { id: 'c', text: 'An interface' },
              { id: 'd', text: 'A singleton instance' },
            ],
            correctOption: 'd',
            explanation: 'object declares exactly one lazily initialized instance, commonly used for companions, factories and entry points.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-functional',
    title: 'Scala Functional',
    description: 'Pure functions, pattern matching and composing transformations over immutable data.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'scala-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'scala-functional:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val nums = List(1, 2, 3, 4)
val result = nums.filter(_ % 2 == 0).map(_ * 10)
println(result)`,
            options: [
              { id: 'a', text: 'List(10, 20, 30, 40)', mono: true },
              { id: 'b', text: 'List(2, 4)', mono: true },
              { id: 'c', text: 'List(40, 20)', mono: true },
              { id: 'd', text: 'List(20, 40)', mono: true },
            ],
            correctOption: 'd',
            explanation: 'filter keeps 2 and 4, then map multiplies each by 10 while preserving order.',
          },
          {
            id: 'scala-functional:2',
            type: 'assist',
            question: 'What does referential transparency mean for an expression?',
            options: [
              { id: 'a', text: 'It returns references' },
              { id: 'b', text: 'It can be replaced by its result without changing behavior' },
              { id: 'c', text: 'It is always tail-recursive' },
              { id: 'd', text: 'It uses immutable types' },
            ],
            correctOption: 'b',
            explanation: 'With no side effects and a deterministic result, substituting the call\u2019s value for the call is safe.',
          },
          {
            id: 'scala-functional:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `def describe(x: Any): String = x match {
  case n: Int if n > 0 => "positive"
  case _: Int          => "other int"
  case s: String      => "string"
  case _               => "unknown"
}
println(describe(-3))`,
            options: [
              { id: 'a', text: 'positive', mono: true },
              { id: 'b', text: 'string', mono: true },
              { id: 'c', text: 'other int', mono: true },
              { id: 'd', text: 'unknown', mono: true },
            ],
            correctOption: 'c',
            explanation: '-3 is an Int but fails the n > 0 guard, so the next case matches; guards are part of the pattern.',
          },
          {
            id: 'scala-functional:4',
            type: 'assist',
            question: 'Why does foldLeft often beat a hand-written recursive loop in Scala?',
            options: [
              { id: 'a', text: 'It is stack-safe and names the accumulator directly' },
              { id: 'b', text: 'It mutates the collection' },
              { id: 'c', text: 'It only works on List' },
              { id: 'd', text: 'It requires a var' },
            ],
            correctOption: 'a',
            explanation: 'foldLeft loops internally, so long collections do not overflow the stack, and the accumulator is explicit instead of encoded in recursion.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-concurrency',
    title: 'Scala Concurrency',
    description: 'Futures, execution contexts and message passing for concurrent Scala.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'scala-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'scala-concurrency:1',
            type: 'select',
            question: 'What does this program print?',
            code: `import scala.concurrent.{Await, Future}
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration._

val f = Future { 20 + 22 }
println(Await.result(f, 1.second))`,
            options: [
              { id: 'a', text: 'Future(42)', mono: true },
              { id: 'b', text: '42', mono: true },
              { id: 'c', text: 'nothing', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Future runs the block on the execution context, and Await.result blocks for its value, printing 42.',
          },
          {
            id: 'scala-concurrency:2',
            type: 'assist',
            question: 'Why should work inside a Future avoid blocking?',
            options: [
              { id: 'a', text: 'It makes the result immutable' },
              { id: 'b', text: 'Futures cannot call blocking code' },
              { id: 'c', text: 'It stops the garbage collector' },
              { id: 'd', text: 'It occupies a pool thread that other futures need' },
            ],
            correctOption: 'd',
            explanation: 'The global execution context is a limited thread pool; blocked threads starve queued futures, so blocking sections belong in a dedicated pool.',
          },
          {
            id: 'scala-concurrency:3',
            type: 'select',
            question: 'What does sum represent?',
            code: `import scala.concurrent.Future
import scala.concurrent.ExecutionContext.Implicits.global
val f1 = Future { 10 }
val f2 = Future { 20 }
val sum = for {
  a <- f1
  b <- f2
} yield a + b`,
            options: [
              { id: 'a', text: '30 as an Int immediately', mono: true },
              { id: 'b', text: 'A Future[Future[Int]]', mono: true },
              { id: 'c', text: 'A Future[Int] yielding 30', mono: true },
              { id: 'd', text: 'A failed future', mono: true },
            ],
            correctOption: 'c',
            explanation: 'The for-comprehension flatMaps the futures, so it stays a Future that completes with 30 once both complete.',
          },
          {
            id: 'scala-concurrency:4',
            type: 'assist',
            question: 'In the actor model as used by Akka, what is the unit of communication?',
            options: [
              { id: 'a', text: 'Immutable messages sent to an actor\u2019s mailbox' },
              { id: 'b', text: 'Shared variables' },
              { id: 'c', text: 'Locks' },
              { id: 'd', text: 'Threads' },
            ],
            correctOption: 'a',
            explanation: 'Actors process one message at a time from a mailbox, keeping state inside the actor and coordinating through message passing instead of shared memory.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-machine-coding',
    title: 'Scala Machine Coding',
    description: 'Picking data structures and state for caches, limits, parsers and brokers.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'scala-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'scala-machine-coding:1',
            type: 'assist',
            question: 'You build an LRU cache in Scala without a library. Which pairing gives O(1) get and eviction?',
            options: [
              { id: 'a', text: 'A HashMap from key to node plus a doubly linked list' },
              { id: 'b', text: 'A TreeMap only' },
              { id: 'c', text: 'A Vector plus linear scan' },
              { id: 'd', text: 'A ListBuffer only' },
            ],
            correctOption: 'a',
            explanation: 'The map finds a node in O(1) and the list moves it to the front or drops the tail in O(1); either structure alone makes one operation O(n).',
          },
          {
            id: 'scala-machine-coding:2',
            type: 'select',
            question: 'What does parse("a,12") return?',
            code: `def parse(line: String): Option[(String, Int)] =
  line.split(",") match {
    case Array(k, v) => v.toIntOption.map(k -> _)
    case _           => None
  }`,
            options: [
              { id: 'a', text: 'None', mono: true },
              { id: 'b', text: 'Some(("a", 12))', mono: true },
              { id: 'c', text: '12', mono: true },
              { id: 'd', text: 'An exception', mono: true },
            ],
            correctOption: 'b',
            explanation: 'The array pattern binds k and v, toIntOption converts safely, and the tuple is wrapped in Some.',
          },
          {
            id: 'scala-machine-coding:3',
            type: 'assist',
            question: 'You implement a sliding-window rate limiter. Which state must you keep?',
            options: [
              { id: 'a', text: 'Only a global counter' },
              { id: 'b', text: 'The user\u2019s password' },
              { id: 'c', text: 'Timestamps of recent requests' },
              { id: 'd', text: 'A sorted list of users' },
            ],
            correctOption: 'c',
            explanation: 'A sliding window counts requests whose timestamps are still inside the window and evicts older ones as time moves; a single counter cannot slide.',
          },
          {
            id: 'scala-machine-coding:4',
            type: 'select',
            question: 'What design flaw does this mini pub/sub have?',
            code: `val events = scala.collection.mutable.ListBuffer[String]()
def publish(e: String): Unit = events += e
def subscribe(): List[String] = events.toList`,
            options: [
              { id: 'a', text: 'publish blocks forever' },
              { id: 'b', text: 'ListBuffer is immutable' },
              { id: 'c', text: 'It cannot store strings' },
              { id: 'd', text: 'Subscribers share mutable state with no topics or unsubscribe' },
            ],
            correctOption: 'd',
            explanation: 'One global buffer is shared by every publisher and subscriber: there are no topics, per-subscriber delivery or removal, so a broker needs per-subscriber queues.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-strings',
    title: 'Scala Strings & text',
    description: 'java.lang.String text: UTF-16 units, StringOps methods, interpolation and regex splits.',
    color: '#ffc800',
    lessons: [
      {
        id: 'scala-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'scala-strings:1',
            type: 'assist',
            question: 'How is text represented by a Scala String, and what does that imply?',
            options: [
              { id: 'a', text: 'A mutable byte array, so appends change it in place' },
              { id: 'b', text: 'An immutable java.lang.String of UTF-16 code units; Scala adds methods through StringOps' },
              { id: 'c', text: 'A linked list of Unicode grapheme clusters' },
              { id: 'd', text: 'A UTF-8 binary, so indexing counts bytes' },
            ],
            correctOption: 'b',
            explanation: 'Scala reuses java.lang.String, whose length and charAt count UTF-16 code units: an emoji outside the BMP takes two. StringOps supplies map, filter, toInt and friends.',
          },
          {
            id: 'scala-strings:2',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val csv = "  ana, bo ,cy "
val names = csv.trim.split(",").map(_.trim).mkString("|")
println(names)`,
            options: [
              { id: 'a', text: 'ana|bo|cy', mono: true },
              { id: 'b', text: '  ana| bo |cy ', mono: true },
              { id: 'c', text: 'ana,bo,cy', mono: true },
              { id: 'd', text: 'Array(ana, bo, cy)', mono: true },
            ],
            correctOption: 'a',
            explanation: 'trim drops the outer spaces, split produces three fields, the inner trims clean each one and mkString joins them with |.',
          },
          {
            id: 'scala-strings:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val pi = 3.14159
println(f"$pi%.2f")`,
            options: [
              { id: 'a', text: '3.14159', mono: true },
              { id: 'b', text: '3.14', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: '$pi%.2f', mono: true },
            ],
            correctOption: 'b',
            explanation: 'The f interpolator applies printf format specifiers, so %.2f rounds to two decimals; s"$pi" would print the full value.',
          },
          {
            id: 'scala-strings:4',
            type: 'assist',
            question: 'What does "a.b".split(".") return in Scala?',
            options: [
              { id: 'a', text: 'Array("a", "b")' },
              { id: 'b', text: 'An empty array, because split takes a regex and "." matches every character' },
              { id: 'c', text: 'Array("a.b")' },
              { id: 'd', text: 'A PatternSyntaxException' },
            ],
            correctOption: 'b',
            explanation: 'split is regex-based, so the dot matches each character and every piece is empty. Use Pattern.quote(".") or a raw string for a literal dot.',
          },
        ],
      },
    ],
  },
  {
    id: 'scala-stdlib',
    title: 'Scala Standard library',
    description: 'Collections, math, I/O, dates and regex from the Scala and JVM standard libraries.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'scala-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'scala-collections-framework:1',
            type: 'assist',
            question: 'Which Scala sequence is the default for indexed access and appends?',
            options: [
              { id: 'a', text: 'List', mono: true },
              { id: 'b', text: 'Vector', mono: true },
              { id: 'c', text: 'Set', mono: true },
              { id: 'd', text: 'LazyList', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Vector is a bitmapped trie with effectively constant indexing and updates in O(log32 n); List is O(1) at the head but O(n) by index, and Set drops duplicates.',
          },
          {
            id: 'scala-collections-framework:2',
            type: 'assist',
            question: 'What is the average-case cost of a lookup in the default immutable HashMap?',
            options: [
              { id: 'a', text: 'O(1) average' },
              { id: 'b', text: 'O(log n)' },
              { id: 'c', text: 'O(n)' },
              { id: 'd', text: 'O(n log n)' },
            ],
            correctOption: 'a',
            explanation: 'Hash tries hash the key and descend a fixed-depth trie, so lookup is O(1) on average but O(n) with many colliding hashes; TreeMap gives guaranteed O(log n).',
          },
          {
            id: 'scala-collections-framework:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val xs = (1 to 10).view.map(_ * 2).filter(_ % 3 == 0).take(2).toList
println(xs)`,
            options: [
              { id: 'a', text: 'List(6, 12)', mono: true },
              { id: 'b', text: 'List(6, 12, 18)', mono: true },
              { id: 'c', text: 'List(2, 4)', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'view keeps map and filter lazy, so take(2) stops as soon as two matches are found and toList materializes List(6, 12).',
          },
          {
            id: 'scala-collections-framework:4',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val a = Array(1, 2)
val b = Array(1, 2)
println(a == b)`,
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'compile error', mono: true },
              { id: 'd', text: 'true after sorting', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Array is a JVM array, so == falls back to reference equality and prints false; use a.sameElements(b) or a.toSeq == b.toSeq for structural comparison.',
          },
        ],
      },
      {
        id: 'scala-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'scala-stdlib-tour:1',
            type: 'assist',
            question: 'What does math.pow(2, 10) return in Scala?',
            options: [
              { id: 'a', text: '1024 as an Int' },
              { id: 'b', text: '1024.0 as a Double' },
              { id: 'c', text: '100, because ^ is not power' },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'b',
            explanation: 'scala.math.pow takes and returns Double, so the result is 1024.0; BigInt(2).pow(10) is exact for integers, and ^ on integers is bitwise XOR.',
          },
          {
            id: 'scala-stdlib-tour:2',
            type: 'assist',
            question: 'What is the idiomatic way to read a file in Scala 2.13+ and always close it?',
            options: [
              { id: 'a', text: 'Source.fromFile(path).mkString, leaving the handle to the garbage collector' },
              { id: 'b', text: 'Using.resource(Source.fromFile(path))(_.mkString), which closes it even on failure' },
              { id: 'c', text: 'path.toFile.length to read it in one call' },
              { id: 'd', text: 'new FileInputStream(path).read()' },
            ],
            correctOption: 'b',
            explanation: 'scala.util.Using manages the resource, so the Source is closed whether the body succeeds or throws; an unclosed Source leaks a file descriptor until GC.',
          },
          {
            id: 'scala-stdlib-tour:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `import java.time.LocalDate
println(LocalDate.parse("2024-02-29").plusDays(1))`,
            options: [
              { id: 'a', text: '2024-02-30', mono: true },
              { id: 'b', text: '2024-03-01', mono: true },
              { id: 'c', text: '2024-02-29', mono: true },
              { id: 'd', text: 'An exception', mono: true },
            ],
            correctOption: 'b',
            explanation: 'java.time is available on the JVM, 2024 is a leap year, and plusDays rolls Feb 29 into Mar 1; LocalDate prints in ISO-8601.',
          },
          {
            id: 'scala-stdlib-tour:4',
            type: 'select',
            question: 'What does this snippet print?',
            code: `val R = """(\\d+)-(\\d+)""".r
val out = "12-34" match {
  case R(a, b) => a.toInt + b.toInt
  case _       => 0
}
println(out)`,
            options: [
              { id: 'a', text: '46', mono: true },
              { id: 'b', text: '12-34', mono: true },
              { id: 'c', text: '1234', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The .r extractor binds the capture groups as strings, and toInt converts them before adding 12 + 34.',
          },
        ],
      },
    ],
  },
];
