/**
 * The CodeLingo JavaScript course: eleven units from syntax to machine coding.
 *
 * Content is static and client-side, like the DSA roadmap: each unit holds one
 * lesson of four multiple-choice challenges, and progress is stored separately
 * (`../../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const JAVASCRIPT_UNITS: CodeLingoUnit[] = [
  {
    id: 'javascript-overview',
    title: 'JavaScript Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'javascript-overview',
        title: 'What JavaScript is',
        challenges: [
          {
            id: 'javascript-overview:1',
            type: 'assist',
            question: 'Where can JavaScript run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              { id: 'b', text: 'In browsers, on servers via Node.js, and in many other hosts' },
              { id: 'c', text: 'Only inside HTML pages' },
              { id: 'd', text: 'Only on the Java virtual machine' },
            ],
            correctOption: 'b',
            explanation:
              'An engine such as V8 executes the language; a browser and Node.js are hosts that wrap it with different APIs (DOM versus files and sockets).',
          },
          {
            id: 'javascript-overview:2',
            type: 'select',
            question: 'What does "dynamically typed" mean in JavaScript?',
            options: [
              { id: 'a', text: 'Variables have a fixed type chosen at declaration' },
              { id: 'b', text: 'Types belong to values and are checked at runtime' },
              { id: 'c', text: 'There are no types at all' },
              { id: 'd', text: 'Types are enforced only by the editor' },
            ],
            correctOption: 'b',
            explanation:
              'A variable is just a name: it can hold a number and later a string, because the value carries the type.',
          },
          {
            id: 'javascript-overview:3',
            type: 'assist',
            question: 'Which programming styles does JavaScript support?',
            options: [
              { id: 'a', text: 'Only object-oriented' },
              { id: 'b', text: 'Only functional' },
              { id: 'c', text: 'Procedural, object-oriented and functional together' },
              { id: 'd', text: 'Only logic programming' },
            ],
            correctOption: 'c',
            explanation:
              'You can write plain functions, class hierarchies, or pipelines of map/filter/reduce in the same file.',
          },
          {
            id: 'javascript-overview:4',
            type: 'select',
            question: 'What is the event loop for?',
            options: [
              { id: 'a', text: 'Running many threads in parallel' },
              { id: 'b', text: 'Queuing callbacks to run when the single thread is free' },
              { id: 'c', text: 'Compiling JavaScript to machine code' },
              { id: 'd', text: 'Freeing unused memory' },
            ],
            correctOption: 'b',
            explanation:
              'JavaScript runs one thread: timers, promises and I/O callbacks wait in queues and resume between tasks, so a long synchronous loop blocks everything.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-basics',
    title: 'JavaScript Basics',
    description: 'Values, declarations, coercion and the first quirks of the object model.',
    color: '#58cc02',
    lessons: [
      {
        id: 'javascript-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'javascript-basics:1',
            type: 'select',
            question: 'What does this log?',
            code: `const a = [1, 2];
const b = a;
b.push(3);
console.log(a.length);`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: 'undefined', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Arrays are objects, so b holds the same reference as a; const only stops rebinding, not mutation.',
          },
          {
            id: 'javascript-basics:2',
            type: 'assist',
            question: 'Which statement about `let` and `const` is true?',
            options: [
              { id: 'a', text: 'let can be reassigned; const cannot be rebound' },
              { id: 'b', text: 'const makes the value deeply immutable' },
              { id: 'c', text: 'Both are function-scoped' },
              { id: 'd', text: 'let is not hoisted at all' },
            ],
            correctOption: 'a',
            explanation:
              'const protects the binding only, so object contents can still change; both declarations are block-scoped.',
          },
          {
            id: 'javascript-basics:3',
            type: 'select',
            question: 'What does this log?',
            code: `console.log(typeof null);`,
            options: [
              { id: 'a', text: '"null"', mono: true },
              { id: 'b', text: '"undefined"', mono: true },
              { id: 'c', text: '"object"', mono: true },
              { id: 'd', text: '"number"', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'typeof null is "object", a historical quirk; test for null with `value === null` instead.',
          },
          {
            id: 'javascript-basics:4',
            type: 'assist',
            question: 'What is NaN?',
            options: [
              { id: 'a', text: 'The same as undefined' },
              { id: 'b', text: 'A keyword usable only in loops' },
              { id: 'c', text: 'A string constant' },
              { id: 'd', text: 'A numeric value produced by invalid math' },
            ],
            correctOption: 'd',
            explanation:
              'NaN is a number value such as 0 / 0, and it is not equal to itself, so use Number.isNaN.',
          },
        ],
      },
      {
        id: 'javascript-fundamentals-values',
        title: 'Values & equality',
        challenges: [
          {
            id: 'javascript-fundamentals-values:1',
            type: 'select',
            question: 'What does this log?',
            code: `console.log(1 == '1', 1 === '1');`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '== converts the string to a number before comparing; === also requires both sides to have the same type, so it is the safer default.',
          },
          {
            id: 'javascript-fundamentals-values:2',
            type: 'select',
            question: 'What does this log?',
            code: `console.log('5' - 2, '5' + 2);`,
            options: [
              { id: 'a', text: '3 52', mono: true },
              { id: 'b', text: '3 7', mono: true },
              { id: 'c', text: '52 52', mono: true },
              { id: 'd', text: 'NaN 52', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The minus operator only does math, so it converts the string to 5; plus sees a string operand and concatenates instead.',
          },
          {
            id: 'javascript-fundamentals-values:3',
            type: 'assist',
            question: 'Which of these values is truthy?',
            options: [
              { id: 'a', text: '0' },
              { id: 'b', text: "''" },
              { id: 'c', text: "'0'" },
              { id: 'd', text: 'NaN' },
            ],
            correctOption: 'c',
            explanation:
              'The falsy values are 0, -0, 0n, "", false, null, undefined and NaN. A non-empty string such as "0" is truthy.',
          },
          {
            id: 'javascript-fundamentals-values:4',
            type: 'select',
            question: 'What does this log?',
            code: `console.log(Object.is(NaN, NaN), NaN === NaN);`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Object.is treats NaN as equal to itself; === never does. Object.is also distinguishes 0 from -0.',
          },
        ],
      },
      {
        id: 'javascript-fundamentals-functions',
        title: 'Functions',
        challenges: [
          {
            id: 'javascript-fundamentals-functions:1',
            type: 'assist',
            question: 'What does a function with no return statement return?',
            options: [
              { id: 'a', text: 'undefined' },
              { id: 'b', text: 'null' },
              { id: 'c', text: '0' },
              { id: 'd', text: 'Nothing: the call is a syntax error' },
            ],
            correctOption: 'a',
            explanation:
              'Every call returns a value; falling off the end of the body yields undefined. null only appears if you write return null.',
          },
          {
            id: 'javascript-fundamentals-functions:2',
            type: 'select',
            question: 'Which call works before its definition line?',
            code: `console.log(declared());
console.log(expressed());
function declared() { return 1; }
const expressed = () => 2;`,
            options: [
              { id: 'a', text: 'Both' },
              { id: 'b', text: 'Only declared' },
              { id: 'c', text: 'Only expressed' },
              { id: 'd', text: 'Neither' },
            ],
            correctOption: 'b',
            explanation:
              'Function declarations are hoisted whole. A const arrow is not initialized until its line, so calling it early throws a ReferenceError (the temporal dead zone).',
          },
          {
            id: 'javascript-fundamentals-functions:3',
            type: 'select',
            question: 'What does this log?',
            code: `function f(a, b = a + 1) { return b; }
console.log(f(1), f(1, 10));`,
            options: [
              { id: 'a', text: '1 10', mono: true },
              { id: 'b', text: '2 10', mono: true },
              { id: 'c', text: '2 11', mono: true },
              { id: 'd', text: 'undefined 10', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'A default applies only when the argument is missing or undefined: f(1) computes 1 + 1, while f(1, 10) keeps 10.',
          },
          {
            id: 'javascript-fundamentals-functions:4',
            type: 'assist',
            question: 'What is `xs` inside `function f(...xs) {}`?',
            options: [
              { id: 'a', text: 'A real array of the extra arguments' },
              { id: 'b', text: 'The first argument' },
              { id: 'c', text: 'An arguments-like object, not an array' },
              { id: 'd', text: 'undefined until you call f' },
            ],
            correctOption: 'a',
            explanation:
              'Rest parameters collect the remaining arguments into a real array, so array methods work directly - unlike the older arguments object.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-types',
    title: 'JavaScript Types & Privacy',
    description: 'Seven primitives, floating-point limits and runtime-enforced privacy.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'javascript-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'javascript-primitive-types:1',
            type: 'select',
            question: 'How many primitive types does JavaScript have?',
            options: [
              { id: 'a', text: '5' },
              { id: 'b', text: '6' },
              { id: 'c', text: '7' },
              { id: 'd', text: '8' },
            ],
            correctOption: 'c',
            explanation:
              'string, number, bigint, boolean, undefined, null and symbol. Objects (arrays, functions, dates) are the only non-primitive type.',
          },
          {
            id: 'javascript-primitive-types:2',
            type: 'assist',
            question: 'What is Number.MAX_SAFE_INTEGER?',
            options: [
              { id: 'a', text: '2^31 - 1' },
              { id: 'b', text: '2^53 - 1' },
              { id: 'c', text: '2^63 - 1' },
              { id: 'd', text: 'Infinity' },
            ],
            correctOption: 'b',
            explanation:
              'Numbers are doubles, so integers are exact only to 2^53 - 1 (9007199254740991). bigint is exact beyond that.',
          },
          {
            id: 'javascript-primitive-types:3',
            type: 'select',
            question: 'What does typeof null return?',
            options: [
              { id: 'a', text: "'null'", mono: true },
              { id: 'b', text: "'object'", mono: true },
              { id: 'c', text: "'undefined'", mono: true },
              { id: 'd', text: "'boolean'", mono: true },
            ],
            correctOption: 'b',
            explanation:
              'A historical quirk from the first implementation. Test for null with value === null instead.',
          },
          {
            id: 'javascript-primitive-types:4',
            type: 'assist',
            question: 'Which of these is NOT a primitive?',
            options: [
              { id: 'a', text: 'string', mono: true },
              { id: 'b', text: 'symbol', mono: true },
              { id: 'c', text: 'bigint', mono: true },
              { id: 'd', text: 'Array', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Arrays are objects, as are functions and dates. The primitive list is fixed and arrays are not on it.',
          },
        ],
      },
      {
        id: 'javascript-access-modifiers',
        title: 'Privacy & access',
        challenges: [
          {
            id: 'javascript-access-modifiers:1',
            type: 'assist',
            question: 'Which syntax creates a truly private class field?',
            options: [
              { id: 'a', text: '_name', mono: true },
              { id: 'b', text: 'private name', mono: true },
              { id: 'c', text: '@name', mono: true },
              { id: 'd', text: '#name', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '# fields are enforced by the runtime: outside code cannot read or write them, and they do not appear in Object.keys.',
          },
          {
            id: 'javascript-access-modifiers:2',
            type: 'select',
            question: 'What does a leading underscore (_name) mean?',
            options: [
              { id: 'a', text: 'Runtime-enforced private' },
              { id: 'b', text: 'A convention only' },
              { id: 'c', text: 'Read-only' },
              { id: 'd', text: 'A static field' },
            ],
            correctOption: 'b',
            explanation:
              'It signals internal use to other developers; nothing enforces it.',
          },
          {
            id: 'javascript-access-modifiers:3',
            type: 'assist',
            question: 'What does static mean on a class member?',
            options: [
              { id: 'a', text: 'Private' },
              { id: 'b', text: 'Belongs to the class, not instances' },
              { id: 'c', text: 'Immutable' },
              { id: 'd', text: 'Exported' },
            ],
            correctOption: 'b',
            explanation:
              'static is about where the member lives, not visibility: it is reached through the class itself.',
          },
          {
            id: 'javascript-access-modifiers:4',
            type: 'select',
            question: 'How does an ES module keep a declaration private?',
            options: [
              { id: 'a', text: 'With the private keyword' },
              { id: 'b', text: 'With a # prefix' },
              { id: 'c', text: 'By not exporting it' },
              { id: 'd', text: 'By putting it in a class' },
            ],
            correctOption: 'c',
            explanation:
              'Only exported bindings are visible to importers; everything else stays module-scoped.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-control',
    title: 'JavaScript Control Flow',
    description: 'Branches, loops, functions and errors.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'javascript-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'javascript-control:1',
            type: 'assist',
            question: 'Which array method keeps the elements whose callback is truthy?',
            options: [
              { id: 'a', text: 'forEach', mono: true },
              { id: 'b', text: 'find', mono: true },
              { id: 'c', text: 'filter', mono: true },
              { id: 'd', text: 'some', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'filter returns a new array of matches, while find returns the first matching element itself.',
          },
          {
            id: 'javascript-control:2',
            type: 'select',
            question: 'What does this log?',
            code: `for (var i = 0; i < 3; i++) {}
console.log(i);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: 'ReferenceError', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'var is function-scoped (global here), so i survives the loop holding the value that failed the test: 3.',
          },
          {
            id: 'javascript-control:3',
            type: 'select',
            question: 'What does this log?',
            code: `function add(a, b) {
  return a + b;
}
console.log(add(1, 2), add("1", 2));`,
            options: [
              { id: 'a', text: '3 3', mono: true },
              { id: 'b', text: '3 12', mono: true },
              { id: 'c', text: '4 3', mono: true },
              { id: 'd', text: 'NaN 3', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '+ adds numbers, but with a string operand it concatenates, so add("1", 2) returns "12".',
          },
          {
            id: 'javascript-control:4',
            type: 'assist',
            question: "What does the catch block receive from `throw new Error('boom')`?",
            options: [
              { id: 'a', text: 'An Error object with a message property' },
              { id: 'b', text: "The string 'boom'" },
              { id: 'c', text: 'undefined', mono: true },
              { id: 'd', text: 'A rejected promise' },
            ],
            correctOption: 'a',
            explanation:
              'throw passes any value to catch, and an Error instance carries message and stack.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-collections',
    title: 'JavaScript Collections',
    description: 'Arrays, Maps, Sets and the methods that transform them.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'javascript-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'javascript-collections:1',
            type: 'select',
            question: 'What does this log?',
            code: `const m = new Map();
m.set("a", 1);
m.set("a", 2);
console.log(m.size, m.get("a"));`,
            options: [
              { id: 'a', text: '1 1', mono: true },
              { id: 'b', text: '2 2', mono: true },
              { id: 'c', text: '1 2', mono: true },
              { id: 'd', text: '2 1', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Setting an existing key replaces its value, so the map has one entry holding 2.',
          },
          {
            id: 'javascript-collections:2',
            type: 'assist',
            question: 'When should you prefer a Map over a plain object as a dictionary?',
            options: [
              { id: 'a', text: 'When keys are not strings or you need size and ordered iteration' },
              { id: 'b', text: 'When you need JSON serialization' },
              { id: 'c', text: 'When there are no keys' },
              { id: 'd', text: 'When values are functions' },
            ],
            correctOption: 'a',
            explanation:
              'Map accepts any key type and exposes size and insertion order; plain object keys are coerced to strings or symbols.',
          },
          {
            id: 'javascript-collections:3',
            type: 'select',
            question: 'What does this log?',
            code: `const xs = [10, 1, 2];
console.log(xs.sort());`,
            options: [
              { id: 'a', text: '[1, 2, 10]', mono: true },
              { id: 'b', text: '[10, 1, 2]', mono: true },
              { id: 'c', text: '[1, 10, 2]', mono: true },
              { id: 'd', text: '[2, 1, 10]', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'The default comparator sorts string forms, so 10 comes before 2; pass (a, b) => a - b for numeric order.',
          },
          {
            id: 'javascript-collections:4',
            type: 'assist',
            question: 'What does `new Set([1, 2, 2, 3])` produce?',
            options: [
              { id: 'a', text: 'A set with four entries' },
              { id: 'b', text: 'An error because of the duplicate' },
              { id: 'c', text: 'An array [1, 2, 3]' },
              { id: 'd', text: 'A set with entries 1, 2, 3' },
            ],
            correctOption: 'd',
            explanation:
              'Set keeps unique values, so the duplicate 2 collapses; iteration follows insertion order.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-oop',
    title: 'JavaScript OOP',
    description: 'Prototypes, classes, inheritance and encapsulation.',
    color: '#ff9600',
    lessons: [
      {
        id: 'javascript-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'javascript-oop:1',
            type: 'assist',
            question: 'When you call `new Foo()`, what is `this` inside Foo?',
            options: [
              { id: 'a', text: 'The global object' },
              { id: 'b', text: 'The new object whose prototype is Foo.prototype' },
              { id: 'c', text: 'Foo itself' },
              { id: 'd', text: 'undefined always' },
            ],
            correctOption: 'b',
            explanation:
              "new creates an object, links it to the constructor's prototype, and calls the constructor with it as this.",
          },
          {
            id: 'javascript-oop:2',
            type: 'select',
            question: 'What does this log?',
            code: `class A {
  greet() { return "A"; }
}
class B extends A {
  greet() { return super.greet() + "B"; }
}
console.log(new B().greet());`,
            options: [
              { id: 'a', text: 'A', mono: true },
              { id: 'b', text: 'B', mono: true },
              { id: 'c', text: 'AB', mono: true },
              { id: 'd', text: 'BA', mono: true },
            ],
            correctOption: 'c',
            explanation: "super.greet() runs the parent method, returning 'A', and then 'B' is appended.",
          },
          {
            id: 'javascript-oop:3',
            type: 'assist',
            question: 'What does the `#` prefix on a class field like `#count` do?',
            options: [
              { id: 'a', text: 'Only accessible inside the class body' },
              { id: 'b', text: 'Accessible from any code that knows the name' },
              { id: 'c', text: 'A comment' },
              { id: 'd', text: 'The same as a static field' },
            ],
            correctOption: 'a',
            explanation:
              '# names are enforced as private by the engine, not just by convention, and subclasses cannot read them.',
          },
          {
            id: 'javascript-oop:4',
            type: 'select',
            question: 'What does this log?',
            code: `const base = { hi() { return "hi"; } };
const child = Object.create(base);
console.log(child.hi(), Object.hasOwn(child, "hi"));`,
            options: [
              { id: 'a', text: 'hi true', mono: true },
              { id: 'b', text: 'hi false', mono: true },
              { id: 'c', text: 'undefined false', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Lookup walks the prototype chain to find hi on base, but child has no own hi property.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-functional',
    title: 'JavaScript Functional Programming',
    description: 'Closures, purity and transforming data with functions.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'javascript-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'javascript-functional:1',
            type: 'select',
            question: 'What does this log?',
            code: `const add = (a) => (b) => a + b;
console.log(add(2)(3));`,
            options: [
              { id: 'a', text: '5', mono: true },
              { id: 'b', text: '6', mono: true },
              { id: 'c', text: 'undefined', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'add(2) returns a function that closes over a, and calling it with 3 computes 2 + 3.',
          },
          {
            id: 'javascript-functional:2',
            type: 'assist',
            question: 'What makes a function pure?',
            options: [
              { id: 'a', text: 'It uses arrow syntax' },
              { id: 'b', text: 'It returns the same output for the same input and has no side effects' },
              { id: 'c', text: 'It never throws' },
              { id: 'd', text: 'It is declared with const' },
            ],
            correctOption: 'b',
            explanation:
              'Purity is about deterministic output and no observable side effects; syntax has nothing to do with it.',
          },
          {
            id: 'javascript-functional:3',
            type: 'select',
            question: 'What does this log?',
            code: `const xs = [1, 2, 3];
const ys = xs.map((x) => x * 2);
xs[0] = 9;
console.log(ys[0]);`,
            options: [
              { id: 'a', text: '9', mono: true },
              { id: 'b', text: '18', mono: true },
              { id: 'c', text: 'undefined', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'map builds a new array of numbers; changing xs afterwards does not affect ys.',
          },
          {
            id: 'javascript-functional:4',
            type: 'assist',
            question: 'Which array method folds a list into a single value?',
            options: [
              { id: 'a', text: 'map', mono: true },
              { id: 'b', text: 'filter', mono: true },
              { id: 'c', text: 'reduce', mono: true },
              { id: 'd', text: 'slice', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'reduce threads an accumulator through the array and returns the final value.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-concurrency',
    title: 'JavaScript Concurrency',
    description: 'The event loop, promises, microtasks and pub/sub.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'javascript-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'javascript-concurrency:1',
            type: 'assist',
            question:
              'With `setTimeout(f, 0)` and `Promise.resolve().then(g)` queued, which runs first?',
            options: [
              { id: 'a', text: 'f, because it was queued first' },
              { id: 'b', text: 'They race randomly' },
              { id: 'c', text: 'g, because promise callbacks are microtasks' },
              { id: 'd', text: 'Both never run' },
            ],
            correctOption: 'c',
            explanation:
              'The event loop drains the microtask queue (promises) before the next macrotask such as a timer.',
          },
          {
            id: 'javascript-concurrency:2',
            type: 'select',
            question: 'What is the order of the logged letters?',
            code: `console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`,
            options: [
              { id: 'a', text: 'A B C D', mono: true },
              { id: 'b', text: 'A D B C', mono: true },
              { id: 'c', text: 'A C D B', mono: true },
              { id: 'd', text: 'A D C B', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Synchronous logs A and D happen first, then the microtask C, then the timer macrotask B.',
          },
          {
            id: 'javascript-concurrency:3',
            type: 'assist',
            question: "In Node's EventEmitter, what does emitting an event with no listeners do?",
            options: [
              { id: 'a', text: 'Returns false and does nothing' },
              { id: 'b', text: 'Throws an error' },
              { id: 'c', text: 'Queues the event for later' },
              { id: 'd', text: 'Logs a warning' },
            ],
            correctOption: 'a',
            explanation:
              "emit returns false when no listener handled the event; only the special 'error' event throws without a listener.",
          },
          {
            id: 'javascript-concurrency:4',
            type: 'select',
            question: 'What does this log?',
            code: `async function f() {
  try {
    await Promise.reject(new Error("x"));
  } catch (e) {
    return "caught " + e.message;
  }
}
f().then(console.log);`,
            options: [
              { id: 'a', text: 'x', mono: true },
              { id: 'b', text: 'unhandled rejection', mono: true },
              { id: 'c', text: 'caught x', mono: true },
              { id: 'd', text: 'undefined', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Awaiting a rejected promise throws inside the async function, so catch handles it and f resolves with the string.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-machine-coding',
    title: 'JavaScript Machine Coding',
    description: 'Design choices for caches, debouncing, retries and log counting.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'javascript-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'javascript-machine-coding:1',
            type: 'assist',
            question: 'Which combination gives an O(1) LRU cache in JavaScript?',
            options: [
              { id: 'a', text: 'An array and indexOf' },
              { id: 'b', text: 'A Set of values' },
              { id: 'c', text: 'A sorted array of timestamps' },
              { id: 'd', text: 'A Map (insertion-ordered) plus delete/re-set on access' },
            ],
            correctOption: 'd',
            explanation:
              'Map preserves insertion order: deleting and re-inserting a key on access moves it to newest, and the first key is evicted.',
          },
          {
            id: 'javascript-machine-coding:2',
            type: 'select',
            question: 'What does the returned function do when called repeatedly within ms?',
            code: `function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}`,
            options: [
              { id: 'a', text: 'Runs fn on every call' },
              { id: 'b', text: 'Runs fn once after calls stop for ms' },
              { id: 'c', text: 'Runs fn immediately then ignores calls' },
              { id: 'd', text: 'Queues every call' },
            ],
            correctOption: 'b',
            explanation:
              'Each call cancels the pending timer and starts a new one, so fn fires only after a quiet period.',
          },
          {
            id: 'javascript-machine-coding:3',
            type: 'assist',
            question: 'For a retry with exponential backoff, what should grow between attempts?',
            options: [
              { id: 'a', text: 'The payload size' },
              { id: 'b', text: 'The number of threads' },
              { id: 'c', text: 'The delay, usually doubling with a cap' },
              { id: 'd', text: 'The timeout of every request forever' },
            ],
            correctOption: 'c',
            explanation:
              'Doubling spreads retries out and a cap bounds the wait; jitter keeps clients from retrying in lockstep.',
          },
          {
            id: 'javascript-machine-coding:4',
            type: 'select',
            question: 'What is stored when a log level appears for the first time?',
            code: `const counts = new Map();
for (const line of logs) {
  const level = line.split(" ")[0];
  counts.set(level, (counts.get(level) ?? 0) + 1);
}`,
            options: [
              { id: 'a', text: '1, because the default is 0' },
              { id: 'b', text: 'It throws because get returns undefined' },
              { id: 'c', text: 'undefined', mono: true },
              { id: 'd', text: 'The line is skipped' },
            ],
            correctOption: 'a',
            explanation:
              '?? supplies 0 only when the key is absent, so the first occurrence counts as 1.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-strings',
    title: 'JavaScript Strings & text',
    description: 'JavaScript strings are immutable UTF-16 sequences whose methods return new strings.',
    color: '#ffc800',
    lessons: [
      {
        id: 'javascript-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'javascript-strings:1',
            type: 'assist',
            question: 'What is a JavaScript string?',
            options: [
              { id: 'a', text: 'A mutable array of bytes' },
              { id: 'b', text: 'An immutable sequence of UTF-16 code units' },
              { id: 'c', text: 'An immutable sequence of Unicode code points' },
              { id: 'd', text: 'A linked list of characters' },
            ],
            correctOption: 'b',
            explanation:
              'Strings are immutable and indexed by UTF-16 code units, so an emoji is a surrogate pair of two units; methods such as slice return new strings. Literals are primitives, not String objects.',
          },
          {
            id: 'javascript-strings:2',
            type: 'select',
            question: 'What does this log?',
            code: `const s = " a,b,c ";
const parts = s.trim().split(",");
console.log(parts.join("-"), "banana".replaceAll("a", "o"));`,
            options: [
              { id: 'a', text: 'a-b-c bonono', mono: true },
              { id: 'b', text: ' a-b-c bonono', mono: true },
              { id: 'c', text: 'a,b,c banana', mono: true },
              { id: 'd', text: 'a-b-c banana', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'trim removes the spaces, split cuts on commas, join glues with - and replaceAll swaps every a for o.',
          },
          {
            id: 'javascript-strings:3',
            type: 'assist',
            question: 'Which expression renders 3.14159 with exactly two decimal places?',
            options: [
              { id: 'a', text: '(3.14159).toFixed(2)', mono: true },
              { id: 'b', text: '(3.14159).toPrecision(2)', mono: true },
              { id: 'c', text: 'Math.round(3.14159)', mono: true },
              { id: 'd', text: 'String(3.14159)', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'toFixed(2) returns a string with two fractional digits, while toPrecision(2) keeps two significant digits and Math.round returns an integer.',
          },
          {
            id: 'javascript-strings:4',
            type: 'select',
            question: 'What does this log?',
            code: `const s = "😀";
console.log(s.length, [...s].length);`,
            options: [
              { id: 'a', text: '1 1', mono: true },
              { id: 'b', text: '2 1', mono: true },
              { id: 'c', text: '2 2', mono: true },
              { id: 'd', text: '1 2', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'length counts UTF-16 code units, so the emoji is a surrogate pair of length 2; spread iterates code points, giving 1. Grapheme clusters can be fewer still.',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript-stdlib',
    title: 'JavaScript Standard library',
    description: "JavaScript's built-ins cover math, JSON, dates, regex and Node's file system.",
    color: '#ff86d0',
    lessons: [
      {
        id: 'javascript-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'javascript-collections-framework:1',
            type: 'assist',
            question: 'Which built-in holds a fixed-size array of numbers backed by a binary buffer?',
            options: [
              { id: 'a', text: 'Array', mono: true },
              { id: 'b', text: 'Int32Array', mono: true },
              { id: 'c', text: 'Set', mono: true },
              { id: 'd', text: 'Map', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Typed arrays such as Int32Array view an ArrayBuffer as raw numeric storage, which is compact and fast for binary data; a normal Array holds arbitrary values.',
          },
          {
            id: 'javascript-collections-framework:2',
            type: 'assist',
            question: 'Which complexity statement about JavaScript collections is right?',
            options: [
              { id: 'a', text: 'Array.push is amortized O(1), and Set.has is O(1) on average' },
              { id: 'b', text: 'Array.shift is O(1)' },
              { id: 'c', text: 'Set.has is always O(n)' },
              { id: 'd', text: 'Object key lookup is O(log n)' },
            ],
            correctOption: 'a',
            explanation:
              'push amortizes array growth and Set hashes for average O(1); shift moves every element (O(n)) and plain objects are hash-like, not trees.',
          },
          {
            id: 'javascript-collections-framework:3',
            type: 'select',
            question: 'What does this log?',
            code: `const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);
const both = [...a].filter((x) => b.has(x));
console.log(both.join(","));`,
            options: [
              { id: 'a', text: '2,3', mono: true },
              { id: 'b', text: '1,2,3,4', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: '1,4', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Spreading a Set yields its values in insertion order, filter keeps those b also has, and join renders 2,3.',
          },
          {
            id: 'javascript-collections-framework:4',
            type: 'select',
            question: 'What does this log?',
            code: `const m = new Map();
m.set({ id: 1 }, "x");
console.log(m.get({ id: 1 }), m.size);`,
            options: [
              { id: 'a', text: 'x 1', mono: true },
              { id: 'b', text: 'undefined 1', mono: true },
              { id: 'c', text: 'x 2', mono: true },
              { id: 'd', text: 'undefined 0', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Map compares keys with SameValueZero, which for objects means reference identity: the second literal is a different object, so the lookup misses while the entry remains.',
          },
        ],
      },
      {
        id: 'javascript-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'javascript-stdlib-tour:1',
            type: 'assist',
            question: 'What does `0.1 + 0.2 === 0.3` evaluate to?',
            options: [
              { id: 'a', text: 'true, because the sum is 0.3' },
              { id: 'b', text: 'false, because binary floating point cannot represent the decimals exactly' },
              { id: 'c', text: 'NaN', mono: true },
              { id: 'd', text: 'It throws a TypeError' },
            ],
            correctOption: 'b',
            explanation:
              'IEEE-754 doubles cannot represent 0.1, 0.2 or 0.3 exactly, so the sum is 0.30000000000000004; compare with Math.abs(a - b) < Number.EPSILON instead.',
          },
          {
            id: 'javascript-stdlib-tour:2',
            type: 'select',
            question: 'For in.txt containing two lines, what does this print?',
            code: `const fs = require("fs");
const lines = fs.readFileSync("in.txt", "utf8").trimEnd().split("\\n");
console.log(lines.length);`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: 'an error' },
            ],
            correctOption: 'b',
            explanation:
              'readFileSync with utf8 returns a string; trimEnd drops the trailing newline so split yields exactly the two lines.',
          },
          {
            id: 'javascript-stdlib-tour:3',
            type: 'select',
            question: 'What does this log?',
            code: `console.log(JSON.stringify({ n: NaN, f: undefined }));`,
            options: [
              { id: 'a', text: '{"n":null}', mono: true },
              { id: 'b', text: '{"n":NaN}', mono: true },
              { id: 'c', text: '{"n":null,"f":null}', mono: true },
              { id: 'd', text: 'undefined', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'NaN serializes as null and properties whose value is undefined are dropped; an array would keep null placeholders instead.',
          },
          {
            id: 'javascript-stdlib-tour:4',
            type: 'assist',
            question: 'What does `"a1b22".match(/[0-9]+/g)` return?',
            options: [
              { id: 'a', text: '["1", "22"]', mono: true },
              { id: 'b', text: '["1", "2", "2"]', mono: true },
              { id: 'c', text: '["a", "b"]', mono: true },
              { id: 'd', text: 'null', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'With the g flag match returns every run of digits: 1 and 22; without g it would return only the first match with its index.',
          },
        ],
      },
    ],
  },
];
