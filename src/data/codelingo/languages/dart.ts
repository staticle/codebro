/**
 * CodeLingo's Dart course: eleven units from syntax to machine coding.
 *
 * Content is static and client-side, like the DSA roadmap: each lesson is a
 * short run of multiple-choice challenges, and progress is stored separately
 * (`../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const DART_UNITS: CodeLingoUnit[] = [
  {
    id: 'dart-overview',
    title: 'Dart Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'dart-overview',
        title: 'What Dart is',
        challenges: [
          {
            id: 'dart-overview:1',
            type: 'assist',
            question: 'Where can Dart run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              {
                id: 'b',
                text: 'In Flutter apps on mobile, desktop and web, on servers via the Dart VM, and as ahead-of-time compiled native binaries',
              },
              { id: 'c', text: 'Only on the Java virtual machine' },
              { id: 'd', text: 'Only inside HTML pages' },
            ],
            correctOption: 'b',
            explanation:
              'The Dart VM runs source directly (JIT with hot reload), AOT compilation produces native executables, and dart2js targets the web; Flutter is a UI framework built on the same language.',
          },
          {
            id: 'dart-overview:2',
            type: 'select',
            question: "How would you describe Dart's type system?",
            options: [
              { id: 'a', text: 'Dynamically typed: values have no types' },
              {
                id: 'b',
                text: 'Statically checked and strongly typed, with inference for declarations and a dynamic escape hatch',
              },
              { id: 'c', text: 'Untyped: annotations are comments only' },
              { id: 'd', text: 'Types exist only in the editor, not at runtime' },
            ],
            correctOption: 'b',
            explanation:
              'The analyzer and compiler check types before the program runs, every value still carries a type at runtime, var and final infer it, and dynamic opts out of static checking.',
          },
          {
            id: 'dart-overview:3',
            type: 'assist',
            question: 'How does Dart execute code by default?',
            options: [
              { id: 'a', text: 'On many threads that share one mutable heap' },
              {
                id: 'b',
                text: 'Each isolate has its own heap and a single-threaded event loop; asynchronous callbacks wait as events and microtasks',
              },
              { id: 'c', text: 'Without garbage collection, so every object must be freed by hand' },
              { id: 'd', text: 'Everything runs in parallel automatically' },
            ],
            correctOption: 'b',
            explanation:
              'An isolate is an independent unit of memory and execution - isolates communicate by messages, not shared state - the garbage collector reclaims unreachable objects, and Future/Stream callbacks run on the isolate event loop.',
          },
          {
            id: 'dart-overview:4',
            type: 'select',
            question: 'What is distinctive about how Dart is compiled?',
            options: [
              { id: 'a', text: 'It is only interpreted, line by line' },
              {
                id: 'b',
                text: 'The same language runs JIT in development (hot reload) and AOT as a native binary for release, and compiles to JavaScript for the web',
              },
              { id: 'c', text: 'It compiles only to JavaScript' },
              { id: 'd', text: 'It cannot run on the web at all' },
            ],
            correctOption: 'b',
            explanation:
              'JIT gives fast edit-run cycles while developing, AOT produces a self-contained native executable for deployment, and the web target emits JavaScript.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-basics',
    title: 'Dart basics',
    description: 'Null safety, declarations, strings and the object model.',
    color: '#58cc02',
    lessons: [
      {
        id: 'dart-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'dart-basics:1',
            type: 'assist',
            question: "What does Dart's null safety guarantee?",
            options: [
              { id: 'a', text: 'Nulls are impossible at runtime' },
              { id: 'b', text: 'A non-nullable type like String can never hold null; nullability is declared with ?' },
              { id: 'c', text: 'All variables are nullable by default' },
              { id: 'd', text: 'Null checks happen only in debug mode' },
            ],
            correctOption: 'b',
            explanation:
              'The type system tracks nullability: String? may be null and must be checked, while String may not.',
          },
          {
            id: 'dart-basics:2',
            type: 'select',
            question: 'What does this print?',
            code: `final list = [1, 2, 3];
list.add(4);
print(list.length);`,
            options: [
              { id: 'a', text: 'A compile error: final list cannot change' },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '5', mono: true },
              { id: 'd', text: '4', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'final freezes the variable binding, not the object: the list can still be mutated, so it has four elements.',
          },
          {
            id: 'dart-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `String? name;
print(name?.length ?? 0);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: 'A null-check error' },
              { id: 'd', text: '5', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '?. short-circuits to null on a null receiver, and ?? turns that null into 0.',
          },
          {
            id: 'dart-basics:4',
            type: 'assist',
            question: 'What is the difference between `var` and `dynamic` in Dart?',
            options: [
              { id: 'a', text: 'var is always nullable' },
              { id: 'b', text: 'dynamic is only for numbers' },
              { id: 'c', text: 'var infers a static type once; dynamic defers type checking to runtime' },
              { id: 'd', text: 'They are identical' },
            ],
            correctOption: 'c',
            explanation:
              'var keeps compile-time checking with the inferred type, while dynamic disables it, trading safety for flexibility.',
          },
        ],
      },
      {
        id: 'dart-fundamentals-equality',
        title: 'Values & equality',
        challenges: [
          {
            id: 'dart-fundamentals-equality:1',
            type: 'select',
            question: 'What does this print?',
            code: `final a = [1, 2];
final b = [1, 2];
print(a == b);`,
            options: [
              { id: 'a', text: 'true, because both lists hold the same elements' },
              { id: 'b', text: 'false, because List uses identity equality by default' },
              { id: 'c', text: 'A compile error: lists cannot be compared' },
              { id: 'd', text: 'true only inside a Set' },
            ],
            correctOption: 'b',
            explanation:
              'List does not override ==, so two separate lists are never equal; compare element by element or use listEquals from package:collection.',
          },
          {
            id: 'dart-fundamentals-equality:2',
            type: 'assist',
            question: 'For a custom class to work as a Map key or Set element, what must it override?',
            options: [
              { id: 'a', text: 'toString only' },
              { id: 'b', text: '== and hashCode, consistently' },
              { id: 'c', text: 'compareTo only' },
              { id: 'd', text: 'Nothing: objects always compare by value' },
            ],
            correctOption: 'b',
            explanation:
              'Hash-based collections find a bucket by hashCode and then confirm with ==, so equal objects must return the same hash; overriding only one breaks lookups.',
          },
          {
            id: 'dart-fundamentals-equality:3',
            type: 'select',
            question: 'Point overrides == and hashCode by x. What does this print?',
            code: `class Point {
  final int x;
  Point(this.x);
  @override
  bool operator ==(Object o) => o is Point && o.x == x;
  @override
  int get hashCode => x;
}
final a = Point(1);
final b = Point(1);
print(a == b);
print(identical(a, b));`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '== is overridden to compare x, while identical checks whether both references point at the same object - two constructor calls create two objects.',
          },
          {
            id: 'dart-fundamentals-equality:4',
            type: 'select',
            question: 'What does this print?',
            code: `print(1 == 1.0);
print(identical(1, 1.0));`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'num compares numeric value, so int 1 equals double 1.0, but identical sees an int and a double as different objects.',
          },
        ],
      },
      {
        id: 'dart-fundamentals-conversion',
        title: 'Type conversion',
        challenges: [
          {
            id: 'dart-fundamentals-conversion:1',
            type: 'assist',
            question: 'You are converting user input to an int. Why prefer `int.tryParse` over `int.parse`?',
            options: [
              { id: 'a', text: 'tryParse is faster' },
              {
                id: 'b',
                text: 'tryParse returns null for invalid input, while parse throws FormatException',
              },
              { id: 'c', text: 'parse cannot handle negative numbers' },
              { id: 'd', text: 'They are identical' },
            ],
            correctOption: 'b',
            explanation:
              'parse assumes the text is a valid integer and throws otherwise; tryParse returns a nullable int, so an if or ?? can handle bad input.',
          },
          {
            id: 'dart-fundamentals-conversion:2',
            type: 'select',
            question: 'What does this print?',
            code: `final n = int.tryParse('12px');
print(n ?? -1);`,
            options: [
              { id: 'a', text: '12', mono: true },
              { id: 'b', text: '-1', mono: true },
              { id: 'c', text: 'null', mono: true },
              { id: 'd', text: 'A FormatException' },
            ],
            correctOption: 'b',
            explanation:
              "tryParse returns null because '12px' is not a whole number, and ?? replaces that null with -1.",
          },
          {
            id: 'dart-fundamentals-conversion:3',
            type: 'assist',
            question: 'What is the difference between `is` and `as`?',
            options: [
              { id: 'a', text: '`is` casts and `as` only tests' },
              {
                id: 'b',
                text: '`is` tests the type and returns a bool; `as` casts and throws if the object is not of that type',
              },
              { id: 'c', text: 'They are identical' },
              { id: 'd', text: '`as` only works with nullable types' },
            ],
            correctOption: 'b',
            explanation:
              'Use is to branch safely (Dart even promotes the variable after a check) and as to assert a type when you are sure; a failed as throws a TypeError.',
          },
          {
            id: 'dart-fundamentals-conversion:4',
            type: 'select',
            question: 'What does this print?',
            code: `final d = 2.9;
print(d.toInt());
print(d.round());`,
            options: [
              { id: 'a', text: '2 then 3' },
              { id: 'b', text: '3 then 3' },
              { id: 'c', text: '2 then 2' },
              { id: 'd', text: '3 then 2' },
            ],
            correctOption: 'a',
            explanation:
              'toInt truncates toward zero, dropping the fraction, while round goes to the nearest integer.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-types',
    title: 'Dart Types & Privacy',
    description: 'Bounded numeric types, null safety and library-level privacy.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'dart-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'dart-primitive-types:1',
            type: 'assist',
            question: 'What is the superclass of int and double?',
            options: [
              { id: 'a', text: 'Object', mono: true },
              { id: 'b', text: 'num', mono: true },
              { id: 'c', text: 'Comparable', mono: true },
              { id: 'd', text: 'Number', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'num is the shared numeric supertype; Object is above both. Dart has no separate byte or short types.',
          },
          {
            id: 'dart-primitive-types:2',
            type: 'select',
            question: 'How wide is int on the native Dart VM?',
            options: [
              { id: 'a', text: '32 bits' },
              { id: 'b', text: '64 bits' },
              { id: 'c', text: 'Arbitrary precision' },
              { id: 'd', text: '16 bits' },
            ],
            correctOption: 'b',
            explanation:
              '64-bit signed on the VM. Compiled to JavaScript it becomes a double, exact only to 2^53 - 1.',
          },
          {
            id: 'dart-primitive-types:3',
            type: 'select',
            question: 'What is the practical integer limit when compiled to JavaScript?',
            options: [
              { id: 'a', text: '2^63 - 1' },
              { id: 'b', text: '2^53 - 1' },
              { id: 'c', text: '2^31 - 1' },
              { id: 'd', text: 'No limit' },
            ],
            correctOption: 'b',
            explanation:
              'JS numbers are doubles, so integers are exact only through 2^53 - 1. BigInt is the escape hatch; on the VM int is 64-bit and wraps.',
          },
          {
            id: 'dart-primitive-types:4',
            type: 'assist',
            question: 'Which statement about Dart null safety is true?',
            options: [
              { id: 'a', text: 'All types are nullable' },
              { id: 'b', text: 'Only types suffixed with ? are nullable' },
              { id: 'c', text: 'Only primitives are non-nullable' },
              { id: 'd', text: 'null is not allowed' },
            ],
            correctOption: 'b',
            explanation:
              'Sound null safety: String cannot be null, String? can. dynamic and Object? also accept null.',
          },
        ],
      },
      {
        id: 'dart-access-modifiers',
        title: 'Privacy & access',
        challenges: [
          {
            id: 'dart-access-modifiers:1',
            type: 'assist',
            question: 'How do you make a member private in Dart?',
            options: [
              { id: 'a', text: 'private keyword' },
              { id: 'b', text: 'protected keyword' },
              { id: 'c', text: 'Prefix the name with _' },
              { id: 'd', text: '# prefix' },
            ],
            correctOption: 'c',
            explanation:
              'Privacy is per library, not per class: _name is hidden from importers of the library, including from other classes in other libraries.',
          },
          {
            id: 'dart-access-modifiers:2',
            type: 'select',
            question: 'What does a part file share with its library?',
            options: [
              { id: 'a', text: 'Nothing' },
              { id: 'b', text: 'The library privacy scope, so _ members are visible' },
              { id: 'c', text: 'Only imports' },
              { id: 'd', text: 'Only classes' },
            ],
            correctOption: 'b',
            explanation:
              'part files are compiled as one library, so underscore-prefixed names are shared across them.',
          },
          {
            id: 'dart-access-modifiers:3',
            type: 'assist',
            question: 'Does Dart have a public keyword?',
            options: [
              { id: 'a', text: 'Yes, it is required' },
              { id: 'b', text: 'No: public is the default' },
            ],
            correctOption: 'b',
            explanation:
              'There is no public or protected keyword. Underscore means library-private, everything else is public.',
          },
          {
            id: 'dart-access-modifiers:4',
            type: 'select',
            question: 'What does @protected from package:meta do?',
            options: [
              { id: 'a', text: 'Enforces access at runtime' },
              { id: 'b', text: 'An analyzer warning only' },
              { id: 'c', text: 'Makes a member private' },
              { id: 'd', text: 'Exports a member' },
            ],
            correctOption: 'b',
            explanation:
              'Annotations such as @protected and @visibleForTesting are advisory: the analyzer warns, the runtime does not stop you.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-control',
    title: 'Dart control flow',
    description: 'Branching, loops, functions and exception handling.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'dart-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'dart-control:1',
            type: 'select',
            question: 'What does this print?',
            code: `int sum(List<int> xs, {int start = 0}) =>
    xs.fold(start, (a, b) => a + b);
print(sum([1, 2, 3], start: 10));`,
            options: [
              { id: 'a', text: '6', mono: true },
              { id: 'b', text: '10', mono: true },
              { id: 'c', text: '16', mono: true },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'c',
            explanation:
              'start is a named parameter defaulting to 0; passing 10 makes the fold begin at 10 + 1 + 2 + 3.',
          },
          {
            id: 'dart-control:2',
            type: 'assist',
            question: 'In Dart, what does the switch pattern `case [int a, int b]:` match?',
            options: [
              { id: 'a', text: 'A two-element list, binding the elements to a and b' },
              { id: 'b', text: 'Any list with at least two elements' },
              { id: 'c', text: 'A map with two keys' },
              { id: 'd', text: 'A record of two fields only' },
            ],
            correctOption: 'a',
            explanation:
              'List patterns match shape and length, then destructure; a rest element like ... would allow more entries.',
          },
          {
            id: 'dart-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `try {
  throw FormatException('bad');
} on FormatException catch (e) {
  print('caught \${e.message}');
} finally {
  print('done');
}`,
            options: [
              { id: 'a', text: 'done' },
              { id: 'b', text: 'caught bad, then done' },
              { id: 'c', text: 'caught FormatException, then done' },
              { id: 'd', text: 'Nothing: the exception is uncaught' },
            ],
            correctOption: 'b',
            explanation:
              'The matching on clause binds the exception, and finally always runs after the catch.',
          },
          {
            id: 'dart-control:4',
            type: 'assist',
            question: 'Which statement about recursion in Dart is true?',
            options: [
              { id: 'a', text: 'Dart forbids recursion' },
              { id: 'b', text: 'Recursive calls cannot return values' },
              { id: 'c', text: 'Recursion is only allowed in async functions' },
              { id: 'd', text: 'Every recursive function needs a base case to avoid unbounded stack growth' },
            ],
            correctOption: 'd',
            explanation:
              'Without a base case the calls never stop and the program eventually crashes with a stack overflow.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-collections',
    title: 'Dart collections',
    description: 'Lists, maps and sets, plus iteration and sorting.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'dart-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'dart-collections:1',
            type: 'assist',
            question: 'Which Dart collection keeps insertion order and allows duplicate values?',
            options: [
              { id: 'a', text: 'Set' },
              { id: 'b', text: 'HashMap' },
              { id: 'c', text: 'LinkedHashSet' },
              { id: 'd', text: 'List' },
            ],
            correctOption: 'd',
            explanation:
              'List is an ordered sequence with duplicates; Set deduplicates, and Map keys are unique.',
          },
          {
            id: 'dart-collections:2',
            type: 'select',
            question: 'What does this print?',
            code: `final counts = <String, int>{};
for (final w in ['a', 'b', 'a']) {
  counts[w] = (counts[w] ?? 0) + 1;
}
print(counts['a']);`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: 'null', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The ?? substitutes 0 for a missing key, so each a increments from 0 to 1 to 2.',
          },
          {
            id: 'dart-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `final xs = [3, 1, 2];
xs.sort();
print(xs);`,
            options: [
              { id: 'a', text: '[3, 1, 2]', mono: true },
              { id: 'b', text: '[2, 1, 3]', mono: true },
              { id: 'c', text: '[1, 2, 3]', mono: true },
              { id: 'd', text: 'A compile error: List is immutable' },
            ],
            correctOption: 'c',
            explanation:
              'sort mutates the list in place using the natural Comparable order of int.',
          },
          {
            id: 'dart-collections:4',
            type: 'assist',
            question: 'What does `where` do on a Dart Iterable?',
            options: [
              { id: 'a', text: 'Transforms each element' },
              { id: 'b', text: 'Lazily keeps only elements matching a predicate' },
              { id: 'c', text: 'Sorts the elements' },
              { id: 'd', text: 'Consumes the iterable and returns a List' },
            ],
            correctOption: 'b',
            explanation:
              'where returns a lazy filtered Iterable; map transforms, and toList materializes the result.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-oop',
    title: 'Dart OOP',
    description: 'Classes, mixins, interfaces and constructors.',
    color: '#ff9600',
    lessons: [
      {
        id: 'dart-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'dart-oop:1',
            type: 'assist',
            question: 'How does a Dart class use a mixin?',
            options: [
              { id: 'a', text: 'With extends' },
              { id: 'b', text: 'With implements' },
              { id: 'c', text: 'With with, gaining the mixin members without inheritance' },
              { id: 'd', text: 'By marking the class final' },
            ],
            correctOption: 'c',
            explanation:
              'Mixins add behavior along the with clause; a class can mix in several, avoiding single-superclass limits.',
          },
          {
            id: 'dart-oop:2',
            type: 'select',
            question: 'What does this print?',
            code: `class Animal { String speak() => '...'; }
class Dog extends Animal { @override String speak() => 'Woof'; }
final Animal pet = Dog();
print(pet.speak());`,
            options: [
              { id: 'a', text: '...', mono: true },
              { id: 'b', text: 'Woof', mono: true },
              { id: 'c', text: 'A compile error: overriding needs a mixin' },
              { id: 'd', text: 'Dog' },
            ],
            correctOption: 'b',
            explanation:
              'Instance methods are dynamically dispatched, so the runtime type Dog decides, even through an Animal-typed variable.',
          },
          {
            id: 'dart-oop:3',
            type: 'select',
            question: 'What does this print?',
            code: `class Point {
  final int x;
  const Point(this.x);
}
final a = const Point(1);
final b = const Point(1);
print(identical(a, b));`,
            options: [
              { id: 'a', text: 'false, because two objects are created' },
              { id: 'b', text: 'A compile error: const constructors cannot take arguments' },
              { id: 'c', text: 'true only in debug mode' },
              { id: 'd', text: 'true, because identical const instances are canonicalized' },
            ],
            correctOption: 'd',
            explanation:
              'Const constructor calls with the same arguments produce one canonical instance, so identical is true.',
          },
          {
            id: 'dart-oop:4',
            type: 'assist',
            question: 'In Dart, every class implicitly defines:',
            options: [
              { id: 'a', text: 'An interface that other classes can implement' },
              { id: 'b', text: 'A mixin usable with with' },
              { id: 'c', text: 'An abstract superclass' },
              { id: 'd', text: 'A singleton instance' },
            ],
            correctOption: 'a',
            explanation:
              "Dart has no separate interface keyword: a class's public members form an interface, used with implements.",
          },
        ],
      },
    ],
  },
  {
    id: 'dart-functional',
    title: 'Dart functional programming',
    description: 'Closures, lazy iterables, records and composition.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'dart-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'dart-functional:1',
            type: 'assist',
            question: 'Which Dart pair maps each element and then flattens the results?',
            options: [
              { id: 'a', text: 'map followed by expand' },
              { id: 'b', text: 'where followed by sort' },
              { id: 'c', text: 'fold followed by forEach' },
              { id: 'd', text: 'take followed by skip' },
            ],
            correctOption: 'a',
            explanation:
              'expand flattens each mapped iterable into one sequence, which is flatMap in other languages.',
          },
          {
            id: 'dart-functional:2',
            type: 'select',
            question: 'What does this print?',
            code: `final xs = [1, 2, 3, 4];
final total = xs.where((x) => x.isEven).fold(0, (a, b) => a + b);
print(total);`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: '6', mono: true },
              { id: 'd', text: '8', mono: true },
            ],
            correctOption: 'c',
            explanation: 'where keeps 2 and 4, and fold adds them into 6.',
          },
          {
            id: 'dart-functional:3',
            type: 'select',
            question: 'What does this print?',
            code: `final (a, b) = (1, 'one');
print('$a $b');`,
            options: [
              { id: 'a', text: '(1, one)' },
              { id: 'b', text: '1 one' },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: '1 1' },
            ],
            correctOption: 'b',
            explanation:
              "A record pattern destructures the pair, binding a to 1 and b to 'one'.",
          },
          {
            id: 'dart-functional:4',
            type: 'assist',
            question: 'What makes a Dart function a closure?',
            options: [
              { id: 'a', text: 'It is declared with =>' },
              { id: 'b', text: 'It has no parameters' },
              { id: 'c', text: 'It is marked static' },
              { id: 'd', text: 'It captures variables from its surrounding scope' },
            ],
            correctOption: 'd',
            explanation:
              'A closure keeps access to the variables it references, even after the enclosing function returns.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-concurrency',
    title: 'Dart concurrency',
    description: 'The event loop, Futures, Streams and isolates.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'dart-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'dart-concurrency:1',
            type: 'assist',
            question: 'Why can two Dart isolates not share a mutable variable?',
            options: [
              { id: 'a', text: 'Because isolates run only on the main thread' },
              { id: 'b', text: 'Each isolate has its own memory, so they communicate by messages' },
              { id: 'c', text: 'Because Dart has no garbage collector for shared memory' },
              { id: 'd', text: 'Because variables are always final' },
            ],
            correctOption: 'b',
            explanation:
              'Isolation means no shared heap: isolates send copies or transferable objects, which avoids data races.',
          },
          {
            id: 'dart-concurrency:2',
            type: 'select',
            question: 'What is printed?',
            code: `Future<void> main() async {
  print('a');
  await Future(() => print('b'));
  print('c');
}`,
            options: [
              { id: 'a', text: 'a c b', mono: true },
              { id: 'b', text: 'b a c', mono: true },
              { id: 'c', text: 'c b a', mono: true },
              { id: 'd', text: 'a b c', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'await pauses main until the future completes, so b prints before c continues.',
          },
          {
            id: 'dart-concurrency:3',
            type: 'select',
            question: 'What does this print?',
            code: `final controller = StreamController<int>.broadcast();
controller.stream.listen((v) => print('one $v'));
controller.add(1);`,
            options: [
              { id: 'a', text: 'one 1' },
              { id: 'b', text: 'Nothing: broadcast streams need a pause' },
              { id: 'c', text: 'one 1 twice' },
              { id: 'd', text: 'A StateError: stream already listened' },
            ],
            correctOption: 'a',
            explanation:
              'A broadcast stream delivers each event to current subscribers; a single-subscription stream would allow only one listener.',
          },
          {
            id: 'dart-concurrency:4',
            type: 'assist',
            question: "What is the difference between microtasks and events in Dart's event loop?",
            options: [
              { id: 'a', text: 'Events always run before microtasks' },
              { id: 'b', text: 'They are the same queue' },
              { id: 'c', text: 'Microtasks drain completely before the next event is processed' },
              { id: 'd', text: 'Microtasks only exist in isolates' },
            ],
            correctOption: 'c',
            explanation:
              'After each event (or future completion), the loop empties the microtask queue first, so a microtask runs before timers and I/O events.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-machine-coding',
    title: 'Dart machine coding',
    description: 'Choosing structures and APIs for small real systems.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'dart-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'dart-machine-coding:1',
            type: 'assist',
            question: 'Which Dart API is the natural base for an LRU cache with O(1) moves?',
            options: [
              { id: 'a', text: 'List with indexOf' },
              { id: 'b', text: 'LinkedHashMap plus manual access-order bookkeeping, or a map of nodes in a doubly linked list' },
              { id: 'c', text: 'Set with sorting' },
              { id: 'd', text: 'Queue only' },
            ],
            correctOption: 'b',
            explanation:
              "Dart's LinkedHashMap keeps insertion order, not access order, so LRU usually pairs a hash map with a linked list.",
          },
          {
            id: 'dart-machine-coding:2',
            type: 'select',
            question: 'What does this do when called repeatedly?',
            code: `Timer? pending;
void debounce(void Function() action) {
  pending?.cancel();
  pending = Timer(const Duration(milliseconds: 300), action);
}`,
            options: [
              { id: 'a', text: 'Runs action once per call' },
              { id: 'b', text: 'Runs action immediately' },
              { id: 'c', text: 'Cancels the previous timer, so action runs once after calls stop' },
              { id: 'd', text: 'Queues every action forever' },
            ],
            correctOption: 'c',
            explanation:
              "Each call replaces the pending timer; the last call's timer fires after 300 ms of quiet.",
          },
          {
            id: 'dart-machine-coding:3',
            type: 'select',
            question: 'What delay is used before the second retry?',
            code: `for (var i = 0; i < 3; i++) {
  try {
    return await task();
  } catch (_) {
    await Future.delayed(Duration(milliseconds: 100 * (1 << i)));
  }
}`,
            options: [
              { id: 'a', text: '100 ms', mono: true },
              { id: 'b', text: '200 ms', mono: true },
              { id: 'c', text: '300 ms', mono: true },
              { id: 'd', text: 'No delay' },
            ],
            correctOption: 'b',
            explanation:
              '1 << i doubles each round: 100 ms after the first failure, 200 ms after the second.',
          },
          {
            id: 'dart-machine-coding:4',
            type: 'assist',
            question: 'For a pub/sub broker over Streams, which controller lets several widgets listen?',
            options: [
              { id: 'a', text: 'StreamController<int>()', mono: true },
              { id: 'b', text: 'Completer<int>()', mono: true },
              { id: 'c', text: 'Stream.empty()', mono: true },
              { id: 'd', text: 'StreamController<int>.broadcast()', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'A broadcast controller allows many listeners; a single-subscription controller allows one.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-strings',
    title: 'Dart Strings & text',
    description:
      'Immutable UTF-16 text: slicing, splitting, interpolation and the length trap.',
    color: '#ffc800',
    lessons: [
      {
        id: 'dart-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'dart-strings:1',
            type: 'assist',
            question: 'What is a Dart `String` at the representation level?',
            options: [
              { id: 'a', text: 'A mutable list of bytes' },
              { id: 'b', text: 'An immutable sequence of UTF-16 code units' },
              { id: 'c', text: 'An immutable sequence of Unicode code points' },
              { id: 'd', text: 'A linked list of grapheme clusters' },
            ],
            correctOption: 'b',
            explanation:
              'Dart stores strings as UTF-16 code units and a String is immutable; indexing and length count code units, while StringBuffer is the mutable builder.',
          },
          {
            id: 'dart-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `void main() {
  final s = '  hello world  ';
  final parts = s.trim().split(' ');
  print(parts.join('-'));
}`,
            options: [
              { id: 'a', text: '  hello-world  ', mono: true },
              { id: 'b', text: 'hello world', mono: true },
              { id: 'c', text: 'hello-world', mono: true },
              { id: 'd', text: 'A RangeError' },
            ],
            correctOption: 'c',
            explanation:
              'trim removes the surrounding spaces, split breaks on the single space and join rebuilds the two words with a dash.',
          },
          {
            id: 'dart-strings:3',
            type: 'select',
            question: 'What does this print?',
            code: `void main() {
  final name = 'Ada';
  final price = 3;
  print('$name costs \\$\${price * 2}');
}`,
            options: [
              { id: 'a', text: 'Ada costs $6' },
              { id: 'b', text: 'Ada costs $3' },
              { id: 'c', text: 'Ada costs ${price * 2}' },
              { id: 'd', text: 'A compile error: \\$ is not a valid escape' },
            ],
            correctOption: 'a',
            explanation:
              '`$name` interpolates the variable, `\\$` prints a literal dollar sign, and `${price * 2}` interpolates the expression 6.',
          },
          {
            id: 'dart-strings:4',
            type: 'assist',
            question: "Dart strings are UTF-16. What are `'😀'.length` and `'😀'.runes.length`?",
            options: [
              { id: 'a', text: '1 and 1', mono: true },
              { id: 'b', text: '2 and 1', mono: true },
              { id: 'c', text: '2 and 2', mono: true },
              { id: 'd', text: '4 and 1', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The emoji is one code point but a surrogate pair, so it occupies two UTF-16 code units; runes iterates code points, so it counts one.',
          },
        ],
      },
    ],
  },
  {
    id: 'dart-stdlib',
    title: 'Dart Standard library',
    description:
      'dart:core collections plus dart:math, dart:io and dart:convert in everyday use.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'dart-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'dart-collections-framework:1',
            type: 'assist',
            question:
              'You need a FIFO buffer with fast removal from the front. Which Dart type fits best?',
            options: [
              { id: 'a', text: 'List' },
              { id: 'b', text: 'Queue' },
              { id: 'c', text: 'Set' },
              { id: 'd', text: 'Map' },
            ],
            correctOption: 'b',
            explanation:
              'Queue is built for O(1) addLast and removeFirst; removing index 0 from a List shifts every remaining element.',
          },
          {
            id: 'dart-collections-framework:2',
            type: 'assist',
            question:
              'On a growable Dart `List` backed by an array, which operation is amortized O(1)?',
            options: [
              { id: 'a', text: '`removeAt(0)`', mono: true },
              { id: 'b', text: '`insert(0, x)`', mono: true },
              { id: 'c', text: '`add(x)` at the end', mono: true },
              { id: 'd', text: '`indexOf(x)`', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Appending at the end is amortized constant time; the others shift elements or scan the list, which is O(n).',
          },
          {
            id: 'dart-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `void main() {
  final tags = <String>{'b', 'a', 'b'};
  print(tags.join(','));
}`,
            options: [
              { id: 'a', text: 'a,b', mono: true },
              { id: 'b', text: 'b,a', mono: true },
              { id: 'c', text: 'b,a,b', mono: true },
              { id: 'd', text: 'A compile error: a set literal cannot repeat an element' },
            ],
            correctOption: 'b',
            explanation:
              'A set literal drops duplicates, and the default Set is a LinkedHashSet that keeps insertion order: it does not sort, so b stays before a.',
          },
          {
            id: 'dart-collections-framework:4',
            type: 'select',
            question: 'What does this print?',
            code: `class Point {
  final int x;
  Point(this.x);
}

void main() {
  final points = {Point(1), Point(1)};
  print(points.length);
}`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'A compile error: Point cannot be used in a Set' },
            ],
            correctOption: 'c',
            explanation:
              'Without overriding == and hashCode a class keeps identity equality, so the two instances are distinct keys; overriding both consistently would make the set hold one.',
          },
        ],
      },
      {
        id: 'dart-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'dart-stdlib-tour:1',
            type: 'select',
            question: 'What does this print?',
            code: `import 'dart:math';

void main() {
  print(max(3, 7) + sqrt(16).toInt());
}`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '11', mono: true },
              { id: 'c', text: '23', mono: true },
              { id: 'd', text: 'A compile error: sqrt returns double' },
            ],
            correctOption: 'b',
            explanation:
              'max picks 7 and sqrt(16) is 4.0, whose toInt is 4, so the sum is 11; without toInt the expression would be a double.',
          },
          {
            id: 'dart-stdlib-tour:2',
            type: 'assist',
            question: 'Which Dart API reads one line from standard input?',
            options: [
              { id: 'a', text: '`stdin.readLineSync()` from dart:io', mono: true },
              { id: 'b', text: "`File('in.txt').readAsStringSync()`", mono: true },
              { id: 'c', text: '`println()`' },
              { id: 'd', text: '`Console.read()`' },
            ],
            correctOption: 'a',
            explanation:
              'dart:io exposes stdin, stdout and File; readLineSync blocks for one line (returning null at end of input), while readAsStringSync reads a whole file.',
          },
          {
            id: 'dart-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `import 'dart:convert';

void main() {
  final xs = jsonDecode('[1, 2, 3]') as List;
  print(xs.map((x) => x * 2).toList());
}`,
            options: [
              { id: 'a', text: '[1, 2, 3]', mono: true },
              { id: 'b', text: '[2, 4, 6]', mono: true },
              { id: 'c', text: '[3, 6, 9]', mono: true },
              { id: 'd', text: 'A type error: jsonDecode returns a String' },
            ],
            correctOption: 'b',
            explanation:
              'jsonDecode turns the JSON array into a List of ints and map doubles each element; toList materializes the lazy result for printing.',
          },
          {
            id: 'dart-stdlib-tour:4',
            type: 'assist',
            question: 'In a Dart `RegExp`, what does the pattern `\\d+` match?',
            options: [
              { id: 'a', text: 'One or more digits' },
              { id: 'b', text: 'One or more letters' },
              { id: 'c', text: 'Whitespace' },
              { id: 'd', text: 'A literal backslash followed by d' },
            ],
            correctOption: 'a',
            explanation:
              '`\\d` is the digit class and `+` repeats it, so the pattern matches runs of digits.',
          },
        ],
      },
    ],
  },
];
