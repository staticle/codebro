/**
 * Curated lesson guides for the PHP CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const PHP_GUIDES: Record<string, CodeLingoGuide> = {
  'php-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where PHP runs, how values carry types, and the request model and array type that shape everything else.`,
    },
    {
      title: 'PHP runs on the server',
      body: `PHP is a server-side language: a web server or PHP-FPM executes the script for each request and sends the output to the browser. The same code also runs from the command line for scripts and tests.`,
      code: `<?php
echo "Hello from the server";
// the browser only receives the output`,
    },
    {
      title: 'Types belong to values',
      body: `PHP is dynamically typed: a variable is just a name, and the value it holds carries the type. You can add optional declarations to parameters, returns and properties, and \`declare(strict_types=1)\` makes those checks exact.`,
      code: `$x = 1;      // int
$x = "one";  // now a string
function twice(int $n): int { return $n * 2; }`,
    },
    {
      title: 'Each request starts from scratch',
      body: `PHP is share-nothing: memory, globals and objects live for one request and are discarded at the end. State that must survive - a login, a cart - is stored in sessions, databases or caches, not in a variable.`,
      code: `// request 1
$_SESSION['cart'] = ['book'];
// request 2: variables are gone, the session is reloaded`,
    },
    {
      title: 'Concurrency is many workers',
      body: `A server or FPM pool runs many independent worker processes, each handling one request at a time. That is how PHP serves traffic concurrently despite sharing no memory between requests.`,
      code: `// 8 FPM workers => up to 8 requests at once
// each worker is a separate process with its own memory`,
    },
    {
      title: 'Arrays are ordered maps',
      body: `A PHP array is a hash table of key => value pairs that remembers insertion order. The same type acts as a list, a dictionary, a stack and a queue, which is why there are so many array functions.`,
      code: `$list = [10, 20];        // keys 0, 1
$map  = ["name" => "Ada"];
$list[] = 30;            // push
echo $map["name"];`,
    },
  ],
  'php-basics': [
    {
      title: 'In this lesson',
      body: `Loose comparison, truthiness, null fallbacks and strict types are the first four rules that decide what a PHP expression actually does. These cards separate them so you can predict the result instead of guessing.`,
    },
    {
      title: '== converts before comparing',
      body: `The loose equality operator \`==\` converts its operands to a common type and then compares them, so the string "5" equals the integer 5. That convenience hides the original types, which is why a bug can look impossible when a value is printed.`,
      code: `$a = "5"; $b = 5;
var_dump($a == $b);   // true: "5" becomes 5`,
    },
    {
      title: '=== compares type and value',
      body: `The strict equality operator \`===\` skips the conversion and returns true only when both operands have the same type and the same value. Prefer it by default, and switch to \`==\` only when coercion is the point.`,
      code: `$a = "5"; $b = 5;
var_dump($a === $b);  // false: string vs int`,
    },
    {
      title: 'Some values are falsy',
      body: `In a boolean context \`false\`, \`0\`, \`0.0\`, \`""\`, \`"0"\`, \`null\` and \`[]\` count as false. Everything else is truthy - including the strings "false" and " " - so an \`if\` on a string is not a check for a word.`,
      code: `var_dump((bool) "0");      // false
var_dump((bool) "false");  // true
var_dump((bool) " ");      // true`,
    },
    {
      title: '?? supplies a fallback',
      body: `The null-coalescing operator \`??\` returns its left operand unless that is null or undefined, in which case it returns the right one. Unlike \`||\`, it does not replace 0 or "", so it is the right default for values that may legitimately be empty.`,
      code: `$name = null;
echo $name ?? "guest";   // guest
echo 0 ?? 5;             // 0, unlike 0 || 5`,
    },
    {
      title: 'strict_types enforces declarations',
      body: `\`declare(strict_types=1)\` makes calls to functions with type declarations check the argument types without coercion. It applies per file and changes only those calls - not \`==\`, and not variable types.`,
      code: `declare(strict_types=1);
function twice(int $n): int { return $n * 2; }
twice("5");   // TypeError, no coercion`,
    },
  ],
  'php-fundamentals-scope': [
    {
      title: 'In this lesson',
      body: `Functions do not share variables with the code that calls them, and PHP scopes names per function rather than per block. Knowing this explains most "why is my variable unchanged?" bugs.`,
    },
    {
      title: 'A function has its own scope',
      body: `Each function call gets a fresh local scope: variables created inside are invisible outside, and outer variables are invisible inside unless passed in. That is why incrementing \`$count\` in a function leaves the caller's \`$count\` untouched.`,
      code: `$count = 1;
function bump() { $count = 99; }
bump();
echo $count;   // 1`,
    },
    {
      title: 'global reaches the outer variable',
      body: `The \`global\` keyword binds a local name to the global variable, so writes are visible outside; \`$GLOBALS["name"]\` does the same. Prefer parameters and return values, because globals make data flow hard to follow.`,
      code: `$total = 0;
function add(int $n): void {
    global $total;
    $total += $n;
}
add(5);   // $total is now 5`,
    },
    {
      title: 'static keeps a value between calls',
      body: `A \`static\` local is initialized once and keeps its value for every later call of the same function. It is the classic way to implement a counter or a memo without a global variable.`,
      code: `function counter(): int {
    static $n = 0;
    return ++$n;
}
echo counter(), counter();   // 12`,
    },
    {
      title: 'PHP has no block scope',
      body: `Braces group code but do not hide names: a variable assigned inside \`if\`, \`for\` or \`while\` exists for the rest of the function or file. Only functions, methods and closures create a new scope.`,
      code: `if (true) {
    $inside = "kept";
}
echo $inside;   // kept`,
    },
  ],
  'php-fundamentals-type-juggling': [
    {
      title: 'In this lesson',
      body: `PHP converts values between types automatically in many operations, which is convenient and occasionally surprising. These cards show the conversions you meet most, and when to test the type explicitly.`,
    },
    {
      title: 'Numeric strings behave like numbers',
      body: `A numeric string such as "5" or "1e2" is converted to a number by arithmetic and by loose comparison. Strings that do not look numeric are not converted the same way, which is where PHP comparison rules have changed across versions.`,
      code: `echo "5" + "3";        // 8
echo "5" . "3";        // 53 - concatenation, not math
var_dump(100 == "1e2"); // true`,
    },
    {
      title: '== converts, === does not',
      body: `Loose equality converts both sides to a common type first; strict equality returns true only when the values and the types match. So \`null == false\` is true while \`null === false\` is false, and \`0 == "0"\` is true while \`0 === "0"\` is not.`,
      code: `var_dump(null == false);   // true
var_dump(null === false);  // false
var_dump(0 == "0");        // true
var_dump(0 === "0");       // false`,
    },
    {
      title: 'Casts read the leading number',
      body: `An explicit cast such as \`(int)\` or \`(float)\` converts a value to that type. For a string it reads the leading number and ignores the rest, so \`(int) "12abc"\` is 12 and \`(int) "abc"\` is 0.`,
      code: `echo (int) "12abc";   // 12
echo (int) "abc";     // 0
echo (int) "3.9";     // 3 - truncates, no rounding`,
    },
    {
      title: 'is_numeric checks the whole string',
      body: `\`is_numeric\` answers whether the entire string looks like a number, so it is the safe test before arithmetic. A cast is more permissive: it accepts a numeric prefix that \`is_numeric\` rejects.`,
      code: `var_dump(is_numeric("12abc")); // false
var_dump((int) "12abc");       // 12`,
    },
  ],
  'php-primitive-types': [
    {
      title: 'In this lesson',
      body: `PHP groups its types into scalars, compound types and special values, and its integers have a fixed machine size. These cards cover that family tree and what happens at the edges of \`int\`.`,
    },
    {
      title: 'Scalars, compound and special types',
      body: `\`bool\`, \`int\`, \`float\` and \`string\` are scalars - a single value. \`array\` and \`object\` are compound types that hold other values, while \`null\` and \`resource\` are special cases.`,
      code: `$scalar = [true, 1, 1.5, "x"];      // bool, int, float, string
$compound = [[1], new stdClass()]; // array, object`,
    },
    {
      title: 'int is 64-bit on 64-bit builds',
      body: `PHP's \`int\` is a platform-sized signed integer: 64 bits on a 64-bit build, so the largest value is 2^63 - 1. A 32-bit build tops out much lower, which is why portable code checks \`PHP_INT_SIZE\` when the range matters.`,
      code: `echo PHP_INT_MAX;   // 9223372036854775807 on 64-bit
echo PHP_INT_SIZE;  // 8 bytes`,
    },
    {
      title: 'Overflow becomes a float',
      body: `Arithmetic past \`PHP_INT_MAX\` silently promotes the result to \`float\`, which loses precision for large values. \`bcmath\` or \`GMP\` keep exact big integers when money or ids need them.`,
      code: `var_dump(PHP_INT_MAX + 1);
// float(9.2233720368547758E+18)`,
    },
    {
      title: 'strict_types checks function calls',
      body: `Without strict types, a numeric string is coerced to fit an \`int\` parameter; with \`declare(strict_types=1)\` a mismatch throws a \`TypeError\`. The setting is per file and affects only calls with declared types.`,
      code: `declare(strict_types=1);
function twice(int $n): int { return $n * 2; }
twice("5");   // TypeError`,
    },
  ],
  'php-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Visibility decides who may read a property or call a method, and readonly adds a second, independent restriction. These cards cover the four modifiers you will actually use.`,
    },
    {
      title: 'public is the default',
      body: `A method or property with no modifier is \`public\`: reachable from anywhere, inside and outside the class. You only write a modifier to narrow that access.`,
      code: `class A { function go() {} }   // public
(new A())->go();              // callable from outside`,
    },
    {
      title: 'protected reaches subclasses',
      body: `\`protected\` is visible inside the class, its subclasses and its parent classes - but not to outside code. It is the modifier for state that an inheritance tree shares.`,
      code: `class A { protected int $n = 0; }
class B extends A { function read(): int { return $this->n; } }`,
    },
    {
      title: 'private stops at the class',
      body: `\`private\` is visible only inside the class that declares it. Subclasses cannot see it - though they may declare their own member with the same name, which is a different variable.`,
      code: `class A { private int $n = 0; }
class B extends A { /* $n is invisible here */ }`,
    },
    {
      title: 'readonly allows one write',
      body: `A \`readonly\` property can be initialized once from the declaring scope, then any further write throws. It is independent of visibility: a readonly property can still be public or protected.`,
      code: `class Account {
    public readonly string $id;
    function __construct(string $id) { $this->id = $id; }
}`,
    },
  ],
  'php-control': [
    {
      title: 'In this lesson',
      body: `Loops and functions carry most PHP logic, and the small keywords change the flow more than they look. These cards cover skipping, sharing, packing arguments and catching errors.`,
    },
    {
      title: 'continue skips the rest of the round',
      body: `Inside \`foreach\` or a loop, \`continue\` jumps to the next iteration while \`break\` leaves the loop entirely. Anything after \`continue\` in that round is skipped.`,
      code: `foreach ([1, 2, 3, 4] as $n) {
    if ($n % 2 === 0) continue;
    echo $n;   // 13
}`,
    },
    {
      title: '& passes by reference',
      body: `Prefixing a parameter with \`&\` makes the function share the caller's variable, so changes inside are visible outside. Without it, PHP passes a copy - for arrays, a copy-on-write handle that separates when either side writes.`,
      code: `function bump(array &$xs) { $xs[] = 1; }
$xs = [];
bump($xs);
print_r($xs);   // [1]`,
    },
    {
      title: '... packs extra arguments',
      body: `A variadic parameter \`...$nums\` gathers all remaining arguments into an array, which is why \`array_sum\` can add them. The parameter must come last, and its type applies to every collected argument.`,
      code: `function sum(int ...$nums): int {
    return array_sum($nums);
}
echo sum(1, 2, 3);   // 6`,
    },
    {
      title: 'Throwable is the shared base',
      body: `Both \`Exception\` and \`Error\` implement \`Throwable\`, so one \`catch (Throwable $e)\` handles either. Catch the most specific type first, because PHP uses the first matching block.`,
      code: `try {
    throw new RuntimeException("x");
} catch (Throwable $e) {
    echo $e->getMessage();   // x
}`,
    },
    {
      title: 'finally always runs',
      body: `A \`finally\` block runs whether the \`try\` succeeded, returned or threw, which makes it the place for cleanup such as closing a file. It runs even when a \`return\` is already on its way out.`,
      code: `function f() {
    try { return "done"; }
    finally { echo "always"; }
}
echo f();   // alwaysdone`,
    },
  ],
  'php-collections': [
    {
      title: 'In this lesson',
      body: `One type - the array - serves as list, map, stack and queue in PHP, and the array functions decide which shape you get. These cards cover the ordered-map core and the helpers that operate on it.`,
    },
    {
      title: 'A PHP array is an ordered map',
      body: `Every array is a hash table of \`key => value\` pairs that remembers insertion order. Integer and string keys can mix in one array, and that one type serves as list, map, stack and queue.`,
      code: `$map = ["name" => "ada", 0 => "first"];
echo $map["name"];   // ada
echo $map[0];        // first`,
    },
    {
      title: 'push and pop make a stack',
      body: `\`array_push\` adds at the end and \`array_pop\` removes the last element, so the most recent one comes back first - last in, first out. That is a stack, built from a plain array.`,
      code: `$stack = [1];
array_push($stack, 2);
echo array_pop($stack);   // 2`,
    },
    {
      title: 'usort sorts with your comparator',
      body: `\`usort\` reorders the array with your callback, and it discards the original keys. The spaceship operator \`<=>\` returns -1, 0 or 1 for less, equal or greater, which is exactly what a comparator must return.`,
      code: `$users = [["age" => 54], ["age" => 36]];
usort($users, fn($a, $b) => $a["age"] <=> $b["age"]);
echo $users[0]["age"];   // 36`,
    },
    {
      title: 'array_count_values counts duplicates',
      body: `It returns \`value => count\` for every distinct value, which is the direct way to tally a list. It works on ints and strings; \`array_flip\` instead swaps keys and values and loses duplicates.`,
      code: `$counts = array_count_values(["a", "b", "a"]);
echo $counts["a"];   // 2`,
    },
  ],
  'php-oop': [
    {
      title: 'In this lesson',
      body: `PHP's object model mixes single inheritance with interfaces and traits, and a few keywords decide which class a name resolves to. These cards cover reuse, contracts and the members that stay hidden.`,
    },
    {
      title: 'Traits copy methods into a class',
      body: `A trait is a bundle of method implementations for horizontal reuse across unrelated classes. It is not a type: it cannot be instantiated or used as a type hint, unlike an interface.`,
      code: `trait Loggable { function log(): void { echo "log"; } }
class Repo { use Loggable; }
(new Repo())->log();`,
    },
    {
      title: 'Interfaces are contracts',
      body: `An interface only declares what must exist, with no implementation. Any class that implements it promises those methods, and type hints can then rely on the interface rather than a concrete class.`,
      code: `interface Shape { function area(): float; }
class Square implements Shape {
    function area(): float { return 4.0; }
}`,
    },
    {
      title: 'Abstract classes share code',
      body: `An abstract class can implement part of a contract and leave abstract methods to subclasses. A subclass satisfies an interface through its parent, so the promise is made once and inherited.`,
      code: `abstract class Base implements Shape {
    function describe(): string { return "area " . $this->area(); }
}
class Square extends Base { function area(): float { return 4.0; } }`,
    },
    {
      title: 'self is the declaring class, static the runtime class',
      body: `\`self::\` resolves where the code is written, while \`static::\` uses late static binding, so an inherited method sees the subclass that was actually called. That is why factory methods in libraries return \`static\`.`,
      code: `class A { static function who() { return static::class; } }
class B extends A {}
echo B::who();   // B (self::class would give A)`,
    },
    {
      title: 'private is still usable inside the class',
      body: `\`private\` hides a member from outside code and subclasses, but the class's own methods can read and write it freely. Encapsulation protects the boundary, not the class from itself.`,
      code: `final class Counter {
    private int $n = 0;
    function inc(): int { return ++$this->n; }
}
(new Counter())->inc();   // 1`,
    },
    {
      title: 'final blocks inheritance',
      body: `\`final\` on a class means nothing may extend it; on a method it means nothing may override it. It restricts subclassing only - instances still work normally, and final is about design intent, not visibility.`,
      code: `final class Money {}
// class Euro extends Money {}   // fatal error`,
    },
  ],
  'php-functional': [
    {
      title: 'In this lesson',
      body: `Functional style in PHP is mostly closures plus the array functions that accept them. These cards cover capturing state, transforming data and composing small functions.`,
    },
    {
      title: 'Array functions chain into pipelines',
      body: `\`array_filter\` keeps the elements your callback accepts and \`array_map\` rewrites each survivor. Chained, they transform data without a loop. Because \`array_filter\` keeps the original keys, the pipeline often ends with \`array_values\` or \`implode\`.`,
      code: `$evens = array_filter([1, 2, 3, 4], fn($n) => $n % 2 === 0);
echo implode(",", array_map(fn($n) => $n * 2, $evens));   // 4,8`,
    },
    {
      title: 'use captures by value',
      body: `A classic \`function\` closure sees only the variables listed in \`use\`, and it captures them by value at the moment the closure is created. Later changes to the outer variable are not seen inside.`,
      code: `$x = 2;
$f = function ($n) use ($x) { return $n * $x; };
$x = 10;
echo $f(3);   // 6: the captured copy stayed 2`,
    },
    {
      title: 'use & captures by reference',
      body: `Adding \`&\` in the use list, as in \`use (&$x)\`, shares the variable instead of copying it, so the closure sees later changes and can change it back. This is how a closure accumulates state across calls.`,
      code: `$total = 0;
$add = function (int $n) use (&$total) { $total += $n; };
$add(5); $add(2);
echo $total;   // 7`,
    },
    {
      title: 'Arrow functions capture automatically',
      body: `\`fn($n) => ...\` captures the variables it mentions by value, with no \`use\` list. That is the main difference from \`function\` closures, and it makes one-line callbacks much shorter.`,
      code: `$x = 2;
$double = fn($n) => $n * $x;
echo $double(3);   // 6`,
    },
    {
      title: 'array_reduce folds to one value',
      body: `\`array_reduce\` threads an accumulator through the array and returns its final value - a sum, a string, a built object. Pass an initial value so an empty array still has a defined result.`,
      code: `$total = array_reduce([1, 2, 3], fn($acc, $n) => $acc + $n, 0);
echo $total;   // 6`,
    },
    {
      title: 'A returned closure remembers its argument',
      body: `When a function returns another function, the inner one keeps the variables of the call that created it. That is currying: fix one argument now, supply the rest later.`,
      code: `$make = fn($n) => fn($x) => $x + $n;
$add10 = $make(10);
echo $add10(5);   // 15`,
    },
  ],
  'php-concurrency': [
    {
      title: 'In this lesson',
      body: `PHP serves many requests at once without sharing memory between them, and modern PHP adds cooperative tools inside one request. These cards separate the process model from fibers, queues and event loops.`,
    },
    {
      title: 'Each request has its own memory',
      body: `PHP is share-nothing: every request gets a fresh memory space, and its globals and objects disappear when it ends. State that must survive is stored outside - sessions, databases, caches - and reloaded by the next request.`,
      code: `// request 1
$_SESSION['cart'] = ['book'];
// request 2: variables are gone; the session is reloaded`,
    },
    {
      title: 'Concurrency comes from worker processes',
      body: `A server or FPM pool runs many independent worker processes, each handling one request at a time. Concurrency is the number of workers, not threads sharing memory inside one request.`,
      code: `// 8 FPM workers => up to 8 requests at once
// each worker is a separate process with its own memory`,
    },
    {
      title: 'Fibers yield cooperatively',
      body: `A \`Fiber\` runs on the same thread: \`start()\` executes it, \`suspend()\` hands control back to the caller, and \`resume()\` continues where it stopped. Only one fiber runs at a time - they cooperate, they do not run in parallel.`,
      code: `$fiber = new Fiber(function () {
    echo "fiber";
});
$fiber->start();   // prints fiber on this thread`,
    },
    {
      title: 'SplQueue is first-in, first-out',
      body: `\`enqueue\` adds at the back and \`dequeue\` removes from the front, so items come out in the order they went in. That is a FIFO queue, the opposite of a stack.`,
      code: `$q = new SplQueue();
$q->enqueue("job-1");
$q->enqueue("job-2");
echo $q->dequeue();   // job-1`,
    },
    {
      title: 'Blocking calls freeze an event loop',
      body: `A single-threaded loop runs callbacks one at a time, so \`sleep()\` or synchronous I/O stalls every pending callback. Hand slow work to queues or child processes instead of doing it in a callback.`,
      code: `// inside a ReactPHP callback
sleep(5);   // blocks every other callback
// instead: queue the slow work`,
    },
  ],
  'php-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: an array, a timestamp list, a timer. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'An LRU cache is a map plus recency order',
      body: `The map gives O(1) lookup while the order of keys tracks what was used last. On access, move the key to the end; when full, evict the first key - in PHP an associative array already preserves insertion order.`,
      code: `$lru = ["a" => 1];
unset($lru["a"]); $lru["a"] = 1;   // touch: now newest
array_shift($lru);                // evict oldest`,
    },
    {
      title: 'A sliding window drops old events',
      body: `Keep recent timestamps, discard the ones older than the window, and count what remains. The limit then applies to any rolling window, not a calendar bucket, which avoids bursts at bucket boundaries.`,
      code: `$recent = array_filter($hits[$ip], fn($t) => $t > time() - $window);
if (count($recent) >= $limit) { /* deny */ }
$hits[$ip] = [...array_values($recent), time()];`,
    },
    {
      title: 'Exponential backoff spaces retries',
      body: `Wait longer after each failure - \`base * 2^attempt\` - with a cap, plus jitter so many clients do not retry in lockstep. The cap bounds the wait; jitter spreads the retries.`,
      code: `for ($attempt = 0; $attempt < 5; $attempt++) {
    $delay = min($cap, $base * 2 ** $attempt);
    usleep($delay * 1000);
}`,
    },
    {
      title: 'Regex captures feed array functions',
      body: `\`preg_match_all\` fills \`$m[0]\` with full matches and \`$m[1]\` with the first group of each. From there, ordinary array functions do the counting and grouping.`,
      code: `$log = "h1 GET /a\\nh1 GET /c";
preg_match_all('/^(\\S+)/m', $log, $m);
$counts = array_count_values($m[1]);   // h1 => 2`,
    },
  ],
  'php-strings': [
    {
      title: 'In this lesson',
      body: `PHP strings are byte sequences you can edit in place, and most core functions count bytes rather than characters. These cards cover that model and the pipeline and formatting helpers built on it.`,
    },
    {
      title: 'Strings are byte sequences',
      body: `A PHP string is a sequence of bytes, and \`strlen\` counts bytes, not characters. UTF-8 text such as é takes two bytes, so use the \`mb_*\` functions when you need character counts.`,
      code: `$s = "é";             // two UTF-8 bytes
echo strlen($s);      // 2
echo mb_strlen($s);   // 1`,
    },
    {
      title: 'Strings are mutable',
      body: `Unlike strings in many languages, a PHP string can be changed in place: assigning to an index rewrites a byte. That is fast but byte-level - replacing one byte of a multi-byte character corrupts it.`,
      code: `$s = "cat";
$s[0] = "b";
echo $s;   // bat`,
    },
    {
      title: 'trim, explode, map, implode',
      body: `These four compose into a cleaning pipeline: \`trim\` strips the edges, \`explode\` splits, \`array_map\` cleans each piece, \`implode\` rejoins. Each step returns a new value, so they chain left to right.`,
      code: `$csv = " ada, linus , grace ";
echo implode("|", array_map("trim", explode(",", trim($csv))));
// ada|linus|grace`,
    },
    {
      title: 'printf pads and formats',
      body: `\`%s\` inserts a string, \`%d\` an integer and \`%03d\` an integer padded to width 3 with zeros. \`printf\` prints the result; \`sprintf\` returns it as a string instead.`,
      code: `printf("%s has %03d points", "Ada", 7);
// Ada has 007 points`,
    },
    {
      title: 'strpos returns an offset or false',
      body: `A match at the very start returns \`0\`, which \`if\` treats as false, while a miss returns \`false\`. Compare with \`!== false\` to tell the two apart.`,
      code: `$pos = strpos("hello", "he");   // 0
if ($pos !== false) { /* found */ }`,
    },
  ],
  'php-collections-framework': [
    {
      title: 'In this lesson',
      body: `The SPL adds purpose-built structures, and the cost model of a plain array decides when to use them. These cards compare the two and cover the key-checking helpers that go with them.`,
    },
    {
      title: 'Arrays: O(1) lookup, O(n) shift',
      body: `PHP arrays are hash tables, so key lookup is average O(1). \`array_shift\`, however, removes the first element and reindexes the rest - O(n) - so it makes a poor queue.`,
      code: `$a = ["x" => 1];
echo $a["x"];      // O(1) average
array_shift($a);   // O(n): reindexes`,
    },
    {
      title: 'SplQueue gives O(1) at both ends',
      body: `An array with \`array_push\` and \`array_shift\` pays O(n) per dequeue. \`SplQueue\` is built for O(1) enqueue and dequeue, and \`SplStack\` is its last-in, first-out sibling.`,
      code: `$q = new SplQueue();
$q->enqueue(1);
$q->dequeue();   // O(1) at both ends`,
    },
    {
      title: 'Sorting functions keep or drop keys',
      body: `\`arsort\` sorts by value descending and keeps each key tied to its value, so \`array_keys\` reads back in that order. \`sort\` and \`usort\` discard the original keys and renumber instead.`,
      code: `$counts = ["b" => 2, "a" => 5];
arsort($counts);
print_r(array_keys($counts));   // [a, b]`,
    },
    {
      title: 'isset versus array_key_exists',
      body: `\`isset\` is false when the value is null, while \`array_key_exists\` only checks that the key is present. Pick by whether null should count as present.`,
      code: `$a = ["x" => null];
var_dump(isset($a["x"]));            // false
var_dump(array_key_exists("x", $a)); // true`,
    },
  ],
  'php-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `A few standard functions carry most day-to-day PHP - and each has a sharp edge worth knowing. These cards cover formatting, file reading, JSON decoding and regex matches.`,
    },
    {
      title: 'number_format groups and rounds',
      body: `\`number_format\` rounds to the given number of decimals and groups thousands, using the default comma and dot separators. It returns a string, so it is for display, not for later arithmetic.`,
      code: `echo number_format(1234.567, 2);   // 1,234.57`,
    },
    {
      title: 'intdiv truncates toward zero',
      body: `\`intdiv\` returns the whole-number quotient of a division and throws on division by zero. It truncates toward zero, while \`7 / 2\` returns the float 3.5.`,
      code: `echo intdiv(7, 2);   // 3
echo 7 / 2;         // 3.5`,
    },
    {
      title: 'file_get_contents reads a whole file',
      body: `It returns the entire file as one string. \`file\` returns an array of lines instead, and \`fopen\` gives a handle you must read and close yourself.`,
      code: `$whole = file_get_contents("data.txt");   // one string
$lines = file("data.txt");              // one per line`,
    },
    {
      title: 'json_decode(true) returns arrays',
      body: `By default JSON objects become \`stdClass\` objects; the second argument \`true\` switches them to associative arrays, so \`$data["name"]\` works. Add \`JSON_THROW_ON_ERROR\` to turn invalid JSON into an exception.`,
      code: `$data = json_decode('{"a": [1, 2]}', true);
echo $data["a"][1];   // 2`,
    },
    {
      title: 'Regex matches feed array functions',
      body: `\`preg_match_all\` fills \`$m[0]\` with every full match, and \`array_sum\` then adds numeric strings together. It is a common way to total the numbers found in free text.`,
      code: `$text = "order 12, refund 7";
preg_match_all('/\\d+/', $text, $m);
echo array_sum($m[0]);   // 19`,
    },
  ],
};
