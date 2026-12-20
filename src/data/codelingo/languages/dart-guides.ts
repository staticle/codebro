/**
 * Curated lesson guides for the Dart CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: each card explains one
 * concept in plain language, with at most a tiny sample, and the lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const DART_GUIDES: Record<string, CodeLingoGuide> = {
  'dart-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where Dart runs, how its type system and memory model work, and the design choice that shapes its tooling. The rest of the course keeps building on these ideas.`,
    },
    {
      title: 'One language, many targets',
      body: `Dart runs in three broad places: the Dart VM (just-in-time, used during development and on servers), ahead-of-time compiled native binaries (release apps), and the web, where dart2js emits JavaScript. Flutter is a UI framework written on top of the language, not a separate dialect. The host decides which APIs exist, so a Flutter app, a server CLI and a web build differ in their surroundings, not in the core language.`,
      code: `void main() {
  print('same language, different hosts');
}`,
    },
    {
      title: 'Types are checked before running',
      body: `Dart is statically typed: the analyzer and compiler check types before the program runs. It is also strongly typed, so a value's type does not silently change at runtime. Inference keeps declarations short - \`var name = 'Ada'\` knows it is a String - while \`dynamic\` opts out of static checking.`,
      code: `var n = 1;        // inferred int
dynamic x = 'a';  // checked at runtime
x = 2;            // allowed
`,
    },
    {
      title: 'Isolates own their memory',
      body: `A Dart program runs in one or more isolates: independent units with their own heap and a single-threaded event loop. Isolates never share mutable state; they send messages instead, which rules out data races by construction. A garbage collector reclaims objects that are no longer reachable, so you rarely free memory by hand.`,
      code: `final result = await Isolate.run(() => heavyComputation());`,
    },
    {
      title: 'Futures queue on the event loop',
      body: `Inside an isolate, asynchronous work is queued on an event loop: \`Future\` and \`Stream\` callbacks wait as events, and microtasks drain before the next event. That is why \`await\` pauses one function without blocking the thread. CPU-bound work blocks the loop unless you move it to another isolate.`,
      code: `Future<void> main() async {
  print('a');
  await Future(() => print('b'));
  print('c'); // a b c
}`,
    },
    {
      title: 'JIT for development, AOT for release',
      body: `The same code can run two ways. During development the Dart VM compiles just-in-time (JIT), so edits can be reloaded in milliseconds - Flutter's hot reload. For release, ahead-of-time (AOT) compilation turns the program into a native executable, while the web target compiles to JavaScript instead.`,
    },
  ],
  'dart-basics': [
    {
      title: 'In this lesson',
      body: `These cards separate names from values: what null safety promises, which keywords freeze what, and how much type checking you keep. Most beginner Dart bugs come from mixing those up.`,
    },
    {
      title: 'Nullability lives in the type',
      body: `A non-nullable type like \`String\` can never hold null; \`String?\` can, and the compiler makes you check it before use. Null safety is sound, meaning the guarantee holds at runtime, not just in the editor.`,
      code: `String name = 'Ada'; // never null
String? nick;        // may be null`,
    },
    {
      title: '?. and ?? handle a nullable value',
      body: `\`?.\` calls a member only when the receiver is not null, and otherwise short-circuits to null. \`??\` then supplies a fallback for that null, so the two compose into a safe default.`,
      code: `String? maybe;
print(maybe?.length ?? 0); // 0`,
    },
    {
      title: '! asserts non-null',
      body: `\`!\` is the opposite of a check: it tells the compiler "this is not null", and throws a runtime error if it actually is. Prefer an \`if\` check or \`??\` whenever null is possible.`,
      code: `String? maybe;
// print(maybe!.length); // throws if maybe is null`,
    },
    {
      title: 'final freezes the binding, not the object',
      body: `A \`final\` variable is assigned once, but the object it points at can still change - a final list can still be mutated. Freezing the contents takes an unmodifiable or const collection.`,
      code: `final list = [1, 2, 3];
list.add(4); // fine: same list, changed contents`,
    },
    {
      title: 'const is a compile-time constant',
      body: `\`const\` needs a value the compiler can compute, and identical const objects are canonicalized into one instance. \`final\` instead allows a runtime value such as \`DateTime.now()\`. Both freeze the binding, not the object.`,
      code: `const second = 60;          // compile-time
final now = DateTime.now();  // runtime, once`,
    },
    {
      title: 'var infers; dynamic defers',
      body: `\`var\` infers one static type and keeps compile-time checking. \`dynamic\` turns checking off and resolves members at runtime, trading safety for flexibility.`,
      code: `var n = 1;   // int from here on
dynamic x = 1;
x = 'one';   // allowed`,
    },
    {
      title: 'late defers initialization',
      body: `\`late\` promises that a variable will be initialized before first use, so a field can be set later instead of at declaration. Reading it too early throws a \`LateInitializationError\` at runtime.`,
      code: `late final String greeting;
void init() => greeting = 'hi';`,
    },
  ],
  'dart-fundamentals-equality': [
    {
      title: 'In this lesson',
      body: `Equality in Dart has two layers: the \`==\` operator that classes can customize and the \`identical\` check that always compares objects. These cards show which one collections and numbers actually use.`,
    },
    {
      title: '== is a method; identity is the default',
      body: `\`a == b\` calls a method that \`Object\` implements as identity, so classes can override it to mean value equality. \`identical(a, b)\` bypasses that and asks whether both references point at the same object.`,
      code: `final a = [1, 2];
print(a == a);      // true: same object
print(a == [1, 2]);  // false: different objects`,
    },
    {
      title: 'Lists compare by identity',
      body: `\`List\` does not override \`==\`, so two lists with equal elements are not equal. Compare element by element, or use \`listEquals\` from \`package:collection\`.`,
      code: `[1, 2] == [1, 2]; // false`,
    },
    {
      title: 'Map and Set trust hashCode, then ==',
      body: `Hash-based collections find a bucket by \`hashCode\`, then confirm with \`==\`. Equal objects must therefore return the same hash, which is why both members are overridden together.`,
      code: `@override
bool operator ==(Object o) => o is P && o.x == x;
@override
int get hashCode => x.hashCode;`,
    },
    {
      title: 'num compares across int and double',
      body: `\`1 == 1.0\` is true because numbers compare by value, not by representation. \`identical\` still sees an int and a double as different objects.`,
      code: `print(1 == 1.0);         // true
print(identical(1, 1.0)); // false`,
    },
  ],
  'dart-fundamentals-conversion': [
    {
      title: 'In this lesson',
      body: `Values arrive as text, as \`Object\`, or as numbers of the wrong kind, and each conversion has a different failure mode. These cards cover parsing, casting and rounding.`,
    },
    {
      title: 'parse throws; tryParse returns null',
      body: `\`int.parse\` assumes the text is valid and throws \`FormatException\` otherwise. \`int.tryParse\` returns a nullable int, so an \`if\` or \`??\` can handle bad input without a try block.`,
      code: `int.parse('42');   // 42
int.tryParse('x'); // null`,
    },
    {
      title: 'is tests; as casts',
      body: `\`is\` tests the type and returns a bool, and Dart promotes the variable inside the branch. \`as\` asserts the type and throws a TypeError if the object is not that type.`,
      code: `if (value is int) print(value + 1); // promoted
final n = value as int;            // throws if wrong`,
    },
    {
      title: 'toInt truncates; round rounds',
      body: `\`toInt\` drops the fraction (truncates toward zero), while \`round\` goes to the nearest integer and \`ceil\`/\`floor\` go up or down. Pick by what the number means, not by habit.`,
      code: `2.9.toInt();   // 2
2.9.round();   // 3
(-2.9).toInt(); // -2`,
    },
    {
      title: 'toString and interpolation differ',
      body: `\`toString()\` is the method that produces a string for any object, and interpolation (\`'$x'\`) calls it automatically. Override it on your own classes so logs and interpolation stay readable.`,
      code: `final n = 42;
print(n.toString() + '!'); // 42!
print('$n!');             // 42!`,
    },
  ],
  'dart-primitive-types': [
    {
      title: 'In this lesson',
      body: `Dart's numbers look simple - \`int\` and \`double\` - but their width depends on the platform and division has a trap. These cards cover the limits and the nullability rules around them.`,
    },
    {
      title: 'num is the shared numeric supertype',
      body: `\`int\` and \`double\` both extend \`num\`, so a \`num\` parameter accepts either. Dart has no separate byte or short types; \`int\` is the only integer type.`,
      code: `num half(num x) => x / 2;
half(3);   // 1.5
half(3.0); // 1.5`,
    },
    {
      title: 'int is 64-bit on the VM',
      body: `On the native Dart VM, \`int\` is a signed 64-bit integer. It wraps on overflow rather than growing, so very large results silently change sign unless you check them.`,
      code: `final big = 9223372036854775807; // 2^63 - 1
print(big + 1); // wraps to a negative number`,
    },
    {
      title: '/ returns double; ~/ keeps int',
      body: `\`/\` always produces a \`double\`, even when both operands are ints. \`~/\` is integer division and \`%\` is the remainder, which is what you want when the result must stay an int.`,
      code: `print(7 / 2);  // 3.5
print(7 ~/ 2); // 3
print(7 % 2);  // 1`,
    },
    {
      title: 'On the web, int is a JS number',
      body: `Compiled to JavaScript, \`int\` becomes a double, exact only up to 2^53 - 1. \`BigInt\` is the escape hatch for larger integers on the web.`,
      code: `final safe = 9007199254740991; // 2^53 - 1
final exact = BigInt.parse('9007199254740993');`,
    },
    {
      title: 'Only ? types are nullable',
      body: `\`String\` cannot be null, \`String?\` can; \`dynamic\` and \`Object?\` also accept null. Nullability is part of the type, so it is checked before the program runs, not at use time.`,
      code: `int a = 1; // non-nullable
int? b;    // defaults to null`,
    },
  ],
  'dart-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Dart has no \`private\` keyword: privacy is a library-level convention built into names. These cards show what an underscore actually hides and which annotations are only advice.`,
    },
    {
      title: 'Privacy is per library',
      body: `A leading underscore hides a name from importers of its library - not just from other classes. Code in the same library still sees it, even from a different class.`,
      code: `int _total = 0;          // private to this library
int get value => _total; // public`,
    },
    {
      title: 'There is no public keyword',
      body: `Everything without an underscore is public, and Dart has no \`public\` or \`protected\` modifier. A library, not a class, is the unit of encapsulation.`,
      code: `class Counter {
  int count = 0;   // public
  int _hidden = 0; // library-private
}`,
    },
    {
      title: 'part files share the library scope',
      body: `A \`part\` file is compiled as one library with its parent, so underscore-prefixed names are visible across the files. Imports belong in the library, not in each part.`,
      code: `// counter.dart
part 'counter_impl.dart';`,
    },
    {
      title: 'Annotations are advisory',
      body: `\`@protected\` and \`@visibleForTesting\` come from \`package:meta\` and only make the analyzer warn. The runtime does not enforce them, so they document intent rather than lock a member.`,
      code: `import 'package:meta/meta.dart';
@protected
int get balance => _balance;`,
    },
  ],
  'dart-control': [
    {
      title: 'In this lesson',
      body: `Control flow is where functions, patterns, loops and errors meet. Each card takes one tool and pins down the exact behavior that bites when you guess.`,
    },
    {
      title: 'Named parameters can have defaults',
      body: `\`{int start = 0}\` is an optional named parameter with a default; callers pass \`start: 10\` to override it. Positional parameters without brackets are required instead.`,
      code: `int sum(List<int> xs, {int start = 0}) => xs.fold(start, (a, b) => a + b);
sum([1, 2, 3], start: 10); // 16`,
    },
    {
      title: 'List patterns match shape and length',
      body: `\`case [int a, int b]:\` matches exactly a two-element list and binds its elements. A rest element (\`...\`) would allow more entries, and a wrong type or length simply fails the match.`,
      code: `switch ([1, 2]) {
  case [int a, int b]: print(a + b); // 3
  case _: print('no match');
}`,
    },
    {
      title: 'on catches only its type',
      body: `\`on FormatException catch (e)\` catches a FormatException and binds it to \`e\`; exceptions of other types skip this clause and propagate. A bare \`catch (e)\` catches everything.`,
      code: `try {
  int.parse('x');
} on FormatException catch (e) {
  print(e.message);
}`,
    },
    {
      title: 'finally always runs',
      body: `A \`finally\` block runs after the try, whether it succeeded, threw or returned. It is the place for cleanup such as closing a socket or a file.`,
      code: `try {
  risky();
} finally {
  close();
}`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive function must stop at some base case, or the calls never end and the program crashes with a stack overflow. Each call also keeps its own parameters on the call stack.`,
      code: `int fact(int n) => n <= 1 ? 1 : n * fact(n - 1);`,
    },
    {
      title: 'if and switch are expressions',
      body: `In Dart 3, \`if\` and \`switch\` can produce values, so you can assign the result instead of branching on statements. A switch expression must be exhaustive over its cases.`,
      code: `final label = switch (n) {
  0 => 'zero',
  < 0 => 'negative',
  _ => 'positive',
};`,
    },
    {
      title: 'Collection literals accept if and for',
      body: `Inside a list, set or map literal you can write \`if\` and \`for\` to build elements conditionally or repeatedly. It keeps construction in one expression instead of a loop full of adds.`,
      code: `final evens = [for (final x in xs) if (x.isEven) x * 2];`,
    },
  ],
  'dart-collections': [
    {
      title: 'In this lesson',
      body: `List, Set and Map look similar but answer different questions: does order matter, can values repeat, and what happens on a missing key? These cards compare them and the lazy methods built on top.`,
    },
    {
      title: 'List is ordered and allows duplicates',
      body: `\`List\` keeps insertion order and repeats values. \`Set\` drops duplicates, and a \`Map\` keeps unique keys with one value each.`,
      code: `[1, 1, 2].length; // 3
{1, 1, 2}.length; // 2`,
    },
    {
      title: 'A missing map key is null',
      body: `Reading an absent key gives null, so \`(counts[w] ?? 0) + 1\` counts safely from zero. Writing the key creates it, which is why the \`??\` pattern is so common.`,
      code: `counts[w] = (counts[w] ?? 0) + 1;`,
    },
    {
      title: 'sort mutates in place',
      body: `\`list.sort()\` reorders the same list using the natural \`Comparable\` order (or a comparator you pass) and returns nothing. Assigning its result gives null, not a sorted copy.`,
      code: `final xs = [3, 1, 2];
xs.sort(); // xs is [1, 2, 3]`,
    },
    {
      title: 'where and map are lazy',
      body: `\`where\` returns a lazy \`Iterable\` that filters on iteration, and \`map\` transforms lazily too. Nothing runs until the result is iterated, and \`toList\` materializes it.`,
      code: `final ys = [1, 2, 3].where((x) => x.isOdd).map((x) => x * 10);
print(ys.toList()); // [10, 30]`,
    },
    {
      title: 'Spread copies a collection',
      body: `\`...\` spreads the elements of another collection into a literal, which composes lists concisely. It copies the elements (references, for objects), so it is not a live view.`,
      code: `final all = [0, ...[1, 2], 3]; // [0, 1, 2, 3]`,
    },
    {
      title: 'if and for inside literals',
      body: `Collection literals accept \`if\` and \`for\`, so you can build a filtered or transformed collection in one expression. The result is still an ordinary List, Set or Map.`,
      code: `final evens = [for (final x in xs) if (x.isEven) x];`,
    },
    {
      title: 'const and unmodifiable lists',
      body: `A \`const\` list is deeply constant, and \`List.unmodifiable\` returns a read-only collection that throws on writes. Use them when a collection should never change after creation.`,
      code: `const fixed = [1, 2];
final readonly = List<int>.unmodifiable([1, 2]);
// readonly.add(3); // UnsupportedError`,
    },
  ],
  'dart-oop': [
    {
      title: 'In this lesson',
      body: `Classes in Dart mix inheritance, interfaces, mixins and constructors - mechanisms that look similar but answer different questions. These cards separate them and show what dispatch and const actually do.`,
    },
    {
      title: 'extends inherits state and behavior',
      body: `\`extends\` gives a subclass the superclass's fields and methods, and it can override methods. Dart allows only one superclass, which is why mixins exist.`,
      code: `class Animal { void breathe() => print('...'); }
class Dog extends Animal { @override void breathe() => print('pant'); }`,
    },
    {
      title: 'implements promises an interface',
      body: `\`implements\` takes no code: the class must provide every member of the interface itself. Any class's public members implicitly define such an interface, so Dart needs no separate \`interface\` keyword.`,
      code: `class Repo implements Store {
  @override
  void save(String s) {}
}`,
    },
    {
      title: 'with mixes in behavior',
      body: `A mixin adds members without inheritance, and a class can mix in several - avoiding the single-superclass limit. Order matters when mixins override the same member.`,
      code: `mixin Logged { void log(String m) => print(m); }
class Bank with Logged {}`,
    },
    {
      title: 'Methods dispatch on the runtime type',
      body: `An overridden instance method is chosen by the object's real type, even when the variable is typed as the base class. That is polymorphism: the call site does not need to know the subclass.`,
      code: `final Animal pet = Dog();
print(pet.speak()); // Woof`,
    },
    {
      title: 'factory constructors can return anything',
      body: `A \`factory\` constructor is not required to create a new instance: it can return a cached object or a subtype. A normal generative constructor always initializes a fresh instance.`,
      code: `class Point {
  final int x;
  Point(this.x);
  factory Point.origin() => Point(0);
}`,
    },
    {
      title: 'const constructors canonicalize',
      body: `Two \`const\` constructor calls with the same arguments produce one shared instance, so \`identical(a, b)\` is true. A non-const call would create two objects.`,
      code: `const a = Point(1);
const b = Point(1);
print(identical(a, b)); // true`,
    },
  ],
  'dart-functional': [
    {
      title: 'In this lesson',
      body: `Functional style treats functions as values: they can be stored, passed and returned, and they remember the scope they came from. These cards cover that plus the lazy pipeline methods built on it.`,
    },
    {
      title: 'Functions are first-class values',
      body: `You can pass a function, return it, and store it in a variable, because functions are objects in Dart. A function type such as \`int Function(int)\` describes what it accepts and returns.`,
      code: `final add = (int a, int b) => a + b;
int apply(int Function(int, int) f, int x) => f(x, 1);
apply(add, 2); // 3`,
    },
    {
      title: 'Closures capture their scope',
      body: `A closure keeps access to the variables it references, even after the enclosing function returns. That lets a factory hold private state without a class.`,
      code: `final add = (int a) => (int b) => a + b;
add(2)(3); // 5`,
    },
    {
      title: 'expand flattens what map produces',
      body: `\`map\` turns each element into an iterable; \`expand\` concatenates them into one sequence. That pair is \`flatMap\` in other languages.`,
      code: `[[1], [2, 3]].expand((x) => x); // (1, 2, 3)`,
    },
    {
      title: 'where filters lazily',
      body: `\`where\` returns a lazy \`Iterable\` that keeps only elements matching the predicate; nothing runs until it is iterated. Chain it with \`map\` and materialize with \`toList\` when you need a List.`,
      code: `[1, 2, 3].where((x) => x.isOdd); // lazy`,
    },
    {
      title: 'fold reduces to one value',
      body: `\`fold\` threads an accumulator through the iterable with a combining function and returns the final value. Unlike \`reduce\`, it takes an initial value, so an empty iterable has a defined result.`,
      code: `[2, 4].fold(0, (a, b) => a + b); // 6`,
    },
    {
      title: 'Records group values and destructure',
      body: `A record is a fixed-size group of fields, like \`(1, 'one')\`, with structural equality. A record pattern \`final (a, b) = ...\` binds each field to a name.`,
      code: `final (a, b) = (1, 'one');
print('$a $b'); // 1 one`,
    },
  ],
  'dart-concurrency': [
    {
      title: 'In this lesson',
      body: `Dart has one thread per isolate but never blocks on I/O: work is queued and resumed. The order in which things resume explains most "why did my print come last?" bugs.`,
    },
    {
      title: 'Isolates do not share memory',
      body: `Each isolate has its own heap, so two isolates cannot share a mutable variable; they communicate by sending messages. That isolation is what avoids data races.`,
      code: `final port = ReceivePort();
await Isolate.spawn(worker, port.sendPort);`,
    },
    {
      title: 'await pauses the function, not the thread',
      body: `At \`await\`, control returns to the event loop and resumes when the future completes - so the prints stay in source order: a, b, c. Other events can run in between, but this function simply waits.`,
      code: `Future<void> main() async {
  print('a');
  await Future(() => print('b'));
  print('c'); // a b c
}`,
    },
    {
      title: 'Microtasks drain before the next event',
      body: `After each event (or future completion) the event loop empties the microtask queue first. Microtasks therefore run before timers and I/O events, which are queued as later events.`,
      code: `Future.microtask(() => print('micro'));
Timer.run(() => print('timer')); // micro, then timer`,
    },
    {
      title: 'Future is one value, Stream is many',
      body: `A \`Future\` completes once with a value or an error, while a \`Stream\` delivers many events over time. Await a future; listen to or await-for a stream.`,
      code: `final one = await Future.value(1);
await for (final x in Stream.fromIterable([1, 2])) {}`,
    },
    {
      title: 'Broadcast streams allow many listeners',
      body: `A single-subscription stream allows one listener, while \`StreamController.broadcast()\` delivers each event to every current subscriber. That is the right choice for a pub/sub broker.`,
      code: `final bus = StreamController<int>.broadcast();
bus.stream.listen(print);
bus.add(1);`,
    },
    {
      title: 'Async is concurrency, not parallelism',
      body: `One isolate runs one thing at a time on its event loop; async code interleaves at awaits rather than running simultaneously. For CPU-bound work, start another isolate.`,
      code: `// Interleaved, not parallel:
await Future.wait([fetchA(), fetchB()]);`,
    },
  ],
  'dart-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a map, a timer, a counter. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'LinkedHashMap keeps insertion order',
      body: `Dart's default \`Map\` is a \`LinkedHashMap\`: it iterates in insertion order, not access order. An LRU cache therefore pairs the map with a doubly linked list (or manually reinserts on access).`,
      code: `final m = <String, int>{'a': 1, 'b': 2};
m.remove('a'); m['a'] = 1; // 'a' is newest again`,
    },
    {
      title: 'Debounce replaces the pending timer',
      body: `Each call cancels the previous timer and starts a new one, so the action runs once after calls stop for the delay. Throttle instead allows one call per interval.`,
      code: `pending?.cancel();
pending = Timer(const Duration(milliseconds: 300), action);`,
    },
    {
      title: 'Backoff doubles each retry',
      body: `\`100 * (1 << i)\` gives 100 ms after the first failure, 200 after the second, 400 after the third: exponential backoff. A cap bounds the wait, and jitter keeps clients from retrying in lockstep.`,
      code: `await Future.delayed(Duration(milliseconds: 100 * (1 << i)));`,
    },
    {
      title: 'Broadcast streams allow many listeners',
      body: `A \`StreamController<T>()\` supports one listener; \`.broadcast()\` delivers each event to every current subscriber. A pub/sub broker needs the broadcast form.`,
      code: `final bus = StreamController<String>.broadcast();`,
    },
    {
      title: 'Completer and StreamController are the two ends',
      body: `A \`Completer\` exposes a \`Future\` you finish later; a \`StreamController\` is the publishing side of a stream. Close what you open and keep ownership one-way.`,
      code: `final c = Completer<int>();
c.future.then(print);
c.complete(42);`,
    },
  ],
  'dart-strings': [
    {
      title: 'In this lesson',
      body: `Dart strings look like arrays of characters, but they are immutable UTF-16 sequences with their own counting rules. These cards cover what that means when you edit, build and measure text.`,
    },
    {
      title: 'A String is immutable UTF-16',
      body: `Dart stores text as UTF-16 code units, and every operation returns a new string instead of editing in place. Indexing and \`length\` count those units, not visible characters.`,
      code: `final s = 'abc';
print(s.toUpperCase()); // ABC
print(s);               // abc`,
    },
    {
      title: 'StringBuffer builds text efficiently',
      body: `\`StringBuffer\` is the mutable builder for repeated appends: it avoids creating a new string at every step. Call \`toString()\` once at the end.`,
      code: `final b = StringBuffer();
for (final w in ['a', 'b']) b.write(w);
print(b.toString()); // ab`,
    },
    {
      title: 'trim, split and join chain',
      body: `\`trim\` removes surrounding whitespace, \`split\` breaks on a delimiter and \`join\` rebuilds. Each returns a new value, so they compose: \`s.trim().split(' ').join('-')\`.`,
      code: `' a b '.trim().split(' ').join('-'); // a-b`,
    },
    {
      title: 'Interpolation: $name or ${expression}',
      body: `\`$name\` inserts a variable and \`\${expression}\` inserts any expression. Escape a literal dollar sign with a backslash.`,
      code: `print('Ada costs \${3 * 2}'); // Ada costs 6`,
    },
    {
      title: 'length counts units, runes counts points',
      body: `An emoji is one code point but a surrogate pair, so \`'😀'.length\` is 2 while \`runes.length\` is 1. Grapheme clusters (what a user sees) can differ again.`,
      code: `const s = '😀';
print(s.length);       // 2
print(s.runes.length); // 1`,
    },
  ],
  'dart-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards cover the built-ins' real performance and the identity rules that decide whether a lookup hits.`,
    },
    {
      title: 'List and Queue have different ends',
      body: `A growable \`List\` is fast at the end: \`add\` is amortized O(1), but insert or remove at the front shifts every element (O(n)). \`Queue\` is O(1) at both ends, which makes it the FIFO choice.`,
      code: `final q = Queue<int>()..addAll([1, 2]);
q.addFirst(0);
q.removeFirst(); // 0`,
    },
    {
      title: 'Hash collections are average O(1)',
      body: `\`HashMap\` and \`HashSet\` find an element by hashing its key, so lookup, insert and remove are O(1) on average. Worst case degrades with many collisions, and the default linked variants iterate in insertion order.`,
      code: `final seen = <int>{};
seen.add(1);      // average O(1)
seen.contains(1); // average O(1)`,
    },
    {
      title: 'Sorted collections are O(log n)',
      body: `\`SplayTreeMap\` and \`SplayTreeSet\` keep their elements sorted and cost O(log n) per operation. Use them when you need ordered iteration or range queries, not just membership.`,
      code: `final sorted = SplayTreeSet<int>()..addAll([3, 1, 2]);
print(sorted); // {1, 2, 3}`,
    },
    {
      title: 'Set literals dedupe in insertion order',
      body: `The default \`Set\` is a \`LinkedHashSet\`: duplicates are dropped and iteration keeps insertion order - it does not sort. A set literal is the shortest way to deduplicate a list.`,
      code: `<String>{'b', 'a', 'b'}.join(','); // b,a`,
    },
    {
      title: 'Sets and maps use == and hashCode',
      body: `Without overriding both, an object compares by identity, so two \`Point(1)\` instances are distinct keys. Override them consistently and the set would hold one.`,
      code: `final points = {Point(1), Point(1)};
print(points.length); // 2 without ==/hashCode`,
    },
  ],
  'dart-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few libraries carry most day-to-day work - and each has a sharp edge worth knowing before it bites.`,
    },
    {
      title: 'dart:math has max, sqrt and Random',
      body: `\`sqrt\` returns a \`double\`, so convert with \`toInt\` before mixing it with ints: \`max(3, 7) + sqrt(16).toInt()\` is 11. \`Random\` lives here too.`,
      code: `import 'dart:math';
print(max(3, 7) + sqrt(16).toInt()); // 11`,
    },
    {
      title: 'dart:io reads stdin and files',
      body: `\`stdin.readLineSync()\` blocks for one line (null at end of input), while \`File(...).readAsStringSync()\` reads a whole file. \`stdout\` writes back out.`,
      code: `import 'dart:io';
final line = stdin.readLineSync();`,
    },
    {
      title: 'jsonDecode returns dynamic',
      body: `\`jsonDecode\` gives \`dynamic\`, so cast the shape you expect (\`as List\`) before using it; \`jsonEncode\` goes the other way. A wrong cast fails at runtime, not at compile time.`,
      code: `final xs = jsonDecode('[1, 2, 3]') as List;`,
    },
    {
      title: '\\d+ matches digit runs',
      body: `In a \`RegExp\`, \`\\d\` is the digit class and \`+\` repeats it, so \`\\d+\` matches one or more digits. \`firstMatch\` returns the first match with its groups.`,
      code: `RegExp(r'\\d+').firstMatch('a12')?.group(0); // 12`,
    },
    {
      title: 'parse throws; tryParse returns null',
      body: `\`int.parse\` throws \`FormatException\` on bad input, while \`int.tryParse\` returns null - use the latter when the input may be invalid. The same pair exists for \`double\` and \`num\`.`,
      code: `int.parse('42');   // 42
int.tryParse('x'); // null`,
    },
  ],
};
