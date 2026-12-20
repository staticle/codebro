/**
 * Curated lesson guides for the TypeScript CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const TYPESCRIPT_GUIDES: Record<string, CodeLingoGuide> = {
  'typescript-overview': [
    {
      title: 'In this lesson',
      body: `TypeScript is JavaScript plus a static type system. These cards cover what it adds, where it runs, and why its types cost nothing at runtime.`,
    },
    {
      title: 'A typed superset of JavaScript',
      body: `TypeScript is JavaScript with type syntax added: every JavaScript file is already valid TypeScript, and you opt into annotations where they help. The compiler understands both.`,
      code: `const greet = (name: string) => "hi " + name;
greet("Ada");   // ok
// greet(1);    // type error`,
    },
    {
      title: 'Checked before the program runs',
      body: `The TypeScript compiler (tsc) checks your code and reports errors without executing it. That is static checking: mistakes are found at compile time instead of after a crash.`,
      code: `let n: number = 1;
// n = "one";   // caught by tsc, not at runtime`,
    },
    {
      title: 'Types are erased',
      body: `Compilation strips every type, so the JavaScript that runs has no annotations, interfaces or generics left. The engine never sees a TypeScript type, which is why there is no runtime type checking.`,
      code: `// input
const id = (x: number): number => x;
// output
const id = (x) => x;`,
    },
    {
      title: 'Inference fills in most annotations',
      body: `TypeScript infers a type from how a value is used, so you usually annotate only boundaries such as function parameters and exported APIs. Inference keeps the code close to JavaScript while still catching errors.`,
      code: `const xs = [1, 2, 3];   // number[]
const first = xs[0];    // number`,
    },
    {
      title: 'Shapes, not names',
      body: `TypeScript is structural: a value is compatible if it has the required members, regardless of what its type is called. That is why a plain object literal satisfies an interface without declaring that it implements it.`,
      code: `interface Point { x: number; y: number }
const p: Point = { x: 1, y: 2 };   // no "implements"`,
    },
  ],
  'typescript-basics': [
    {
      title: 'In this lesson',
      body: `This lesson starts the type system proper: how a value can have more than one type, how to handle missing data, and how to stay safe when the type is unknown.`,
    },
    {
      title: 'A union accepts either type',
      body: `\`string | number\` means the value is a string or a number. Until you narrow it, you can only use what both members share.`,
      code: `let id: string | number = 1;
id = "abc";`,
    },
    {
      title: 'An intersection requires both',
      body: `\`A & B\` means the value satisfies both types at once, so it has every member of each. This is the opposite of a union, which asks for only one.`,
      code: `type Named = { name: string };
type Aged = { age: number };
const person: Named & Aged = { name: "Ada", age: 36 };`,
    },
    {
      title: 'Optional properties may be missing',
      body: `A property marked \`?\` can be absent or \`undefined\`, so you must check before using it. Optional chaining or a default value handles most cases.`,
      code: `type User = { name: string; nickname?: string };
const u: User = { name: "Ada" };`,
    },
    {
      title: '?. short-circuits to undefined',
      body: `\`value?.method()\` evaluates to \`undefined\` when \`value\` is \`null\` or \`undefined\` instead of throwing. The whole chain short-circuits at the first missing link.`,
      code: `u.nickname?.length   // undefined, no error`,
    },
    {
      title: '?? defaults only on null or undefined',
      body: `\`a ?? b\` uses \`b\` only when \`a\` is \`null\` or \`undefined\`. Unlike \`||\`, it keeps \`0\`, \`''\` and \`false\`.`,
      code: `u.nickname?.length ?? 0   // 0
0 ?? 5                   // 0
0 || 5                   // 5`,
    },
    {
      title: 'unknown must be narrowed',
      body: `\`unknown\` accepts any value but allows only operations every type supports. Check it first (\`typeof\`, \`instanceof\`) or assert. \`any\` skips the check entirely.`,
      code: `let x: unknown = "hi";
// x.length            // error
if (typeof x === "string") x.length;   // ok`,
    },
  ],
  'typescript-primitive-types': [
    {
      title: 'In this lesson',
      body: `These cards sort TypeScript's types into primitives and objects, and pin down the limits of the number type - the details that explain most surprises at runtime.`,
    },
    {
      title: 'The primitive types',
      body: `\`string\`, \`number\`, \`boolean\`, \`bigint\`, \`symbol\`, \`null\` and \`undefined\` are primitives. Everything else - arrays, functions, dates - is an object type.`,
      code: `let s: string = "a";
let n: number = 1;
let b: boolean = true;
let big: bigint = 2n;`,
    },
    {
      title: 'number is a double',
      body: `Types are erased, so \`number\` is a JavaScript IEEE double. Integers are exact only up to \`Number.MAX_SAFE_INTEGER\` (2^53 - 1); beyond that use \`bigint\`.`,
      code: `Number.MAX_SAFE_INTEGER   // 9007199254740991
2n ** 100n                // exact bigint`,
    },
    {
      title: 'unknown versus any',
      body: `Both accept anything, but \`unknown\` forces a check before use while \`any\` disables checking. Prefer \`unknown\` at trust boundaries.`,
      code: `let safe: unknown = "hi";
// safe.length        // error until narrowed
let loose: any = "hi";
loose.length;         // allowed`,
    },
    {
      title: 'object is everything non-primitive',
      body: `The \`object\` type covers arrays, functions and class instances - any value that is not a primitive. Use it when a function accepts any non-primitive without caring about its shape.`,
      code: `const arr: object = [1, 2];
const fn: object = () => 1;`,
    },
  ],
  'typescript-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Classes have two layers of privacy in TypeScript: compile-time keywords and runtime-enforced fields. These cards separate what each one actually protects.`,
    },
    {
      title: 'public is the default',
      body: `Class members are public unless marked \`private\` or \`protected\`. Writing \`public\` explicitly is allowed but changes nothing.`,
      code: `class A { x = 1; }        // public
class B { public y = 2; } // same`,
    },
    {
      title: 'private and protected are erased',
      body: `They are compile-time checks only: JavaScript can still reach the member. The keyword stops your own code from compiling, not the engine from running it.`,
      code: `class A {
  private x = 1;
}
// new A().x;   // compile error, but x exists at runtime`,
    },
    {
      title: '# fields are runtime-private',
      body: `A field starting with \`#\` is enforced by the JavaScript engine: outside code cannot read or write it, even with bracket access. This is the only privacy that survives compilation.`,
      code: `class A {
  #y = 2;
  read() { return this.#y; }
}`,
    },
    {
      title: 'readonly blocks reassignment',
      body: `\`readonly\` prevents assigning the property after initialization, but the object it points at can still change unless it is deeply frozen. The modifier is checked by the compiler and then erased.`,
      code: `class A { readonly id: string = "x"; }
// a.id = "y";   // error`,
    },
    {
      title: 'protected reaches subclasses',
      body: `\`private\` is the declaring class only; \`protected\` also allows derived classes. Choose private unless subclasses genuinely need the member.`,
      code: `class Base { protected balance = 0; }
class Child extends Base { bump() { this.balance++; } }`,
    },
  ],
  'typescript-control': [
    {
      title: 'In this lesson',
      body: `Control flow is where the type system meets real logic: discriminated unions, early returns, functions that never return, and the types of callbacks.`,
    },
    {
      title: 'Discriminants narrow unions',
      body: `A shared literal field - the discriminant, usually \`kind\` - lets a \`switch\` narrow each case to its variant, so only that variant's fields are visible. It is also what makes an exhaustiveness check possible.`,
      code: `type Shape =
  | { kind: "circle"; r: number }
  | { kind: "square"; side: number };`,
    },
    {
      title: 'Narrowing survives an early return',
      body: `After \`if (s.kind === "circle") return ...\`, the rest of the function knows \`s\` is the other variant. The compiler tracks which variants are left, not just the last check.`,
      code: `if (s.kind === "circle") return Math.PI * s.r ** 2;
return s.side ** 2;   // s is a square here`,
    },
    {
      title: 'never means it cannot return',
      body: `A function returning \`never\` always throws or loops forever. \`void\` instead means it returns without a value.`,
      code: `function fail(msg: string): never { throw new Error(msg); }`,
    },
    {
      title: 'Function types describe callbacks',
      body: `\`() => Promise<void>\` is the type of a function that returns a promise; \`Promise<void>\` alone would be an already-started promise. The parentheses mark the function itself.`,
      code: `function run(cb: () => Promise<void>) { return cb(); }`,
    },
  ],
  'typescript-collections': [
    {
      title: 'In this lesson',
      body: `These cards cover the types you reach for when data is a collection: keyed records, fixed sets of strings, transformed arrays and read-only views.`,
    },
    {
      title: 'Record types an object',
      body: `\`Record<string, number>\` describes an object with string keys and number values; \`Object.keys\` returns the keys as strings. It is the type of a dictionary with a known key and value type.`,
      code: `const scores: Record<string, number> = { ada: 10 };`,
    },
    {
      title: 'Literal unions model fixed sets',
      body: `\`'idle' | 'loading' | 'done'\` allows exactly those strings, so typos fail to compile and each value can narrow the others. Editors also autocomplete the exact set.`,
      code: `type Status = 'idle' | 'loading' | 'done';`,
    },
    {
      title: 'map infers from the callback',
      body: `\`xs.map((x) => x.toString())\` is \`string[]\`: the element type of the result is the callback's return type. A callback returning a number would give \`number[]\` instead.`,
      code: `const ys = [1, 2, 3].map((x) => x.toString());   // string[]`,
    },
    {
      title: 'readonly arrays block mutation',
      body: `\`readonly string[]\` forbids \`push\` and index assignment, while reads, iteration and non-mutating methods still work. It is a compile-time view, not a frozen array.`,
      code: `const frozen: readonly string[] = ["a"];
// frozen.push("b");   // error`,
    },
  ],
  'typescript-oop': [
    {
      title: 'In this lesson',
      body: `Object-oriented TypeScript mixes interfaces, classes and structural typing. These cards show when each tool fits and what it really guarantees.`,
    },
    {
      title: 'interface versus type alias',
      body: `An \`interface\` is open: it can be extended and declaration-merged by name. A \`type\` alias is closed but can express unions, tuples and conditional types.`,
      code: `interface Animal { name: string }
interface Dog extends Animal { bark(): string }`,
    },
    {
      title: 'Structural typing checks shape',
      body: `TypeScript compares the shape of a value, not the name of its type, so an object literal with the required members satisfies an interface. A nominal language would demand the type name instead.`,
      code: `const d: Dog = { name: "Rex", bark: () => "woof" };   // ok`,
    },
    {
      title: 'Classes bundle state and behavior',
      body: `A class is a template for objects: fields hold state and methods act on it, and \`new\` creates an instance. Instances share the methods through the prototype.`,
      code: `class Counter {
  count = 0;
  increment() { this.count++; }
}`,
    },
    {
      title: 'private is a compile-time check',
      body: `Marking a member \`private\` stops other code from compiling against it, but the value is still on the object at runtime. Use \`#\` when you need real enforcement.`,
      code: `class Counter {
  private count = 0;
}
// new Counter().count;   // compile error`,
    },
    {
      title: 'Getters run on read',
      body: `A getter is a method accessed like a property, so it can derive a value instead of storing it. The body runs every time you read the property.`,
      code: `class Counter {
  count = 0;
  get doubled() { return this.count * 2; }
}`,
    },
    {
      title: 'Abstract classes share implementation',
      body: `An abstract class can hold implemented methods and fields that subclasses inherit, while an interface only describes shape. A class can implement many interfaces but extend one class.`,
      code: `abstract class Shape {
  abstract area(): number;
  describe() { return "area " + this.area(); }
}`,
    },
  ],
  'typescript-functional': [
    {
      title: 'In this lesson',
      body: `Functional TypeScript treats functions as values: they capture state, take other functions, and transform data into new data. These cards cover those tools.`,
    },
    {
      title: 'Closures capture outer variables',
      body: `A function keeps access to the variables where it was defined. \`add(1)\` captures \`a = 1\` and returns a function that adds its argument to it.`,
      code: `const add = (a: number) => (b: number) => a + b;
const inc = add(1);
inc(2);   // 3`,
    },
    {
      title: 'Higher-order functions take functions',
      body: `A higher-order function takes another function as an argument or returns one - \`map\`, \`filter\` and \`compose\` all qualify. They are what let array methods take a callback.`,
      code: `[1, 2].map((x) => x * 2);   // [2, 4]`,
    },
    {
      title: 'filter keeps matching elements',
      body: `\`filter\` returns a new array with the elements whose callback is truthy. The original array is left untouched.`,
      code: `users.filter((u) => u.active)`,
    },
    {
      title: 'map transforms each element',
      body: `\`map\` returns a new array with the callback's result for each element. It also leaves the original array unchanged.`,
      code: `users.map((u) => u.name)`,
    },
    {
      title: 'Partial makes properties optional',
      body: `\`Partial<User>\` is \`User\` with every property allowed to be missing - handy for update payloads. \`Required\` is its opposite: every property mandatory.`,
      code: `type UserPatch = Partial<User>;`,
    },
  ],
  'typescript-concurrency': [
    {
      title: 'In this lesson',
      body: `Async TypeScript is still JavaScript underneath: promises, the event loop and await. These cards cover what await does and how to type asynchronous code.`,
    },
    {
      title: 'await suspends the function',
      body: `Inside an async function, \`await\` pauses that function until the promise settles. The rest of the program keeps running on the event loop - the thread is not blocked.`,
      code: `async function load() {
  const res = await fetch("/data.json");
  return res.json();
}`,
    },
    {
      title: 'await unwraps a promise',
      body: `\`await Promise.resolve(1)\` evaluates to \`1\`, so awaiting in sequence collects plain values. Without \`await\` you would hold the promise object itself.`,
      code: `const a = await Promise.resolve(1);
const b = await Promise.resolve(2);
return a + b;   // 3`,
    },
    {
      title: 'Promise.all fails fast',
      body: `\`Promise.all\` resolves with every value or rejects as soon as one promise rejects. \`Promise.allSettled\` waits for all and reports each outcome.`,
      code: `await Promise.all([a(), b()]);        // rejects on first failure
await Promise.allSettled([a(), b()]); // waits for all`,
    },
    {
      title: 'Type aliases document contracts',
      body: `\`type Handler = (payload: string) => void\` names the listener shape once, so registration and dispatch both check the same signature. A typo in a listener is then caught where it is registered.`,
      code: `type Handler = (payload: string) => void;
function on(h: Handler) { handlers.push(h); }`,
    },
  ],
  'typescript-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small data structures and utilities built from ordinary pieces. Each card explains why the chosen structure fits, so you can rebuild it from first principles.`,
    },
    {
      title: 'Map order powers an LRU',
      body: `A \`Map\` iterates in insertion order. Deleting and re-setting a key on access moves it to newest, so the first key is the eviction candidate.`,
      code: `map.delete(key);
map.set(key, value);`,
    },
    {
      title: 'Recursive retry decrements a budget',
      body: `Catching a failure and calling the function again with \`attempts - 1\` retries until the budget runs out, then rethrows the last error. Each retry starts a fresh promise chain.`,
      code: `return fn().catch((err) =>
  attempts <= 1 ? Promise.reject(err) : retry(fn, attempts - 1),
);`,
    },
    {
      title: 'A heap orders by priority',
      body: `A binary heap gives O(log n) inserts and O(1) peek at the highest-priority job, which fits a priority queue better than a sorted array. The array-backed heap keeps every parent ahead of its children.`,
      code: `heap.push(job);   // O(log n)
heap.peek();      // O(1) - highest priority`,
    },
    {
      title: 'Utility types extract signatures',
      body: `\`Parameters<F>\` is the tuple of a function's argument types and \`ReturnType<typeof setTimeout>\` is its return type - so wrappers stay typed without hardcoding. They update automatically when the wrapped function changes.`,
      code: `function debounce<F extends (...args: any[]) => void>(fn: F, ms: number) {
  return (...args: Parameters<F>) => { /* ... */ };
}`,
    },
  ],
  'typescript-strings': [
    {
      title: 'In this lesson',
      body: `TypeScript strings are JavaScript strings: immutable UTF-16 sequences whose methods return new strings. These cards cover what that means when you edit, format and measure text.`,
    },
    {
      title: 'Strings never change',
      body: `A string is immutable: you cannot edit it in place, and every method returns a new string. That is why chaining works so naturally.`,
      code: `const s = "abc";
s.toUpperCase(); // "ABC" - a new string
s;               // "abc" - unchanged`,
    },
    {
      title: 'length counts UTF-16 code units',
      body: `\`length\` counts UTF-16 code units, not characters: an emoji outside the basic plane is a surrogate pair and counts 2. Spread the string to iterate code points instead.`,
      code: `"😀".length        // 2
[..."😀"].length   // 1`,
    },
    {
      title: 'slice is end-exclusive',
      body: `\`slice(start, end)\` includes \`start\` but not \`end\`, and a one-argument call runs to the end of the string. Negative indexes count from the end.`,
      code: `"5551234567".slice(0, 3)   // "555"
"5551234567".slice(3)      // "1234567"`,
    },
    {
      title: 'toFixed fixes decimals',
      body: `\`(3.14159).toFixed(2)\` returns the string \`"3.14"\`, rounded to two decimals. \`Math.round\` returns a number instead.`,
      code: `(3.14159).toFixed(2)   // "3.14"
Math.round(3.14159)   // 3`,
    },
    {
      title: 'replace swaps only the first match',
      body: `With a string pattern, \`replace\` changes the first occurrence. Use \`replaceAll\` or a global regex for every one.`,
      code: `"a-b-c".replace("-", "+")    // a+b-c
"a-b-c".replaceAll("-", "+") // a+b+c`,
    },
  ],
  'typescript-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards compare Map, Set, arrays and plain objects on lookups, ordering and key identity.`,
    },
    {
      title: 'Map keys can be anything',
      body: `Unlike a plain object, a \`Map\` accepts object keys, preserves insertion order and exposes \`size\`. A plain object coerces its keys to strings or symbols.`,
      code: `const m = new Map<object, string>();
m.set({ id: 1 }, "one");`,
    },
    {
      title: 'Hash lookup beats a scan',
      body: `\`Map.get\` and \`Set.has\` are O(1) on average, while \`Array.includes\` checks elements in order: O(n). Choose the structure for the operation you do most.`,
      code: `map.get(k);      // O(1) average
xs.includes(x);  // O(n)`,
    },
    {
      title: 'Setting a key replaces its value',
      body: `\`map.set(k, v)\` on an existing key updates it in place - the size does not grow and its position in insertion order stays. Use \`has\` first when you need to know whether the key was new.`,
      code: `m.set("a", 1);
m.set("a", 11);   // still one entry
m.get("a");       // 11`,
    },
    {
      title: 'Object keys have a special order',
      body: `\`Object.keys\` lists integer-like keys first in ascending numeric order, then the other keys in insertion order. A \`Map\` keeps pure insertion order.`,
      code: `Object.keys({ "2": 1, "1": 2, b: 3 });   // ["1", "2", "b"]`,
    },
  ],
  'typescript-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The JavaScript standard library is huge, but a few built-ins carry most day-to-day work - and each has a sharp edge worth knowing before it bites.`,
    },
    {
      title: 'Math.round is asymmetric',
      body: `\`Math.round\` rounds halves toward +Infinity: \`2.5\` is 3 but \`-2.5\` is -2. \`Math.floor(-2.5)\` is -3 and \`Math.trunc\` drops the fraction.`,
      code: `Math.round(2.5), Math.round(-2.5)   // 3 -2
Math.floor(-2.5)                   // -3`,
    },
    {
      title: 'readFileSync with encoding',
      body: `Passing \`"utf8"\` makes \`fs.readFileSync\` return a string instead of a Buffer, and it throws on I/O errors. In a browser you would fetch the URL instead.`,
      code: `fs.readFileSync("data.txt", "utf8")`,
    },
    {
      title: 'Months are 0-based',
      body: `\`Date\` counts months from 0: 0 is January and 1 is February, so \`Date.UTC(2024, 1, 29)\` is Feb 29. Add the offset when converting from a human month.`,
      code: `new Date(Date.UTC(2024, 1, 29)).toISOString().slice(0, 10)   // 2024-02-29`,
    },
    {
      title: 'Dates normalize overflow',
      body: `Out-of-range parts roll over instead of failing: Feb 30 becomes Mar 1. That makes date arithmetic such as "add one day" safe.`,
      code: `const d = new Date(Date.UTC(2024, 1, 29));
d.setUTCDate(d.getUTCDate() + 1);   // 2024-03-01`,
    },
    {
      title: 'sort compares strings by default',
      body: `Without a comparator, \`sort\` converts elements to strings, so \`10\` comes before \`2\`, and it mutates the array. Pass \`(a, b) => a - b\` for numeric order.`,
      code: `[10, 9, 1].sort()               // [1, 10, 9]
[10, 9, 1].sort((a, b) => a - b) // [1, 9, 10]`,
    },
  ],
  'typescript-fundamentals-narrowing': [
    {
      title: 'In this lesson',
      body: `Narrowing is how TypeScript turns a broad union into a precise type inside a branch. These cards cover the guards that make unions usable.`,
    },
    {
      title: 'typeof narrows primitives',
      body: `Checking \`typeof\` against a literal tells the compiler which primitive a union member is. Inside the branch, only that member's operations are allowed.`,
      code: `function pad(v: string | number) {
  if (typeof v === "number") return v.toFixed(1);
  return v.trim();   // string here
}`,
    },
    {
      title: 'Truthiness removes nullish values',
      body: `An \`if (value)\` check drops \`null\`, \`undefined\` and every other falsy value from the type. That is why an optional string becomes a plain string inside the branch.`,
      code: `function label(name?: string) {
  return name ? name.toUpperCase() : "anonymous";
}`,
    },
    {
      title: 'in narrows object unions',
      body: `For a union of objects, checking \`"key" in value\` selects the members that declare that key. The else branch keeps the rest.`,
      code: `type Dog = { bark: () => void };
type Fish = { swim: () => void };
function move(pet: Dog | Fish) {
  if ("bark" in pet) pet.bark(); else pet.swim();
}`,
    },
    {
      title: 'Type predicates name your own guard',
      body: `A function returning \`x is T\` teaches the compiler your check. After \`if (isString(x))\`, \`x\` is a string - the same narrowing as \`typeof\`, reusable and named.`,
      code: `function isString(x: unknown): x is string {
  return typeof x === "string";
}`,
    },
  ],
  'typescript-fundamentals-generics': [
    {
      title: 'In this lesson',
      body: `Generics let one function or type work for many types without giving up type information. These cards cover type parameters, inference and constraints.`,
    },
    {
      title: 'A type parameter links input to output',
      body: `\`T\` is a placeholder for a type chosen at the call, not a value. Because the same \`T\` appears in the parameter and the return type, the result keeps the input's type.`,
      code: `function first<T>(xs: T[]): T | undefined {
  return xs[0];
}`,
    },
    {
      title: 'Inference fills the parameter',
      body: `You rarely pass \`T\` explicitly: the compiler infers it from the arguments. \`first([1, 2])\` infers \`T = number\`, so the result is \`number | undefined\`.`,
      code: `const n = first([1, 2]);   // number | undefined
const s = first(["a"]);    // string | undefined`,
    },
    {
      title: 'Constraints guarantee a minimum shape',
      body: `\`T extends { length: number }\` limits \`T\` to types with a \`length\` property, so the body may use it. Strings, arrays and anything else with \`length\` still qualify.`,
      code: `function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}`,
    },
    {
      title: 'Generic types compose',
      body: `A generic type is a recipe that takes type arguments: \`Box<T>\` holds a \`T\`, and \`Box<number[]>\` holds an array. Interfaces and type aliases can be generic too.`,
      code: `type Box<T> = { value: T };
const b: Box<number[]> = { value: [1, 2] };`,
    },
  ],
};
