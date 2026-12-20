/**
 * CodeLingo Java course: eleven units from the language overview and syntax
 * fundamentals to machine coding.
 *
 * Each lesson is four multiple-choice challenges - half ask about a short
 * snippet (`select`), half are concept prompts (`assist`) - and a unit may hold
 * several lessons.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const JAVA_UNITS: CodeLingoUnit[] = [
  {
    id: 'java-overview',
    title: 'Java Overview',
    description: 'What Java is, where it runs and how the JVM executes it.',
    color: '#58cc02',
    lessons: [
      {
        id: 'java-overview',
        title: 'What Java is',
        challenges: [
          {
            id: 'java-overview:1',
            type: 'assist',
            question: 'Where does Java run today?',
            options: [
              { id: 'a', text: 'Only in web browsers, as a scripting language' },
              { id: 'b', text: 'On the JVM: servers, Android apps, desktop tools and embedded devices' },
              { id: 'c', text: 'Only on Android phones' },
              { id: 'd', text: 'Only as machine code compiled for one operating system' },
            ],
            correctOption: 'b',
            explanation:
              'Java source compiles to bytecode, and any host with a JVM can execute it - which is why the same program runs on a server, a phone and a desktop.',
          },
          {
            id: 'java-overview:2',
            type: 'select',
            question: 'How is Java typed?',
            options: [
              { id: 'a', text: 'Dynamically: types live on values and are checked at runtime' },
              { id: 'b', text: 'Statically: every variable and expression has a type the compiler checks' },
              { id: 'c', text: 'Weakly: any value converts to any other implicitly' },
              { id: 'd', text: 'It has no type system; types are only comments' },
            ],
            correctOption: 'b',
            explanation:
              'You declare types such as int or String, and the compiler rejects mismatches before the program runs; casts and generics are checked at compile time too.',
          },
          {
            id: 'java-overview:3',
            type: 'select',
            question: 'Which description of how the JVM runs Java is correct?',
            options: [
              { id: 'a', text: 'It interprets bytecode forever and you free objects with free()' },
              { id: 'b', text: 'It JIT-compiles hot bytecode to machine code, and a garbage collector reclaims unreachable objects' },
              { id: 'c', text: 'It compiles everything to machine code before the program starts and never optimizes again' },
              { id: 'd', text: 'Each thread owns its own heap, and stacks are shared' },
            ],
            correctOption: 'b',
            explanation:
              'The JVM starts by interpreting bytecode, compiles frequently run methods to native code, and the collector frees unreachable objects; objects live on the shared heap while each thread has its own stack.',
          },
          {
            id: 'java-overview:4',
            type: 'assist',
            question: 'Which of these is distinctive to Java rather than common to mainstream languages?',
            options: [
              { id: 'a', text: 'Garbage-collected memory' },
              { id: 'b', text: 'Lambdas and streams' },
              { id: 'c', text: 'Checked exceptions the compiler forces you to handle or declare' },
              { id: 'd', text: 'Running on bytecode' },
            ],
            correctOption: 'c',
            explanation:
              'Many languages have GC, lambdas and bytecode, but few keep checked exceptions: Java makes IOException and friends part of a method signature. Unchecked exceptions such as RuntimeException need no declaration.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-basics',
    title: 'Java Basics',
    description: 'Types, declarations, strings and the object model every later unit builds on.',
    color: '#58cc02',
    lessons: [
      {
        id: 'java-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'java-basics:1',
            type: 'select',
            question: 'What does this program print?',
            code: `int count = 7;
double ratio = count / 2;
System.out.println(ratio);`,
            options: [
              { id: 'a', text: '3.5', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '4.0', mono: true },
              { id: 'd', text: '3.0', mono: true },
            ],
            correctOption: 'd',
            explanation: 'Both operands are int, so count / 2 is integer division (3) and only then widens to 3.0; 7 / 2.0 would print 3.5.',
          },
          {
            id: 'java-basics:2',
            type: 'assist',
            question: 'Which Java type stores a true/false value and is a primitive rather than an object?',
            options: [
              { id: 'a', text: 'Boolean', mono: true },
              { id: 'b', text: 'bool', mono: true },
              { id: 'c', text: 'boolean', mono: true },
              { id: 'd', text: 'bit', mono: true },
            ],
            correctOption: 'c',
            explanation: 'boolean is one of the eight primitives; Boolean is its wrapper class, used when a boxed value is needed, for example in collections.',
          },
          {
            id: 'java-basics:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `String a = "code";
String b = "code";
String c = new String("code");
System.out.println(a == b);
System.out.println(a == c);`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation: '== compares references: the literals a and b share the interned string, while new String allocates a separate object, so equals is the right tool for content.',
          },
          {
            id: 'java-basics:4',
            type: 'assist',
            question: 'What is the default value of an int field in a Java class?',
            options: [
              { id: 'a', text: '-1', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: '1', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'd',
            explanation: 'Fields are zero-initialized (0 for int, null for object references), whereas local variables must be assigned before they are read.',
          },
        ],
      },
      {
        id: 'java-fundamentals-objects',
        title: 'Primitives vs objects',
        challenges: [
          {
            id: 'java-fundamentals-objects:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `Integer a = 127, b = 127;
Integer c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d));`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false false', mono: true },
              { id: 'd', text: 'false true', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Autoboxing calls Integer.valueOf, which caches -128..127: a and b are the same cached object, but 1000 is outside the cache so c and d are different objects and == compares references.',
          },
          {
            id: 'java-fundamentals-objects:2',
            type: 'assist',
            question: 'What happens when you add an int to a List<Integer>?',
            options: [
              { id: 'a', text: 'The int is stored directly, with no object' },
              { id: 'b', text: 'It is boxed into an Integer automatically, and unboxed again on retrieval' },
              { id: 'c', text: 'It throws, because collections require primitives' },
              { id: 'd', text: 'It is converted to a String' },
            ],
            correctOption: 'b',
            explanation:
              'Generics work only with reference types, so the compiler inserts Integer.valueOf(n) on the way in and intValue() on the way out - that is autoboxing and unboxing.',
          },
          {
            id: 'java-fundamentals-objects:3',
            type: 'select',
            question: 'What happens here?',
            code: `Integer n = null;
int x = n;
System.out.println(x);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: 'NullPointerException', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Assigning an Integer to an int unboxes it by calling n.intValue(), and calling that on null throws a NullPointerException at runtime; the compiler cannot catch it because n is a valid Integer reference.',
          },
          {
            id: 'java-fundamentals-objects:4',
            type: 'assist',
            question: 'Which statement about int and Integer is true?',
            options: [
              { id: 'a', text: 'Integer is just a primitive with extra methods' },
              { id: 'b', text: 'int can be null; Integer cannot' },
              { id: 'c', text: 'Integer is an object wrapper that can be null; int is a primitive that cannot' },
              { id: 'd', text: 'They are the same type since Java 5' },
            ],
            correctOption: 'c',
            explanation:
              'Autoboxing blurs the line, but Integer is a reference type - usable in generics, nullable - while int is a raw value; unboxing a null Integer is the classic crash.',
          },
        ],
      },
      {
        id: 'java-fundamentals-exceptions',
        title: 'Exceptions',
        challenges: [
          {
            id: 'java-fundamentals-exceptions:1',
            type: 'assist',
            question: 'Which exception must be caught or declared with throws?',
            options: [
              { id: 'a', text: 'NullPointerException', mono: true },
              { id: 'b', text: 'ArithmeticException', mono: true },
              { id: 'c', text: 'IOException', mono: true },
              { id: 'd', text: 'ArrayIndexOutOfBoundsException', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'IOException is checked - it extends Exception but not RuntimeException - so the compiler demands a try/catch or a throws clause. The other three extend RuntimeException and are unchecked.',
          },
          {
            id: 'java-fundamentals-exceptions:2',
            type: 'select',
            question: 'What does this snippet print?',
            code: `try {
  System.out.print("a");
  throw new RuntimeException();
} catch (RuntimeException e) {
  System.out.print("b");
} finally {
  System.out.print("c");
}`,
            options: [
              { id: 'a', text: 'abc', mono: true },
              { id: 'b', text: 'ab', mono: true },
              { id: 'c', text: 'ac', mono: true },
              { id: 'd', text: 'bc', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The try prints a and throws, the matching catch prints b, and finally runs in every case - so c prints too, giving abc.',
          },
          {
            id: 'java-fundamentals-exceptions:3',
            type: 'assist',
            question: 'Why prefer try-with-resources over a finally block for a BufferedReader?',
            options: [
              { id: 'a', text: 'It runs faster' },
              { id: 'b', text: 'It closes the resource automatically even when an exception is thrown, and records close failures as suppressed exceptions' },
              { id: 'c', text: 'It catches every exception' },
              { id: 'd', text: 'It makes the reader immutable' },
            ],
            correctOption: 'b',
            explanation:
              'Any AutoCloseable declared in the try header is closed on exit, exception or not; a manual finally needs a null check and can hide the original exception when close() also throws.',
          },
          {
            id: 'java-fundamentals-exceptions:4',
            type: 'select',
            question: 'What does this snippet print?',
            code: `try {
  Object o = "text";
  Integer n = (Integer) o;
} catch (ClassCastException e) {
  System.out.println("cast");
} catch (RuntimeException e) {
  System.out.println("runtime");
}`,
            options: [
              { id: 'a', text: 'cast', mono: true },
              { id: 'b', text: 'runtime', mono: true },
              { id: 'c', text: 'nothing', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Casting a String to Integer throws ClassCastException; the first matching catch wins, and since it is listed before RuntimeException, it prints cast. Reversing the order would print runtime instead.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-types',
    title: 'Java Types & Access',
    description: 'The eight primitives, their limits and the four access levels.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'java-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'java-primitive-types:1',
            type: 'assist',
            question: 'How many primitive types does Java have?',
            options: [
              { id: 'a', text: '4' },
              { id: 'b', text: '6' },
              { id: 'c', text: '8' },
              { id: 'd', text: '10' },
            ],
            correctOption: 'c',
            explanation:
              'byte, short, int, long, float, double, char and boolean. Everything else, including String and Integer, is a reference type.',
          },
          {
            id: 'java-primitive-types:2',
            type: 'select',
            question: 'What is the range of int?',
            options: [
              { id: 'a', text: '-2^31 to 2^31 - 1' },
              { id: 'b', text: '0 to 2^32 - 1' },
              { id: 'c', text: '-2^63 to 2^63 - 1' },
              { id: 'd', text: '-32768 to 32767' },
            ],
            correctOption: 'a',
            explanation:
              'int is a 32-bit two-complement integer: Integer.MAX_VALUE is 2147483647. long doubles it, and char is the unsigned 16-bit odd one out.',
          },
          {
            id: 'java-primitive-types:3',
            type: 'select',
            question: 'What does this print?',
            code: `int x = Integer.MAX_VALUE;
System.out.println(x + 1);`,
            options: [
              { id: 'a', text: '2147483648', mono: true },
              { id: 'b', text: '-2147483648', mono: true },
              { id: 'c', text: 'An OverflowError', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'int arithmetic wraps silently to Integer.MIN_VALUE. Math.addExact throws instead, and widening to long before adding avoids the wrap.',
          },
          {
            id: 'java-primitive-types:4',
            type: 'assist',
            question: 'Which of these is NOT a primitive?',
            options: [
              { id: 'a', text: 'int', mono: true },
              { id: 'b', text: 'char', mono: true },
              { id: 'c', text: 'boolean', mono: true },
              { id: 'd', text: 'String', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'String is a reference type (an object). The eight primitives are lowercase keywords; wrappers such as Integer are objects too.',
          },
        ],
      },
      {
        id: 'java-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'java-access-modifiers:1',
            type: 'select',
            question: 'A class member declared with no access modifier has which visibility?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'private' },
              { id: 'd', text: 'package-private' },
            ],
            correctOption: 'd',
            explanation:
              'Default access means the whole package can see it, nothing outside. It is often called package-private.',
          },
          {
            id: 'java-access-modifiers:2',
            type: 'assist',
            question: 'Which modifier grants access to the same package and to subclasses?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'private' },
              { id: 'd', text: 'package-private' },
            ],
            correctOption: 'b',
            explanation:
              'protected is package access plus subclasses. public is everyone, private is the declaring class only.',
          },
          {
            id: 'java-access-modifiers:3',
            type: 'select',
            question: 'Which ordering goes from widest to narrowest visibility?',
            options: [
              { id: 'a', text: 'public > protected > package-private > private' },
              { id: 'b', text: 'public > package-private > protected > private' },
              { id: 'c', text: 'protected > public > private > package-private' },
              { id: 'd', text: 'private > protected > package-private > public' },
            ],
            correctOption: 'a',
            explanation:
              'public is everyone, protected adds subclasses to the package, package-private is the package, private is the class.',
          },
          {
            id: 'java-access-modifiers:4',
            type: 'assist',
            question: 'What is the implicit visibility of a method in an interface?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'package-private' },
              { id: 'd', text: 'private' },
            ],
            correctOption: 'a',
            explanation:
              'Interface methods are implicitly public (private interface methods exist since Java 9, but they must say private explicitly).',
          },
        ],
      },
    ],
  },
  {
    id: 'java-control',
    title: 'Java Control Flow',
    description: 'Branches, loops, methods and the exceptions that interrupt them.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'java-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'java-control:1',
            type: 'select',
            question: 'What does this loop print?',
            code: `for (int i = 0; i < 3; i++) {
  if (i == 1) continue;
  System.out.print(i);
}`,
            options: [
              { id: 'a', text: '02', mono: true },
              { id: 'b', text: '012', mono: true },
              { id: 'c', text: '01', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'a',
            explanation: 'continue skips only the rest of the current iteration, so the print is skipped for i == 1 while the loop still runs for 0 and 2.',
          },
          {
            id: 'java-control:2',
            type: 'assist',
            question: 'Which condition must a recursive Java method have to avoid a StackOverflowError?',
            options: [
              { id: 'a', text: 'A base case that returns without recursing' },
              { id: 'b', text: 'A for loop' },
              { id: 'c', text: 'A static field' },
              { id: 'd', text: 'A finally block' },
            ],
            correctOption: 'a',
            explanation: 'Every recursive path must eventually reach a base case; otherwise the frames pile up until the call stack is exhausted.',
          },
          {
            id: 'java-control:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `try {
  int[] nums = {1, 2};
  System.out.println(nums[5]);
} catch (ArrayIndexOutOfBoundsException e) {
  System.out.println("caught");
}`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: 'null', mono: true },
              { id: 'd', text: 'caught', mono: true },
            ],
            correctOption: 'd',
            explanation: 'Index 5 is past the end of a two-element array, so the access throws ArrayIndexOutOfBoundsException and the catch block prints instead.',
          },
          {
            id: 'java-control:4',
            type: 'assist',
            question: 'Which functional interface does the lambda (a, b) -> a + b most directly match?',
            options: [
              { id: 'a', text: 'Runnable', mono: true },
              { id: 'b', text: 'Supplier<Integer>', mono: true },
              { id: 'c', text: 'BinaryOperator<Integer>', mono: true },
              { id: 'd', text: 'Predicate<Integer>', mono: true },
            ],
            correctOption: 'c',
            explanation: 'BinaryOperator<T> takes two T values and returns a T, exactly the lambda\u2019s shape; Predicate must return a boolean and Supplier takes no arguments.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-collections',
    title: 'Java Collections',
    description: 'Lists, maps and sets, and how their shapes decide the cost of your code.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'java-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'java-collections:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `List<Integer> nums = new ArrayList<>(List.of(3, 1, 2));
Collections.sort(nums);
System.out.println(nums);`,
            options: [
              { id: 'a', text: '[1, 2, 3]', mono: true },
              { id: 'b', text: '[3, 1, 2]', mono: true },
              { id: 'c', text: '[3, 2, 1]', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Collections.sort orders the list in place by natural ordering, and ArrayList prints its elements in index order.',
          },
          {
            id: 'java-collections:2',
            type: 'assist',
            question: 'You need average constant-time lookup by key and do not care about order. Which Java collection fits best?',
            options: [
              { id: 'a', text: 'ArrayList', mono: true },
              { id: 'b', text: 'LinkedList', mono: true },
              { id: 'c', text: 'TreeSet', mono: true },
              { id: 'd', text: 'HashMap', mono: true },
            ],
            correctOption: 'd',
            explanation: 'HashMap hashes keys into buckets for average O(1) get and put; TreeSet keeps sorted order at O(log n) and the lists search by position.',
          },
          {
            id: 'java-collections:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `Map<String, Integer> counts = new HashMap<>();
counts.merge("a", 1, Integer::sum);
counts.merge("a", 1, Integer::sum);
System.out.println(counts.get("a"));`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'd',
            explanation: 'merge inserts the value when the key is absent and otherwise combines the old value with the remapping function, so the second call computes 1 + 1.',
          },
          {
            id: 'java-collections:4',
            type: 'assist',
            question: 'Which set implementation keeps elements sorted and offers O(log n) add and contains?',
            options: [
              { id: 'a', text: 'HashSet', mono: true },
              { id: 'b', text: 'LinkedHashSet', mono: true },
              { id: 'c', text: 'TreeSet', mono: true },
              { id: 'd', text: 'CopyOnWriteArraySet', mono: true },
            ],
            correctOption: 'c',
            explanation: 'TreeSet is backed by a balanced tree and maintains comparator order; HashSet is unordered with O(1) average operations and LinkedHashSet only preserves insertion order.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-oop',
    title: 'Java OOP',
    description: 'Classes, records, interfaces and the choices that keep object graphs maintainable.',
    color: '#ff9600',
    lessons: [
      {
        id: 'java-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'java-oop:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `record Point(int x, int y) {}

Point p = new Point(1, 2);
System.out.println(p.x() + p.y());`,
            options: [
              { id: 'a', text: '12', mono: true },
              { id: 'b', text: 'compile error: the fields are private', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'c',
            explanation: 'A record generates accessor methods named after its components, so p.x() is 1 and p.y() is 2; the fields themselves stay private and final.',
          },
          {
            id: 'java-oop:2',
            type: 'assist',
            question: 'Which Java modifier closes a class to extension?',
            options: [
              { id: 'a', text: 'static', mono: true },
              { id: 'b', text: 'sealed', mono: true },
              { id: 'c', text: 'abstract', mono: true },
              { id: 'd', text: 'final', mono: true },
            ],
            correctOption: 'd',
            explanation: 'final forbids subclassing entirely; sealed instead permits only an explicit list of subclasses.',
          },
          {
            id: 'java-oop:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `abstract class Shape { abstract double area(); }
class Square extends Shape {
  double side = 2;
  double area() { return side * side; }
}
Shape s = new Square();
System.out.println(s.area());`,
            options: [
              { id: 'a', text: '2.0', mono: true },
              { id: 'b', text: '4.0', mono: true },
              { id: 'c', text: '0.0', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'b',
            explanation: 'area() is overridden in Square, and Java dispatches on the object\u2019s runtime type, so the call through a Shape reference still runs Square.area().',
          },
          {
            id: 'java-oop:4',
            type: 'assist',
            question: 'Why inject a Logger through a constructor instead of creating one with new inside the class?',
            options: [
              { id: 'a', text: 'Callers can pass a fake in tests and the class stays decoupled' },
              { id: 'b', text: 'Constructors must be public' },
              { id: 'c', text: 'It makes the logger static' },
              { id: 'd', text: 'It avoids inheritance' },
            ],
            correctOption: 'a',
            explanation: 'Constructor injection lets callers choose the implementation, so tests can supply a stub; hard-coding new FileLogger() couples the class to that concrete type.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-functional',
    title: 'Java Functional',
    description: 'Lambdas, streams and the habits that make functions easy to reason about.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'java-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'java-functional:1',
            type: 'select',
            question: 'What does this stream print?',
            code: `List<Integer> nums = List.of(1, 2, 3, 4);
int sum = nums.stream()
    .filter(n -> n % 2 == 0)
    .mapToInt(n -> n * n)
    .sum();
System.out.println(sum);`,
            options: [
              { id: 'a', text: '20', mono: true },
              { id: 'b', text: '10', mono: true },
              { id: 'c', text: '30', mono: true },
              { id: 'd', text: '16', mono: true },
            ],
            correctOption: 'a',
            explanation: 'filter keeps 2 and 4, mapToInt squares them to 4 and 16, and sum adds the squares.',
          },
          {
            id: 'java-functional:2',
            type: 'assist',
            question: 'Which property makes a function pure?',
            options: [
              { id: 'a', text: 'It is declared static' },
              { id: 'b', text: 'It takes no arguments' },
              { id: 'c', text: 'It never throws' },
              { id: 'd', text: 'It returns the same output for the same input and has no side effects' },
            ],
            correctOption: 'd',
            explanation: 'Purity means determinism plus no observable effects; a static or zero-argument method can still read a clock or mutate a field.',
          },
          {
            id: 'java-functional:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `Function<Integer, Integer> inc = x -> x + 1;
Function<Integer, Integer> twice = inc.andThen(inc);
System.out.println(twice.apply(5));`,
            options: [
              { id: 'a', text: '6', mono: true },
              { id: 'b', text: '7', mono: true },
              { id: 'c', text: '10', mono: true },
              { id: 'd', text: '5', mono: true },
            ],
            correctOption: 'b',
            explanation: 'andThen feeds the first function\u2019s result into the second, so inc(5) becomes 6 and inc(6) becomes 7.',
          },
          {
            id: 'java-functional:4',
            type: 'assist',
            question: 'What does Optional.ofNullable(value) express that a bare reference does not?',
            options: [
              { id: 'a', text: 'That the value is always non-null' },
              { id: 'b', text: 'That absence is an expected case callers must handle' },
              { id: 'c', text: 'That the value is immutable' },
              { id: 'd', text: 'That the value is cached' },
            ],
            correctOption: 'b',
            explanation: 'Optional puts "may be absent" into the return type, pushing callers toward map and orElse instead of risking a NullPointerException.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-concurrency',
    title: 'Java Concurrency',
    description: 'Threads, executors and the visibility rules that decide when sharing is safe.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'java-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'java-concurrency:1',
            type: 'select',
            question: 'What does this snippet print?',
            code: `ExecutorService pool = Executors.newFixedThreadPool(2);
Future<Integer> f = pool.submit(() -> 21 * 2);
System.out.println(f.get());
pool.shutdown();`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '42', mono: true },
              { id: 'c', text: 'a Future object', mono: true },
              { id: 'd', text: 'compile error', mono: true },
            ],
            correctOption: 'b',
            explanation: 'submit runs the task on a pool thread and Future.get blocks until the result is ready, so 42 prints.',
          },
          {
            id: 'java-concurrency:2',
            type: 'assist',
            question: 'Two threads increment a shared int with count++ and no synchronization. Why can the final value be too low?',
            options: [
              { id: 'a', text: '++ is read-modify-write and the threads can interleave' },
              { id: 'b', text: 'int overflows' },
              { id: 'c', text: 'Threads share no memory' },
              { id: 'd', text: 'The JIT removes the increment' },
            ],
            correctOption: 'a',
            explanation: 'Both threads may read the same value before either writes back, losing an increment; AtomicInteger or a lock makes the update atomic.',
          },
          {
            id: 'java-concurrency:3',
            type: 'select',
            question: 'What does this snippet print?',
            code: `CompletableFuture<Integer> f = CompletableFuture
    .supplyAsync(() -> 2)
    .thenApply(n -> n + 3);
System.out.println(f.join());`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: 'exception', mono: true },
              { id: 'd', text: '5', mono: true },
            ],
            correctOption: 'd',
            explanation: 'supplyAsync produces 2, thenApply transforms it to 5, and join waits for the chain to finish.',
          },
          {
            id: 'java-concurrency:4',
            type: 'assist',
            question: 'In a BlockingQueue producer-consumer setup, what does take() do when the queue is empty?',
            options: [
              { id: 'a', text: 'Returns null' },
              { id: 'b', text: 'Throws immediately' },
              { id: 'c', text: 'Blocks until an element arrives' },
              { id: 'd', text: 'Spins in a busy loop' },
            ],
            correctOption: 'c',
            explanation: 'take() parks the consumer until an item is available, which makes the queue a safe handoff; poll() returns null instead of waiting.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-machine-coding',
    title: 'Java Machine Coding',
    description: 'Design choices for the small systems interviews ask you to build from scratch.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'java-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'java-machine-coding:1',
            type: 'assist',
            question: 'Which JDK collection would you build an LRU cache on to get O(1) get and eviction?',
            options: [
              { id: 'a', text: 'LinkedHashMap with access-order enabled', mono: true },
              { id: 'b', text: 'ArrayList', mono: true },
              { id: 'c', text: 'TreeMap', mono: true },
              { id: 'd', text: 'PriorityQueue', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Access-order LinkedHashMap moves a key to the end on every get, so the eldest entry is exactly the least recently used one and removal stays O(1).',
          },
          {
            id: 'java-machine-coding:2',
            type: 'select',
            question: 'What does this loop compute?',
            code: `Map<String, Integer> hits = new HashMap<>();
for (String line : lines) {
  hits.merge(line.split(" ")[0], 1, Integer::sum);
}`,
            options: [
              { id: 'a', text: 'The longest line' },
              { id: 'b', text: 'The sorted tokens' },
              { id: 'c', text: 'The number of lines per first token' },
              { id: 'd', text: 'The average token length' },
            ],
            correctOption: 'c',
            explanation: 'Each iteration counts the first word of a line in the map, so the result maps each leading token to how many lines start with it.',
          },
          {
            id: 'java-machine-coding:3',
            type: 'assist',
            question: 'You add jitter to exponential backoff for retries. What problem does jitter address?',
            options: [
              { id: 'a', text: 'A thundering herd of synchronized retries' },
              { id: 'b', text: 'Integer overflow' },
              { id: 'c', text: 'Memory leaks' },
              { id: 'd', text: 'Deadlock in the JVM' },
            ],
            correctOption: 'a',
            explanation: 'Without jitter, clients that failed together retry at the same instants; randomizing the delay spreads the load so the service is not hammered in synchronized bursts.',
          },
          {
            id: 'java-machine-coding:4',
            type: 'select',
            question: 'What does this helper print for the given input?',
            code: `static String slug(String title) {
  return title.toLowerCase()
      .trim()
      .replaceAll("[^a-z0-9]+", "-")
      .replaceAll("(^-|-$)", "");
}
System.out.println(slug("  Hello, World!  "));`,
            options: [
              { id: 'a', text: '"Hello-World"', mono: true },
              { id: 'b', text: '"hello--world"', mono: true },
              { id: 'c', text: '"hello, world"', mono: true },
              { id: 'd', text: '"hello-world"', mono: true },
            ],
            correctOption: 'd',
            explanation: 'Lowercasing and trimming leave "hello, world!", the first regex collapses punctuation runs to - and the second strips the trailing dash.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-strings',
    title: 'Java Strings & text',
    description: 'Java strings are immutable UTF-16 sequences, so edits build new strings or use StringBuilder.',
    color: '#ffc800',
    lessons: [
      {
        id: 'java-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'java-strings:1',
            type: 'assist',
            question: 'What is a Java `String`?',
            options: [
              { id: 'a', text: 'A mutable char array' },
              { id: 'b', text: 'An immutable sequence of UTF-16 code units' },
              { id: 'c', text: 'An immutable sequence of UTF-8 bytes' },
              { id: 'd', text: 'A linked list of characters' },
            ],
            correctOption: 'b',
            explanation: 'String is immutable and its API counts UTF-16 code units, so a supplementary character such as an emoji takes two chars (a surrogate pair). Literals are interned in the string pool.',
          },
          {
            id: 'java-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `String s = " a,b,c ";
String[] parts = s.trim().split(",");
System.out.println(String.join("-", parts) + " " + "banana".replace('a', 'o'));`,
            options: [
              { id: 'a', text: 'a-b-c bonono', mono: true },
              { id: 'b', text: ' a-b-c bonono', mono: true },
              { id: 'c', text: 'a,b,c banana', mono: true },
              { id: 'd', text: 'a-b-c banana', mono: true },
            ],
            correctOption: 'a',
            explanation: 'trim removes the surrounding spaces, split cuts on commas, join glues with - and replace swaps every a for o.',
          },
          {
            id: 'java-strings:3',
            type: 'assist',
            question: 'Which call formats 3.14159 with exactly two decimal places?',
            options: [
              { id: 'a', text: 'String.format("%.2f", 3.14159)', mono: true },
              { id: 'b', text: 'String.format("%s", 3.14159)', mono: true },
              { id: 'c', text: 'String.format("%d", 3.14159)', mono: true },
              { id: 'd', text: '"%.2f" + 3.14159', mono: true },
            ],
            correctOption: 'a',
            explanation: '%.2f is the floating-point conversion with two digits after the decimal point; %s prints the default representation, %d rejects a double at runtime, and + just concatenates.',
          },
          {
            id: 'java-strings:4',
            type: 'select',
            question: 'What does this print?',
            code: `String emoji = "😀";
System.out.println(emoji.length());
System.out.println(emoji.codePointCount(0, emoji.length()));`,
            options: [
              { id: 'a', text: '1 then 1', mono: true },
              { id: 'b', text: '2 then 1', mono: true },
              { id: 'c', text: '2 then 2', mono: true },
              { id: 'd', text: '1 then 2', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Java counts UTF-16 code units, so a supplementary emoji is a surrogate pair of length 2 but one code point; codePointCount gives the real count.',
          },
        ],
      },
    ],
  },
  {
    id: 'java-stdlib',
    title: 'Java Standard library',
    description: "The JDK's java.util, java.time, java.io and java.util.regex packages cover everyday work.",
    color: '#ff86d0',
    lessons: [
      {
        id: 'java-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'java-collections-framework:1',
            type: 'assist',
            question: 'You need fast adds and removals at both ends of a queue. Which collection fits best?',
            options: [
              { id: 'a', text: 'ArrayList', mono: true },
              { id: 'b', text: 'ArrayDeque', mono: true },
              { id: 'c', text: 'TreeSet', mono: true },
              { id: 'd', text: 'HashMap', mono: true },
            ],
            correctOption: 'b',
            explanation: 'ArrayDeque is a resizable circular array with O(1) addFirst/addLast and pollFirst/pollLast; ArrayList shifts elements at the front, and the sorted set and map are not queues.',
          },
          {
            id: 'java-collections-framework:2',
            type: 'assist',
            question: 'Which complexity statement about the Java Collections Framework is correct?',
            options: [
              { id: 'a', text: 'ArrayList.get(i) is O(1), while HashMap.get is O(1) on average and O(n) worst case' },
              { id: 'b', text: 'ArrayList.get(i) is O(n), while HashMap.get is O(1) worst case' },
              { id: 'c', text: 'TreeMap.get is O(1)' },
              { id: 'd', text: 'LinkedList.get(i) is O(1)' },
            ],
            correctOption: 'a',
            explanation: 'ArrayList is an array, so indexing is constant; HashMap hashes for average O(1) but collisions can degrade it. TreeMap is O(log n) and LinkedList indexing is O(n).',
          },
          {
            id: 'java-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;

Deque<String> dq = new ArrayDeque<>(List.of("a", "b"));
dq.addFirst("c");
dq.addLast("d");
System.out.println(dq);`,
            options: [
              { id: 'a', text: '[c, a, b, d]', mono: true },
              { id: 'b', text: '[a, b, c, d]', mono: true },
              { id: 'c', text: '[d, a, b, c]', mono: true },
              { id: 'd', text: '[c, d, a, b]', mono: true },
            ],
            correctOption: 'a',
            explanation: 'addFirst puts c at the head and addLast appends d, and ArrayDeque prints in head-to-tail order.',
          },
          {
            id: 'java-collections-framework:4',
            type: 'select',
            question: 'What does this print?',
            code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

Map<List<Integer>, String> m = new HashMap<>();
List<Integer> k = new ArrayList<>(List.of(1));
m.put(k, "x");
k.add(2);
System.out.println(m.get(List.of(1)));`,
            options: [
              { id: 'a', text: 'x', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: '[1, 2]', mono: true },
              { id: 'd', text: 'an exception' },
            ],
            correctOption: 'b',
            explanation: 'HashMap hashes the key when it is stored; mutating k changes its hashCode and equals, so a lookup with the original content [1] no longer matches the entry.',
          },
        ],
      },
      {
        id: 'java-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'java-stdlib-tour:1',
            type: 'assist',
            question: 'What is `Math.round(-2.5)` in Java?',
            options: [
              { id: 'a', text: '-2', mono: true },
              { id: 'b', text: '-3', mono: true },
              { id: 'c', text: '-2.5', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Math.round rounds half up, toward positive infinity, so -2.5 becomes -2 while 2.5 becomes 3; for a double argument the result is a long.',
          },
          {
            id: 'java-stdlib-tour:2',
            type: 'select',
            question: 'For a file with two lines, what does this print?',
            code: `import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

int n = 0;
try (BufferedReader br = new BufferedReader(new FileReader("in.txt"))) {
  while (br.readLine() != null) n++;
} catch (IOException e) {
  e.printStackTrace();
}
System.out.println(n);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'c',
            explanation: 'readLine returns null at end of file, try-with-resources closes the reader, and n counts the two lines.',
          },
          {
            id: 'java-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `import java.time.LocalDate;

LocalDate d = LocalDate.of(2024, 2, 29);
System.out.println(d.plusYears(1));`,
            options: [
              { id: 'a', text: '2025-02-28', mono: true },
              { id: 'b', text: '2025-03-01', mono: true },
              { id: 'c', text: '2024-02-29', mono: true },
              { id: 'd', text: '2025-02-29', mono: true },
            ],
            correctOption: 'a',
            explanation: 'plusYears adjusts the date, and since 2025 has no Feb 29 it clamps to the last valid day, Feb 28.',
          },
          {
            id: 'java-stdlib-tour:4',
            type: 'assist',
            question: 'What does `"a1b22".replaceAll("[0-9]+", "#")` return?',
            options: [
              { id: 'a', text: '"a#b#"', mono: true },
              { id: 'b', text: '"a#b##"', mono: true },
              { id: 'c', text: '"a1b22"', mono: true },
              { id: 'd', text: '"a#b22"', mono: true },
            ],
            correctOption: 'a',
            explanation: 'replaceAll treats the argument as a regular expression: [0-9]+ matches each run of digits, so 1 and 22 each become a single #.',
          },
        ],
      },
    ],
  },
];
