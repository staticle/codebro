/**
 * Curated lesson guides for the JavaScript CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const JAVASCRIPT_GUIDES: Record<string, CodeLingoGuide> = {
  'javascript-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where JavaScript runs, what kinds of values it has, and the two ideas - prototypes and the event loop - that the rest of the course keeps building on.`,
    },
    {
      title: 'One language, many hosts',
      body: `The same language runs in browsers, on servers with Node.js, and in many other hosts. The host decides the APIs available: a browser gives you the DOM, Node gives you files and sockets. Core JavaScript - values, functions, objects - is identical everywhere.`,
      code: `// browser
document.querySelector('h1');

// Node.js
fs.readFileSync('in.txt', 'utf8');`,
    },
    {
      title: 'Types live on values',
      body: `JavaScript is dynamically typed: a variable is just a name, and the value it holds carries the type. The same name can hold a number now and a string later, which is flexible but means the editor cannot catch every mistake.`,
      code: `let x = 1;
x = 'one';   // fine: x is only a name
console.log(typeof x); // 'string'`,
    },
    {
      title: 'Objects inherit from prototypes',
      body: `Every object has a hidden link to a prototype object, and property lookup follows that chain. Classes are convenient syntax over the same mechanism, not a separate type system.`,
      code: `const animal = { speak() { return '...'; } };
const dog = Object.create(animal);
console.log(dog.speak()); // '...' from the prototype`,
    },
    {
      title: 'One thread, an event loop',
      body: `JavaScript runs your code on a single thread. Slow work such as timers, network calls and promises is handed to the host, and its callback is queued until the current code finishes. That is why a long loop freezes a page: nothing queued can run until it ends.`,
      code: `console.log('start');
setTimeout(() => console.log('later'), 0);
console.log('end');   // start, end, later`,
    },
    {
      title: 'Many styles, one language',
      body: `You can write plain procedures, class hierarchies, or pipelines of map/filter/reduce in the same file. Idiomatic JavaScript mixes them: objects for data, functions for transformations.`,
      code: `class Cart { items = []; total() { return this.items.reduce((s, i) => s + i.price, 0); } }`,
    },
  ],
  'javascript-basics': [
    {
      title: 'In this lesson',
      body: `Most beginner bugs come from one confusion: a variable is a name, not a box that holds a copy. These cards separate names, values and the objects they point at.`,
    },
    {
      title: 'A variable holds a reference',
      body: `Objects - arrays included - live once, and a variable only points at them. Assigning \`b = a\` copies the pointer, so changing the object through \`b\` is visible through \`a\`. Primitives behave differently: assigning a number copies the number itself.`,
      code: `const a = [1];
const b = a;
b.push(2);
console.log(a); // [1, 2] - one array, two names
let n = 1;
const m = n;
n = 5;
console.log(m); // 1 - numbers are copied`,
    },
    {
      title: 'let and const are block-scoped',
      body: `Both exist only inside the nearest \`{\` ... \`}\`, so a name declared in an \`if\` or \`for\` block is gone once the block ends. This is what makes a loop variable fresh on each iteration.`,
      code: `if (true) {
  let inside = 1;
}
console.log(inside); // ReferenceError`,
    },
    {
      title: 'const locks the binding, not the value',
      body: `\`let\` can be reassigned; \`const\` cannot be rebound to a different value. The object a \`const\` points at can still change - only the pointer is fixed. Use \`const\` by default and switch to \`let\` only when you must reassign.`,
      code: `const xs = [1];
xs.push(2);   // fine: the array changes
// xs = [];   // TypeError: cannot rebind`,
    },
    {
      title: 'var is function-scoped and hoisted',
      body: `\`var\` ignores blocks: it belongs to the whole function (or the global scope). Its declaration is hoisted to the top, so the name exists before the line that assigns it, holding \`undefined\` until then. That is why \`var\` is best avoided in modern code.`,
      code: `if (true) { var x = 1; }
console.log(x);  // 1 - var escaped the if
console.log(y);  // undefined - hoisted
var y = 2;`,
    },
    {
      title: 'typeof null is "object"',
      body: `\`typeof null\` returns \`'object'\`, a bug from the first JavaScript implementation that was never fixed. Test for null directly with \`value === null\` instead of trusting \`typeof\`.`,
      code: `console.log(typeof null);   // 'object'
console.log(null === null);  // true - the reliable test`,
    },
    {
      title: 'NaN never equals anything',
      body: `\`NaN\` means "not a number", yet it is a number value produced by invalid math such as \`0 / 0\` or \`Number('abc')\`. It is unequal to everything, even itself, so check it with \`Number.isNaN\`.`,
      code: `const bad = 0 / 0;
console.log(bad === NaN);       // false, always
console.log(Number.isNaN(bad)); // true`,
    },
  ],
  'javascript-fundamentals-values': [
    {
      title: 'In this lesson',
      body: `Equality and truthiness are where JavaScript surprises beginners. Each card adds one rule, so you can predict what an \`if\` or a comparison will do instead of memorizing tricks.`,
    },
    {
      title: '=== compares type and value',
      body: `\`==\` converts its operands to a common type before comparing, which is how \`1 == '1'\` becomes true. \`===\` skips the conversion and also requires the same type, so it is the safer default. The one exception people make is \`x == null\`, which matches both \`null\` and \`undefined\`.`,
      code: `console.log(1 == '1');   // true - '1' becomes 1
console.log(1 === '1');  // false - number vs string
console.log(null == undefined); // true
console.log(null === undefined); // false`,
    },
    {
      title: '+ joins when either side is a string',
      body: `The plus operator is overloaded: it adds numbers, but if either operand is a string it converts the other and concatenates. Other operators - \`-\`, \`*\`, \`/\` - only do math, so they convert to numbers instead.`,
      code: `console.log('5' - 2);  // 3 - numeric conversion
console.log('5' + 2);  // '52' - concatenation
console.log('5' * '2'); // 10`,
    },
    {
      title: 'Only a few values are falsy',
      body: `In a condition, exactly these are falsy: \`false\`, \`0\`, \`-0\`, \`0n\`, \`''\`, \`null\`, \`undefined\` and \`NaN\`. Everything else is truthy - including \`'0'\`, \`[]\` and \`{}\` - so an empty array is not "empty" to an \`if\`.`,
      code: `if ('0') console.log('runs');  // non-empty string
if ([]) console.log('runs');   // objects are truthy
if (0) console.log('never');`,
    },
    {
      title: 'Object.is fixes NaN and -0',
      body: `\`===\` says \`NaN !== NaN\` and \`0 === -0\`. \`Object.is\` compares like === except it treats \`NaN\` as equal to itself and distinguishes \`0\` from \`-0\`. Use it when either case matters.`,
      code: `console.log(NaN === NaN);          // false
console.log(Object.is(NaN, NaN));    // true
console.log(Object.is(0, -0));       // false`,
    },
  ],
  'javascript-fundamentals-functions': [
    {
      title: 'In this lesson',
      body: `A function is a value: it can be stored, passed and returned. These cards cover what a call returns, when a name exists, and how parameters work.`,
    },
    {
      title: 'No return means undefined',
      body: `Every call returns a value. If the function falls off the end of its body, that value is \`undefined\` - it is never \`null\` unless you write \`return null\`. A bare \`return;\` does the same.`,
      code: `function log(x) { console.log(x); }
console.log(log(1)); // undefined`,
    },
    {
      title: 'Declarations hoist, expressions do not',
      body: `A \`function\` declaration is hoisted whole, so it can be called before its line. A function expression - such as a \`const\` arrow - is only initialized when execution reaches it; calling it earlier throws a ReferenceError (the temporal dead zone).`,
      code: `console.log(declared()); // works
console.log(expressed()); // ReferenceError
function declared() { return 1; }
const expressed = () => 2;`,
    },
    {
      title: 'Defaults apply to missing arguments',
      body: `A default parameter is used only when the argument is missing or explicitly \`undefined\`. Passing \`null\` or \`0\` keeps that value. Defaults are evaluated at call time and can refer to earlier parameters.`,
      code: `function f(a, b = a + 1) { return b; }
console.log(f(1));     // 2
console.log(f(1, 10)); // 10
console.log(f(1, null)); // null`,
    },
    {
      title: 'Rest collects the extras',
      body: `\`...xs\` in a parameter position gathers the remaining arguments into a real array, so array methods work directly. The older \`arguments\` object looks like an array but is not one.`,
      code: `function sum(...xs) {
  return xs.reduce((a, b) => a + b, 0);
}
console.log(sum(1, 2, 3)); // 6`,
    },
  ],
  'javascript-primitive-types': [
    {
      title: 'In this lesson',
      body: `JavaScript has few types and they are easy to mix up: one number type, one string type, and two kinds of "nothing". Keeping them apart explains most of its odd output.`,
    },
    {
      title: 'Seven primitive types',
      body: `JavaScript has exactly seven primitives: \`string\`, \`number\`, \`bigint\`, \`boolean\`, \`undefined\`, \`null\` and \`symbol\`. Everything else - arrays, functions, dates - is an object. Primitives are immutable and compared by value.`,
      code: `typeof 'hi';     // 'string'
typeof 1;        // 'number'
typeof Symbol(); // 'symbol'
typeof [];       // 'object' - arrays are objects`,
    },
    {
      title: 'Numbers are doubles',
      body: `Every \`number\` is an IEEE-754 double, so integers are exact only up to \`Number.MAX_SAFE_INTEGER\` (2^53 - 1). Beyond that, two different integers can round to the same value; \`bigint\` is exact at any size when you need it.`,
      code: `console.log(Number.MAX_SAFE_INTEGER); // 9007199254740991
console.log(9007199254740993);         // rounded!
console.log(9007199254740993n);        // exact bigint`,
    },
    {
      title: 'null versus undefined',
      body: `Both mean "no value", but \`undefined\` is "not set" - a missing variable or property - while \`null\` is "deliberately empty", something you assign yourself. Confusingly, \`typeof null\` is \`'object'\`.`,
      code: `let notSet;         // undefined
const empty = null; // null, set on purpose
console.log(notSet, empty);`,
    },
    {
      title: 'Arrays are objects',
      body: `An array is an object whose keys are indexes, so it is not a primitive. The same goes for functions and dates; only the seven types on the first card are primitives. \`typeof\` cannot tell an array from an object, so use \`Array.isArray\`.`,
      code: `console.log(typeof []);        // 'object'
console.log(Array.isArray([])); // true - the real test`,
    },
  ],
  'javascript-access-modifiers': [
    {
      title: 'In this lesson',
      body: `JavaScript has no \`private\` keyword in the Java sense: privacy comes from closures, \`#\` fields, or module boundaries. These cards show which mechanism actually enforces what.`,
    },
    {
      title: '# fields are truly private',
      body: `A class field starting with \`#\` is enforced by the engine: outside code cannot read or write it, and subclasses cannot either. It is the only real privacy inside a class, and it does not show up in \`Object.keys\`.`,
      code: `class Account {
  #balance = 0;
  deposit(n) { this.#balance += n; }
  get balance() { return this.#balance; }
}`,
    },
    {
      title: 'A single underscore is a convention',
      body: `\`_name\` only tells other developers "internal, please". Nothing enforces it, so outside code can still read and write the property - it is documentation, not a lock.`,
      code: `class User {
  _cache = {};   // a hint, not a lock
}
new User()._cache = 'oops'; // works`,
    },
    {
      title: 'static belongs to the class',
      body: `A \`static\` member lives on the class itself, not on its instances. It is about where the member lives, not who can see it: static members can be public or \`#\` private too.`,
      code: `class Id {
  static next = 1;
  id = Id.next++;
}
new Id(); new Id();
console.log(Id.next); // 3`,
    },
    {
      title: 'Modules hide what they do not export',
      body: `In an ES module, only exported bindings are visible to importers. Anything without \`export\` stays private to the file - the simplest boundary of all, and the one that scales across files.`,
      code: `const secret = 1;       // module-private
export const shared = 2; // importable`,
    },
  ],
  'javascript-control': [
    {
      title: 'In this lesson',
      body: `Control flow is where arrays, loops, functions and errors meet. Each card takes one of those tools and shows the exact behavior that bites when you guess.`,
    },
    {
      title: 'filter returns a list, find returns an item',
      body: `\`filter\` keeps every element whose callback is truthy and returns a new array. \`find\` stops at the first match and returns that element (or \`undefined\`). If you only need one result, \`find\` avoids scanning the rest.`,
      code: `const xs = [1, 2, 3, 4];
xs.filter((x) => x % 2 === 0); // [2, 4]
xs.find((x) => x % 2 === 0);   // 2`,
    },
    {
      title: 'var leaks out of loops',
      body: `A \`for (var i ...)\` loop shares one function-scoped \`i\`. After the loop it keeps the value that failed the test, so it is still visible outside. \`let\` is block-scoped and disappears with the loop.`,
      code: `for (var i = 0; i < 3; i++) {}
console.log(i); // 3
// with let, i would be gone here`,
    },
    {
      title: '+ adds or joins depending on type',
      body: `\`+\` adds two numbers, but if either operand is a string it converts the other and concatenates. Mixed types are the usual source of \`"12"\` where you expected \`3\`.`,
      code: `console.log(1 + 2);       // 3
console.log('1' + 2);     // '12'
console.log(Number('1') + 2); // 3 - convert first`,
    },
    {
      title: 'throw passes any value to catch',
      body: `\`throw\` hands whatever you throw to the nearest \`catch\`. Throwing an \`Error\` object is the norm because it carries a message and a stack; a caught error can be re-thrown when you cannot handle it.`,
      code: `try {
  throw new Error('boom');
} catch (e) {
  console.log(e.message); // 'boom'
}`,
    },
    {
      title: 'Arrows capture this, functions do not',
      body: `A regular function gets \`this\` from how it is called; an arrow has no \`this\` of its own and captures it from where it was defined. That is why callbacks inside methods are usually arrows.`,
      code: `const obj = {
  n: 1,
  regular() { return this.n; },
  arrow: () => this.n, // does not see obj
};`,
    },
  ],
  'javascript-collections': [
    {
      title: 'In this lesson',
      body: `Arrays, Maps and Sets look similar but answer different questions: does order matter, what can be a key, and can values repeat? These cards compare them so you pick deliberately.`,
    },
    {
      title: 'A Map key is unique',
      body: `Setting an existing key replaces its value instead of adding a second entry, so the size stays the same. This is the same for objects, but a Map tells you its size directly.`,
      code: `const m = new Map();
m.set('a', 1);
m.set('a', 2);
console.log(m.size, m.get('a')); // 1 2`,
    },
    {
      title: 'Map accepts any key type',
      body: `A plain object coerces every key to a string (or symbol). A \`Map\` keeps the key as given - objects, numbers, functions - and iterates in insertion order with a \`size\`. Use it when keys are not naturally strings.`,
      code: `const m = new Map();
m.set(1, 'one');     // stays a number
m.set({}, 'object'); // reference key
console.log(m.size); // 2`,
    },
    {
      title: 'sort compares strings by default',
      body: `Without a comparator, \`sort\` converts elements to strings, so \`10\` comes before \`2\`. Pass \`(a, b) => a - b\` for numeric order. It also sorts in place and returns the same array.`,
      code: `console.log([10, 1, 2].sort());          // [1, 10, 2]
console.log([10, 1, 2].sort((a, b) => a - b)); // [1, 2, 10]`,
    },
    {
      title: 'Set keeps unique values',
      body: `A \`Set\` drops duplicates and iterates in insertion order, which makes it the one-liner for deduplicating a list. \`has\` is average O(1), unlike \`Array.includes\`.`,
      code: `const s = new Set([1, 2, 2, 3]);
console.log([...s]);  // [1, 2, 3]
console.log(s.has(2)); // true`,
    },
  ],
  'javascript-oop': [
    {
      title: 'In this lesson',
      body: `Classes in JavaScript are a thin layer over prototypes. Once you see the prototype chain, \`new\`, \`super\` and \`#\` fields stop being magic syntax and become ordinary lookups.`,
    },
    {
      title: 'new links an object to the prototype',
      body: `\`new Foo()\` creates an object whose prototype is \`Foo.prototype\`, calls \`Foo\` with that object as \`this\`, and returns it (unless the constructor returns another object). That is the whole mechanism behind \`class\`.`,
      code: `function Foo(n) { this.n = n; }
const f = new Foo(1);
console.log(Object.getPrototypeOf(f) === Foo.prototype); // true`,
    },
    {
      title: 'super runs the parent method',
      body: `Inside a subclass, \`super.method()\` calls the parent's version with the same \`this\`. It lets an override extend behavior instead of replacing it, which is the point of overriding.`,
      code: `class A { greet() { return 'A'; } }
class B extends A {
  greet() { return super.greet() + 'B'; }
}
console.log(new B().greet()); // AB`,
    },
    {
      title: '# fields are enforced private',
      body: `The \`#\` prefix is checked by the engine, not a naming convention: code outside the class body fails, and subclasses cannot read it either. Unlike \`_\`, you cannot bypass it by knowing the name.`,
      code: `class Counter {
  #count = 0;
  next() { return ++this.#count; }
}`,
    },
    {
      title: 'Lookup walks the prototype chain',
      body: `Reading \`child.hi\` checks the object first, then its prototype, and so on up the chain until it finds the property or reaches \`null\`. \`Object.hasOwn\` tells you whether the property is on the object itself rather than inherited.`,
      code: `const base = { hi() { return 'hi'; } };
const child = Object.create(base);
console.log(child.hi(), Object.hasOwn(child, 'hi')); // hi false`,
    },
  ],
  'javascript-functional': [
    {
      title: 'In this lesson',
      body: `Functional style means treating functions as values: closing over state, staying pure where it counts, and transforming data into new data instead of editing it.`,
    },
    {
      title: 'Closures remember outer variables',
      body: `A function keeps access to the variables where it was defined, even after that scope returns. That is what lets a factory hold private state without a class.`,
      code: `const add = (a) => (b) => a + b;
console.log(add(2)(3)); // 5 - the inner function remembers a`,
    },
    {
      title: 'Pure functions have no surprises',
      body: `A function is pure when the same input always gives the same output and it changes nothing outside itself. Pure code is easy to test and safe to reuse; side effects are pushed to the edges of the program.`,
      code: `const double = (xs) => xs.map((x) => x * 2); // pure
let total = 0;
const addToTotal = (x) => { total += x; };    // side effect`,
    },
    {
      title: 'map builds a new array',
      body: `\`map\` returns a new array of the callback's results and leaves the original untouched. Editing the source afterwards does not change the result, because the elements were copied into a new array.`,
      code: `const xs = [1, 2];
const ys = xs.map((x) => x * 2);
xs[0] = 9;
console.log(ys[0]); // 2 - ys is its own array`,
    },
    {
      title: 'reduce folds to one value',
      body: `\`reduce\` threads an accumulator through the array and returns its final value - a sum, a grouped object, anything. Always pass an initial value so an empty array has a defined result.`,
      code: `[1, 2, 3].reduce((sum, x) => sum + x, 0); // 6
[].reduce((sum, x) => sum + x, 0);        // 0`,
    },
  ],
  'javascript-concurrency': [
    {
      title: 'In this lesson',
      body: `JavaScript has one thread but never blocks on I/O: work is queued and resumed. The order in which things resume is the whole lesson, and it explains most "why did my log come last?" bugs.`,
    },
    {
      title: 'Synchronous code runs first',
      body: `JavaScript runs one thread: the current script finishes before anything queued can run. A timer set to 0 ms still waits for the rest of the script, so its callback always comes last.`,
      code: `console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('D');
// A D B`,
    },
    {
      title: 'Promises are microtasks',
      body: `After each piece of synchronous code, the event loop drains the microtask queue (promise callbacks) before running the next macrotask (timers, I/O). So a resolved promise beats a 0 ms timer, every time.`,
      code: `setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
// promise, then timer`,
    },
    {
      title: 'emit returns false with no listener',
      body: `In Node's \`EventEmitter\`, \`emit\` reports whether anyone handled the event. Only the special \`'error'\` event throws when it has no listener, which is why unhandled errors crash the process.`,
      code: `const bus = new EventEmitter();
bus.emit('ping'); // false, nothing threw`,
    },
    {
      title: 'await turns a rejection into a throw',
      body: `Awaiting a rejected promise throws inside the async function, so a normal \`try\`/\`catch\` handles it. If nothing catches it, the function's own promise rejects instead.`,
      code: `async function f() {
  try { await Promise.reject(new Error('x')); }
  catch (e) { return 'caught ' + e.message; }
}
f().then(console.log); // caught x`,
    },
  ],
  'javascript-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a Map, a timer, a counter. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'A Map keeps insertion order',
      body: `Iteration over a \`Map\` follows insertion order. An LRU cache exploits that: delete and re-set a key on access to move it to the newest position, then evict the first key when over capacity. Every operation stays O(1).`,
      code: `map.delete(key);
map.set(key, value);                  // now newest
map.delete(map.keys().next().value);   // evict oldest`,
    },
    {
      title: 'debounce waits for quiet',
      body: `Debounce clears the pending timer on every call and starts a new one, so the function runs once, after calls stop for the delay. It suits search boxes; throttle, which allows one call per interval, suits scroll handlers.`,
      code: `function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}`,
    },
    {
      title: 'Backoff doubles the delay',
      body: `Retrying immediately usually fails again. Exponential backoff waits longer after each failure - usually doubling with a cap - and jitter avoids every client retrying in lockstep.`,
      code: `const delay = Math.min(cap, base * 2 ** attempt);`,
    },
    {
      title: '?? only defaults on null or undefined',
      body: `\`??\` supplies a fallback for \`null\` and \`undefined\` only, unlike \`||\`, which also replaces \`0\`, \`''\` and \`false\`. That is why a missing count can safely default to 0.`,
      code: `console.log(0 ?? 5, 0 || 5); // 0 5`,
    },
  ],
  'javascript-strings': [
    {
      title: 'In this lesson',
      body: `Strings look like arrays of characters, but they are immutable UTF-16 sequences with their own counting rules. These cards cover what that means when you edit, format and measure text.`,
    },
    {
      title: 'Strings never change',
      body: `A string is immutable: you cannot edit it in place, and every method returns a new string instead of modifying the old one. This is why chaining works so naturally.`,
      code: `const s = 'abc';
s.toUpperCase(); // 'ABC' - a new string
console.log(s);  // 'abc' - unchanged`,
    },
    {
      title: 'Text methods return new strings',
      body: `\`trim\`, \`split\`, \`join\`, \`replace\` and \`replaceAll\` each build a new string. \`replace\` swaps only the first match unless you use a global regex or \`replaceAll\`.`,
      code: `' a,b '.trim().split(',');      // ['a', 'b']
'aaa'.replace('a', 'b');        // 'baa'
'aaa'.replaceAll('a', 'b');     // 'bbb'`,
    },
    {
      title: 'toFixed fixes decimals',
      body: `\`toFixed(2)\` returns a string with exactly two fractional digits. \`toPrecision(2)\` instead keeps two significant digits, and \`Math.round\` returns a number - pick by what you are displaying.`,
      code: `(3.14159).toFixed(2);     // '3.14'
(3.14159).toPrecision(2); // '3.1'`,
    },
    {
      title: 'An emoji is two code units',
      body: `Characters outside the basic plane, like most emoji, need a surrogate pair, so \`length\` counts 2. Spreading iterates code points and counts them as 1 - and grapheme clusters can still differ, which is what \`Intl.Segmenter\` handles.`,
      code: `const s = '😀';
console.log(s.length, [...s].length); // 2 1`,
    },
  ],
  'javascript-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards cover the built-ins' real performance and the identity rules that decide whether a lookup hits.`,
    },
    {
      title: 'Typed arrays store raw numbers',
      body: `An \`Int32Array\` views a binary buffer as fixed-size numbers: compact and fast for binary data. A normal \`Array\` holds arbitrary values and is the general-purpose list.`,
      code: `const a = new Int32Array(2);
a[0] = 1.9; // stored as 1 - it truncates to an int`,
    },
    {
      title: 'Know the cost of each operation',
      body: `\`Array.push\` is amortized O(1) and \`Set.has\` average O(1). But \`Array.shift\` and plain membership scans move or check every element: O(n). Choose the structure for the operation you do most.`,
      code: `xs.push(x);   // O(1) amortized
xs.shift();   // O(n)
set.has(x);   // O(1) average`,
    },
    {
      title: 'Spreading a Set yields its values',
      body: `A \`Set\` is iterable: spread it into an array to use array methods, in insertion order. The reverse, \`new Set(array)\`, deduplicates.`,
      code: `const both = [...a].filter((x) => b.has(x));`,
    },
    {
      title: 'Object keys compare by reference',
      body: `\`Map\` compares keys with SameValueZero: for objects that means identity. Two identical-looking literals are different keys, so a lookup with a fresh object misses while the original entry remains.`,
      code: `const m = new Map();
m.set({ id: 1 }, 'x');
console.log(m.get({ id: 1 })); // undefined - different object`,
    },
  ],
  'javascript-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few modules carry most day-to-day work - and each has a sharp edge worth knowing before it bites.`,
    },
    {
      title: 'Floats are not exact',
      body: `Numbers are binary doubles, so \`0.1\`, \`0.2\` and \`0.3\` have no exact representation and their sum is not 0.3. Never compare money or measurements with ===; use a tolerance or fixed-point integers.`,
      code: `console.log(0.1 + 0.2 === 0.3); // false
console.log(0.1 + 0.2);           // 0.30000000000000004
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON); // true`,
    },
    {
      title: 'readFileSync returns the whole file',
      body: `With the \`utf8\` encoding it returns one string. Trim the trailing newline before splitting if you want one entry per line, otherwise the last element is an empty string.`,
      code: `const lines = fs.readFileSync('in.txt', 'utf8').trimEnd().split('\\n');`,
    },
    {
      title: 'JSON has no NaN or undefined',
      body: `\`JSON.stringify\` writes \`NaN\` and \`Infinity\` as \`null\`, and drops properties whose value is \`undefined\`. In an array, \`undefined\` becomes \`null\` instead. Round-tripping is not always lossless.`,
      code: `JSON.stringify({ n: NaN, f: undefined }); // '{"n":null}'`,
    },
    {
      title: 'The g flag collects every match',
      body: `\`String.match\` with a global regex returns every match; without \`g\` it returns only the first, with its index and groups. \`RegExp.test\` just answers yes or no.`,
      code: `'a1b22'.match(/[0-9]+/g); // ['1', '22']
'order 42'.match(/\\d+/);  // index, groups, first match only`,
    },
  ],
};
