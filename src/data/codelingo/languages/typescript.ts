/**
 * The CodeLingo TypeScript course: eleven units from an overview to machine coding.
 *
 * Content is static and client-side, like the DSA roadmap: each unit holds one
 * lesson of four multiple-choice challenges, and progress is stored separately
 * (`../../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const TYPESCRIPT_UNITS: CodeLingoUnit[] = [
  {
    id: 'typescript-overview',
    title: 'TypeScript Overview',
    description: 'What TypeScript is, where it runs and how its types relate to JavaScript.',
    color: '#58cc02',
    lessons: [
      {
        id: 'typescript-overview',
        title: 'What TypeScript is',
        challenges: [
          {
            id: 'typescript-overview:1',
            type: 'assist',
            question: 'Where does TypeScript code run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              { id: 'b', text: 'Anywhere JavaScript runs, after it is compiled to JavaScript' },
              { id: 'c', text: 'Only on Node.js servers' },
              { id: 'd', text: 'On the TypeScript virtual machine' },
            ],
            correctOption: 'b',
            explanation:
              'There is no TypeScript engine: tsc or a bundler removes the types and emits JavaScript, which browsers, Node.js and other hosts already run.',
          },
          {
            id: 'typescript-overview:2',
            type: 'select',
            question: 'What kind of type system does TypeScript add to JavaScript?',
            options: [
              { id: 'a', text: 'Mandatory static types checked while the program runs' },
              { id: 'b', text: 'Optional static types checked by the compiler before the program runs' },
              { id: 'c', text: 'Dynamic types with no checking' },
              { id: 'd', text: 'Nominal types that only accept explicitly declared names' },
            ],
            correctOption: 'b',
            explanation:
              'Annotations are optional because inference supplies most types, and every check happens at compile time - nothing is verified at runtime.',
          },
          {
            id: 'typescript-overview:3',
            type: 'assist',
            question: "What is left of TypeScript's types at runtime?",
            options: [
              { id: 'a', text: 'They are checked by the JavaScript engine' },
              { id: 'b', text: 'They are erased: the emitted JavaScript has no type information' },
              { id: 'c', text: 'They become runtime assertions' },
              { id: 'd', text: 'They are kept for debugging' },
            ],
            correctOption: 'b',
            explanation:
              'Interfaces, annotations and generics vanish in the emitted JavaScript, so execution and memory follow JavaScript: one thread, an event loop and garbage collection.',
          },
          {
            id: 'typescript-overview:4',
            type: 'select',
            question: 'Which feature describes a function once for many types while keeping input and output linked?',
            options: [
              { id: 'a', text: 'any', mono: true },
              { id: 'b', text: 'unknown', mono: true },
              { id: 'c', text: 'A generic type parameter' },
              { id: 'd', text: 'A type assertion' },
            ],
            correctOption: 'c',
            explanation:
              'A generic such as `(xs: T[]) => T` is filled in per call, so the argument and the result stay the same type - `any` would sever that link.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-basics',
    title: 'TypeScript Basics',
    description: "Types, unions, narrowing and the type system's defaults.",
    color: '#58cc02',
    lessons: [
      {
        id: 'typescript-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'typescript-basics:1',
            type: 'assist',
            question: 'Which type means a value is either a string or a number?',
            options: [
              { id: 'a', text: 'string & number', mono: true },
              { id: 'b', text: 'string | number', mono: true },
              { id: 'c', text: 'string + number', mono: true },
              { id: 'd', text: 'string, number', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The union operator | accepts either member; & would demand a value that is both at once.',
          },
          {
            id: 'typescript-basics:2',
            type: 'select',
            question: 'What does this log?',
            code: `type User = { name: string; nickname?: string };
const u: User = { name: "Ada" };
console.log(u.nickname?.length ?? 0);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'undefined', mono: true },
              { id: 'c', text: '5', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Optional chaining yields undefined for the missing nickname, and ?? falls back to 0.',
          },
          {
            id: 'typescript-basics:3',
            type: 'select',
            question: 'Why does this fail to type-check?',
            code: `let x: unknown = "hi";
console.log(x.length);`,
            options: [
              { id: 'a', text: 'string has no length' },
              { id: 'b', text: 'let cannot hold a string' },
              { id: 'c', text: 'unknown must be narrowed or asserted before use' },
              { id: 'd', text: 'console.log accepts only numbers' },
            ],
            correctOption: 'c',
            explanation:
              "unknown accepts any value but permits only operations every type supports; narrow it first, e.g. typeof x === 'string'.",
          },
          {
            id: 'typescript-basics:4',
            type: 'assist',
            question: 'What is the difference between `any` and `unknown`?',
            options: [
              { id: 'a', text: 'They are identical' },
              { id: 'b', text: 'unknown disables checking; any must be narrowed' },
              { id: 'c', text: 'Both work only on functions' },
              { id: 'd', text: 'any disables checking; unknown must be narrowed' },
            ],
            correctOption: 'd',
            explanation:
              'Both accept anything, but unknown forces a check before use, so it is the safer default.',
          },
        ],
      },
      {
        id: 'typescript-fundamentals-narrowing',
        title: 'Narrowing',
        challenges: [
          {
            id: 'typescript-fundamentals-narrowing:1',
            type: 'select',
            question: 'Why is `value.trim()` allowed after the if?',
            code: `function pad(value: string | number) {
  if (typeof value === "number") return value.toFixed(1);
  return value.trim();
}`,
            options: [
              { id: 'a', text: 'Because trim also exists on numbers' },
              { id: 'b', text: 'Because typeof narrowed the remaining branch to string' },
              { id: 'c', text: 'Because the return type is any' },
              { id: 'd', text: 'It is not allowed' },
            ],
            correctOption: 'b',
            explanation:
              'typeof is a type guard: inside the branch the union member is known, and after the early return TypeScript narrows the rest to the other member.',
          },
          {
            id: 'typescript-fundamentals-narrowing:2',
            type: 'select',
            question: 'Why is `name.toUpperCase()` safe in the true branch?',
            code: `function label(name?: string) {
  return name ? name.toUpperCase() : "anonymous";
}`,
            options: [
              { id: 'a', text: 'Optional properties always hold strings' },
              { id: 'b', text: 'The truthiness check narrowed away undefined' },
              { id: 'c', text: 'toUpperCase accepts undefined' },
              { id: 'd', text: 'TypeScript does not check optional properties' },
            ],
            correctOption: 'b',
            explanation:
              'A truthiness check removes null and undefined (and every other falsy value), so inside the branch name is a string.',
          },
          {
            id: 'typescript-fundamentals-narrowing:3',
            type: 'select',
            question: 'What does the `in` check do here?',
            code: `type Dog = { bark: () => void };
type Fish = { swim: () => void };
function move(pet: Dog | Fish) {
  if ("bark" in pet) pet.bark();
  else pet.swim();
}`,
            options: [
              { id: 'a', text: 'It checks the property at runtime and narrows the union' },
              { id: 'b', text: 'It converts pet to any' },
              { id: 'c', text: 'It runs both methods' },
              { id: 'd', text: 'It has no effect on the type' },
            ],
            correctOption: 'a',
            explanation:
              'The in operator is a guard for object unions: the branch where "bark" exists is narrowed to Dog, and the else branch to Fish.',
          },
          {
            id: 'typescript-fundamentals-narrowing:4',
            type: 'assist',
            question: 'Which signature makes a function a user-defined type guard?',
            options: [
              { id: 'a', text: 'function isString(x: unknown): boolean', mono: true },
              { id: 'b', text: 'function isString(x: unknown): x is string', mono: true },
              { id: 'c', text: 'function isString(x: string): unknown', mono: true },
              { id: 'd', text: 'function isString(x: any): any', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'A predicate return type `x is string` tells the compiler what a true result proves, so callers get narrowing from your check.',
          },
        ],
      },
      {
        id: 'typescript-fundamentals-generics',
        title: 'Generics',
        challenges: [
          {
            id: 'typescript-fundamentals-generics:1',
            type: 'select',
            question: 'What is the type of n?',
            code: `function first<T>(xs: T[]): T | undefined {
  return xs[0];
}
const n = first([1, 2, 3]);`,
            options: [
              { id: 'a', text: 'number | undefined', mono: true },
              { id: 'b', text: 'T', mono: true },
              { id: 'c', text: 'any', mono: true },
              { id: 'd', text: 'number[]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The call infers T = number from the array, so first returns number | undefined - the element type, not the array type.',
          },
          {
            id: 'typescript-fundamentals-generics:2',
            type: 'select',
            question: 'Why the `extends { length: number }` constraint?',
            code: `function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
longest("abc", "de");`,
            options: [
              { id: 'a', text: 'It restricts T to strings' },
              { id: 'b', text: 'It guarantees T has length, while still allowing arrays and strings' },
              { id: 'c', text: 'It makes T optional' },
              { id: 'd', text: 'It has no effect' },
            ],
            correctOption: 'b',
            explanation:
              'A constraint is a minimum shape: T can be any type that has length, and the body may use only what the constraint promises.',
          },
          {
            id: 'typescript-fundamentals-generics:3',
            type: 'assist',
            question: 'What does `pair(1, "x")` return for `function pair<A, B>(a: A, b: B): [A, B]`?',
            options: [
              { id: 'a', text: '[A, B]', mono: true },
              { id: 'b', text: '[number, string]', mono: true },
              { id: 'c', text: '(number | string)[]', mono: true },
              { id: 'd', text: 'any[]', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Each type parameter is inferred independently from its argument, giving the tuple [number, string].',
          },
          {
            id: 'typescript-fundamentals-generics:4',
            type: 'assist',
            question: 'Which generic type describes a box that holds one value of any type?',
            options: [
              { id: 'a', text: 'type Box = { value: any }', mono: true },
              { id: 'b', text: 'type Box<T> = { value: T }', mono: true },
              { id: 'c', text: 'type Box<T> = T[]', mono: true },
              { id: 'd', text: 'type Box = unknown', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Box<T> keeps the value type as a parameter, so Box<number> and Box<string> are distinct and the value comes back with its real type.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-types',
    title: 'TypeScript Types & Access',
    description: 'Primitives versus object types, safe integer limits and compile-time visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'typescript-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'typescript-primitive-types:1',
            type: 'assist',
            question: 'Which of these is a primitive type in TypeScript?',
            options: [
              { id: 'a', text: 'Object', mono: true },
              { id: 'b', text: 'number', mono: true },
              { id: 'c', text: 'Array<string>', mono: true },
              { id: 'd', text: 'Date', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The primitives are string, number, boolean, bigint, symbol, null and undefined. Everything else is an object type.',
          },
          {
            id: 'typescript-primitive-types:2',
            type: 'select',
            question: 'What is every TypeScript number at runtime?',
            options: [
              { id: 'a', text: 'A 64-bit IEEE double' },
              { id: 'b', text: 'Arbitrary precision' },
              { id: 'c', text: 'A 32-bit int' },
              { id: 'd', text: 'A decimal' },
            ],
            correctOption: 'a',
            explanation:
              'TypeScript types are erased; numbers are JavaScript doubles. Number.MAX_SAFE_INTEGER is 2^53 - 1, beyond which integers lose precision - use bigint.',
          },
          {
            id: 'typescript-primitive-types:3',
            type: 'assist',
            question: 'How does unknown differ from any?',
            options: [
              { id: 'a', text: 'Nothing, they are aliases' },
              { id: 'b', text: 'unknown must be narrowed before use; any allows everything' },
              { id: 'c', text: 'unknown is only for errors' },
              { id: 'd', text: 'any is safer' },
            ],
            correctOption: 'b',
            explanation:
              'any opts out of checking, unknown opts into it: you must check the value (typeof, instanceof, a guard) before using its members.',
          },
          {
            id: 'typescript-primitive-types:4',
            type: 'select',
            question: 'Which of these is a non-primitive type?',
            options: [
              { id: 'a', text: 'string', mono: true },
              { id: 'b', text: 'number', mono: true },
              { id: 'c', text: 'object', mono: true },
              { id: 'd', text: 'boolean', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'object covers arrays, functions and class instances - anything that is not a primitive.',
          },
        ],
      },
      {
        id: 'typescript-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'typescript-access-modifiers:1',
            type: 'select',
            question: 'What is the default visibility of a class member?',
            options: [
              { id: 'a', text: 'private' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'public' },
              { id: 'd', text: 'internal' },
            ],
            correctOption: 'c',
            explanation:
              'Members are public unless marked private or protected.',
          },
          {
            id: 'typescript-access-modifiers:2',
            type: 'assist',
            question: 'Are private and protected enforced at runtime?',
            options: [
              { id: 'a', text: 'Yes' },
              { id: 'b', text: 'No, they are erased at compile time' },
              { id: 'c', text: 'Only in strict mode' },
              { id: 'd', text: 'Only for methods' },
            ],
            correctOption: 'b',
            explanation:
              'They are type-level checks; JavaScript still reaches the member. #private fields are the runtime-enforced mechanism.',
          },
          {
            id: 'typescript-access-modifiers:3',
            type: 'select',
            question: 'What does readonly do on a property?',
            options: [
              { id: 'a', text: 'Makes the value deeply immutable' },
              { id: 'b', text: 'Prevents reassignment after initialization' },
              { id: 'c', text: 'Makes it private' },
              { id: 'd', text: 'Freezes the object' },
            ],
            correctOption: 'b',
            explanation:
              'readonly blocks assignment in the type system only - the referenced object can still change unless it is deeply frozen.',
          },
          {
            id: 'typescript-access-modifiers:4',
            type: 'assist',
            question: 'What does protected allow that private does not?',
            options: [
              { id: 'a', text: 'Access from subclasses' },
              { id: 'b', text: 'Access from the same file' },
              { id: 'c', text: 'Access from any module' },
              { id: 'd', text: 'Access from the constructor only' },
            ],
            correctOption: 'a',
            explanation:
              'private is the declaring class only; protected adds derived classes.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-control',
    title: 'TypeScript Control Flow',
    description: 'Narrowing, discriminated unions, functions and error types.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'typescript-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'typescript-control:1',
            type: 'assist',
            question: 'What does a discriminated union let a switch statement do?',
            options: [
              { id: 'a', text: 'Run every branch' },
              { id: 'b', text: 'Convert the union to any' },
              { id: 'c', text: 'Skip exhaustiveness checking' },
              { id: 'd', text: 'Narrow each case to the matching variant' },
            ],
            correctOption: 'd',
            explanation:
              'A shared literal field (the discriminant) lets the compiler narrow the other fields per case.',
          },
          {
            id: 'typescript-control:2',
            type: 'select',
            question: 'Why is `s.side` valid on the last line?',
            code: `type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };
function area(s: Shape) {
  if (s.kind === "circle") return Math.PI * s.r ** 2;
  return s.side ** 2;
}`,
            options: [
              { id: 'a', text: 'Because the circle variant was narrowed out' },
              { id: 'b', text: 'Because Shape always has side' },
              { id: 'c', text: 'Because the rest is any' },
              { id: 'd', text: 'It is not valid' },
            ],
            correctOption: 'a',
            explanation:
              'After the kind check returns, TypeScript narrows s to the square variant, which declares side.',
          },
          {
            id: 'typescript-control:3',
            type: 'select',
            question: 'What does the `never` return type mean here?',
            code: `function fail(message: string): never {
  throw new Error(message);
}`,
            options: [
              { id: 'a', text: 'It returns null', mono: true },
              { id: 'b', text: 'It returns nothing', mono: true },
              { id: 'c', text: 'It never returns normally', mono: true },
              { id: 'd', text: 'It can return any type', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'never means no value is ever returned because the function always throws or loops forever; void means it returns without a value.',
          },
          {
            id: 'typescript-control:4',
            type: 'assist',
            question: 'How do you type a parameter that is a callback returning a Promise?',
            options: [
              { id: 'a', text: 'cb: () => void', mono: true },
              { id: 'b', text: 'cb: () => Promise<void>', mono: true },
              { id: 'c', text: 'cb: Promise<void>', mono: true },
              { id: 'd', text: 'cb?: any', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The callback itself is a function returning a promise; Promise<void> alone would describe an already-started promise.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-collections',
    title: 'TypeScript Collections',
    description: 'Typed arrays, records, literal unions and readonly data.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'typescript-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'typescript-collections:1',
            type: 'select',
            question: 'What does this log?',
            code: `const scores: Record<string, number> = {};
scores["ada"] = 10;
scores["alan"] = 8;
console.log(Object.keys(scores));`,
            options: [
              { id: 'a', text: '["ada", "alan"]', mono: true },
              { id: 'b', text: '[10, 8]', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'undefined', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Record<string, number> types an object with string keys and number values, and Object.keys returns the keys.',
          },
          {
            id: 'typescript-collections:2',
            type: 'assist',
            question: 'Which type best models a fixed set of statuses?',
            options: [
              { id: 'a', text: 'string', mono: true },
              { id: 'b', text: 'number[]', mono: true },
              { id: 'c', text: 'Record<string, string>', mono: true },
              { id: 'd', text: 'A union of string literals' },
            ],
            correctOption: 'd',
            explanation:
              "A literal union such as 'idle' | 'loading' | 'done' rejects typos and enables narrowing.",
          },
          {
            id: 'typescript-collections:3',
            type: 'select',
            question: 'What is the inferred type of ys?',
            code: `const xs = [1, 2, 3];
const ys = xs.map((x) => x.toString());`,
            options: [
              { id: 'a', text: 'number[]', mono: true },
              { id: 'b', text: 'Array<number | string>', mono: true },
              { id: 'c', text: 'string[]', mono: true },
              { id: 'd', text: 'any[]', mono: true },
            ],
            correctOption: 'c',
            explanation:
              "The callback returns string, so map produces string[]; the element type comes from the callback's return type.",
          },
          {
            id: 'typescript-collections:4',
            type: 'assist',
            question: 'What does a `readonly string[]` prevent?',
            options: [
              { id: 'a', text: 'Pushing or assigning to indices' },
              { id: 'b', text: 'Reading elements' },
              { id: 'c', text: 'Iterating' },
              { id: 'd', text: 'Passing the array to functions' },
            ],
            correctOption: 'a',
            explanation:
              'Readonly arrays block mutation methods and index assignment, while reads, iteration and non-mutating methods stay allowed.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-oop',
    title: 'TypeScript OOP',
    description: 'Interfaces, classes, structural typing and abstract types.',
    color: '#ff9600',
    lessons: [
      {
        id: 'typescript-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'typescript-oop:1',
            type: 'assist',
            question: 'When is an interface preferable to a type alias?',
            options: [
              { id: 'a', text: 'When you need a union' },
              { id: 'b', text: 'When you need a tuple' },
              { id: 'c', text: 'When you need declaration merging or an extendable object shape' },
              { id: 'd', text: 'When you need a conditional type' },
            ],
            correctOption: 'c',
            explanation:
              'Interfaces can be merged and extended by name; type aliases cover unions, tuples and conditional types.',
          },
          {
            id: 'typescript-oop:2',
            type: 'select',
            question: 'Does this compile?',
            code: `interface Animal { name: string }
interface Dog extends Animal { bark(): string }
const d: Dog = { name: "Rex", bark: () => "woof" };`,
            options: [
              { id: 'a', text: 'No, Dog must be a class' },
              { id: 'b', text: 'Yes, structural typing accepts the matching literal' },
              { id: 'c', text: 'No, bark must be a string' },
              { id: 'd', text: 'No, name is missing' },
            ],
            correctOption: 'b',
            explanation:
              'TypeScript checks shape, not nominal identity, so the literal satisfies both members.',
          },
          {
            id: 'typescript-oop:3',
            type: 'select',
            question: 'What does this log?',
            code: `class Counter {
  private count = 0;
  increment() { this.count++; }
  get value() { return this.count; }
}
const c = new Counter();
c.increment();
console.log(c.value);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'undefined', mono: true },
              { id: 'c', text: 'Compile error', mono: true },
              { id: 'd', text: '1', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'private is enforced at compile time, and the getter exposes the count, which is 1 after increment.',
          },
          {
            id: 'typescript-oop:4',
            type: 'assist',
            question: 'What does an abstract class offer that an interface does not?',
            options: [
              { id: 'a', text: 'Shared implementation and state that subclasses inherit' },
              { id: 'b', text: 'Nothing, they are the same' },
              { id: 'c', text: 'Only type checking' },
              { id: 'd', text: 'Multiple inheritance of state' },
            ],
            correctOption: 'a',
            explanation:
              'Abstract classes can hold implemented methods and fields; interfaces describe shape and can be implemented many at once.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-functional',
    title: 'TypeScript Functional Programming',
    description: 'Functions as values, generics in callbacks and immutable updates.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'typescript-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'typescript-functional:1',
            type: 'select',
            question: 'What does this log?',
            code: `const add = (a: number) => (b: number): number => a + b;
const inc = add(1);
console.log(inc(2));`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: 'NaN', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'add(1) captures a = 1 and returns a function that adds its argument to it.',
          },
          {
            id: 'typescript-functional:2',
            type: 'assist',
            question: 'What is a higher-order function?',
            options: [
              { id: 'a', text: 'A function with more than two parameters' },
              { id: 'b', text: 'A function that takes or returns another function' },
              { id: 'c', text: 'A function declared at the top level' },
              { id: 'd', text: 'A method on a class' },
            ],
            correctOption: 'b',
            explanation:
              'Functions are values in TypeScript, so map, filter and compose all qualify.',
          },
          {
            id: 'typescript-functional:3',
            type: 'select',
            question: 'What are the type and value of names?',
            code: `type User = { name: string; active: boolean };
const users: User[] = [
  { name: "Ada", active: true },
  { name: "Bob", active: false },
];
const names = users.filter((u) => u.active).map((u) => u.name);`,
            options: [
              { id: 'a', text: 'User[] with both users' },
              { id: 'b', text: 'boolean[]', mono: true },
              { id: 'c', text: 'string[] with ["Ada"]', mono: true },
              { id: 'd', text: 'string "Ada"', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'filter keeps active users and map projects each to name, so the result is string[] with one entry.',
          },
          {
            id: 'typescript-functional:4',
            type: 'assist',
            question: 'What does `Partial<User>` produce?',
            options: [
              { id: 'a', text: 'Keeps only some users' },
              { id: 'b', text: 'Picks one property' },
              { id: 'c', text: 'Makes the object readonly' },
              { id: 'd', text: 'Makes every property optional' },
            ],
            correctOption: 'd',
            explanation:
              'Partial maps each property to an optional form; Pick selects keys and Readonly blocks assignment.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-concurrency',
    title: 'TypeScript Concurrency',
    description: 'Async functions, promises and typed event handlers.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'typescript-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'typescript-concurrency:1',
            type: 'assist',
            question: 'What does `await` do inside an async function?',
            options: [
              { id: 'a', text: 'Blocks the whole thread until the promise settles' },
              { id: 'b', text: 'Converts the promise to a callback' },
              { id: 'c', text: 'Runs the promise twice' },
              { id: 'd', text: 'Suspends the function and resumes it when the promise settles' },
            ],
            correctOption: 'd',
            explanation:
              'The rest of the program keeps running on the event loop while the async function waits.',
          },
          {
            id: 'typescript-concurrency:2',
            type: 'select',
            question: 'What does this log?',
            code: `async function load(): Promise<number> {
  const a = await Promise.resolve(1);
  const b = await Promise.resolve(2);
  return a + b;
}
load().then((v) => console.log(v));`,
            options: [
              { id: 'a', text: '12', mono: true },
              { id: 'b', text: 'undefined', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: 'Promise { 3 }', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Await unwraps each promise to its value, so the function resolves with 1 + 2.',
          },
          {
            id: 'typescript-concurrency:3',
            type: 'assist',
            question: 'What happens when one promise passed to `Promise.all` rejects?',
            options: [
              { id: 'a', text: 'It resolves with the other values' },
              { id: 'b', text: 'The returned promise rejects with that reason' },
              { id: 'c', text: 'It waits for all and returns the errors' },
              { id: 'd', text: 'Nothing, rejections are ignored' },
            ],
            correctOption: 'b',
            explanation:
              'Promise.all fails fast on the first rejection; allSettled waits and reports every outcome.',
          },
          {
            id: 'typescript-concurrency:4',
            type: 'select',
            question: 'What is the role of the Handler type in this tiny pub/sub?',
            code: `type Handler = (payload: string) => void;
const handlers: Handler[] = [];
function on(h: Handler) { handlers.push(h); }
function emit(payload: string) { handlers.forEach((h) => h(payload)); }`,
            options: [
              { id: 'a', text: 'It describes the listener contract shared by on and emit' },
              { id: 'b', text: 'It stores the payload' },
              { id: 'c', text: 'It limits listeners to one' },
              { id: 'd', text: 'It makes the array readonly' },
            ],
            correctOption: 'a',
            explanation:
              'The alias types both registration and dispatch, so every listener receives the same payload shape.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-machine-coding',
    title: 'TypeScript Machine Coding',
    description: 'Design choices for caches, retries, heaps and debounced wrappers.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'typescript-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'typescript-machine-coding:1',
            type: 'assist',
            question: "Which Map operations keep an LRU cache's recency order?",
            options: [
              { id: 'a', text: 'set only' },
              { id: 'b', text: 'get and set without deletion' },
              { id: 'c', text: 'delete then re-set on every access' },
              { id: 'd', text: 'sorting keys on each read' },
            ],
            correctOption: 'c',
            explanation:
              'Map preserves insertion order, so re-inserting a key moves it to newest and the first key is the eviction candidate.',
          },
          {
            id: 'typescript-machine-coding:2',
            type: 'select',
            question: 'What happens after the first failure when attempts is 3?',
            code: `function retry<T>(fn: () => Promise<T>, attempts: number): Promise<T> {
  return fn().catch((err) =>
    attempts <= 1 ? Promise.reject(err) : retry(fn, attempts - 1),
  );
}`,
            options: [
              { id: 'a', text: 'It rejects immediately' },
              { id: 'b', text: 'It resolves with undefined' },
              { id: 'c', text: 'It retries forever' },
              { id: 'd', text: 'It calls fn again with attempts 2' },
            ],
            correctOption: 'd',
            explanation:
              'The catch recurses while attempts remain; only the last attempt rethrows the error.',
          },
          {
            id: 'typescript-machine-coding:3',
            type: 'assist',
            question: 'You need a job queue ordered by priority. Which structure fits best?',
            options: [
              { id: 'a', text: 'A binary heap with a comparator' },
              { id: 'b', text: 'string[]', mono: true },
              { id: 'c', text: 'Promise<void>', mono: true },
              { id: 'd', text: 'A Map from job to boolean' },
            ],
            correctOption: 'a',
            explanation:
              'A heap gives O(log n) inserts and O(1) peek at the highest-priority job.',
          },
          {
            id: 'typescript-machine-coding:4',
            type: 'select',
            question: "Which utility types keep the wrapper's arguments and timer typed?",
            code: `function debounce<F extends (...args: any[]) => void>(fn: F, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: Parameters<F>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,
            options: [
              { id: 'a', text: 'Partial and Required' },
              { id: 'b', text: 'Pick and Omit' },
              { id: 'c', text: 'Parameters and ReturnType' },
              { id: 'd', text: 'Record and Readonly' },
            ],
            correctOption: 'c',
            explanation:
              "Parameters<F> is the tuple of fn's argument types, and ReturnType<typeof setTimeout> types the timer id portably.",
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-strings',
    title: 'TypeScript Strings & text',
    description: 'JavaScript strings at runtime: immutable UTF-16 units with template literals and regex-aware methods.',
    color: '#ffc800',
    lessons: [
      {
        id: 'typescript-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'typescript-strings:1',
            type: 'assist',
            question: 'What describes a TypeScript string at runtime?',
            options: [
              { id: 'a', text: 'A mutable byte array' },
              { id: 'b', text: 'An immutable sequence of UTF-16 code units, so length counts code units, not code points or graphemes' },
              { id: 'c', text: 'A linked list of grapheme clusters' },
              { id: 'd', text: 'A UTF-8 byte buffer, so length counts bytes' },
            ],
            correctOption: 'b',
            explanation: 'JavaScript strings are immutable UTF-16: [...s] iterates code points and Intl.Segmenter splits graphemes, so one emoji can report length 2.',
          },
          {
            id: 'typescript-strings:2',
            type: 'select',
            question: 'What does this log?',
            code: `const phone = "5551234567";
const pretty = phone.slice(0, 3) + "-" + phone.slice(3, 6) + "-" + phone.slice(6);
console.log(pretty);`,
            options: [
              { id: 'a', text: '555-123-4567', mono: true },
              { id: 'b', text: '555-123-456', mono: true },
              { id: 'c', text: '5551234567', mono: true },
              { id: 'd', text: '555-456-123', mono: true },
            ],
            correctOption: 'a',
            explanation: 'slice is end-exclusive and the one-argument form runs to the end, so the parts are "555", "123" and "4567".',
          },
          {
            id: 'typescript-strings:3',
            type: 'assist',
            question: 'Given const pi = 3.14159, which template literal prints 3.14?',
            options: [
              { id: 'a', text: '${pi}', mono: true },
              { id: 'b', text: '${pi.toFixed(2)}', mono: true },
              { id: 'c', text: '${Math.round(pi)}', mono: true },
              { id: 'd', text: '${pi.toPrecision(1)}', mono: true },
            ],
            correctOption: 'b',
            explanation: 'toFixed(2) rounds to two decimals and returns the string "3.14"; Math.round gives 3 and toPrecision(1) gives "3".',
          },
          {
            id: 'typescript-strings:4',
            type: 'select',
            question: 'What does this log?',
            code: `const s = "a-b-c";
console.log(s.replace("-", "+"));`,
            options: [
              { id: 'a', text: 'a+b+c', mono: true },
              { id: 'b', text: 'a+b-c', mono: true },
              { id: 'c', text: 'a-b-c', mono: true },
              { id: 'd', text: 'abc', mono: true },
            ],
            correctOption: 'b',
            explanation: 'A string pattern replaces only the first match; replaceAll("-", "+") or /-/g replaces every hyphen.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-stdlib',
    title: 'TypeScript Standard library',
    description: 'The JavaScript built-ins TypeScript types: collections, Math, Node I/O, Date and sorting.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'typescript-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'typescript-collections-framework:1',
            type: 'assist',
            question: 'You need keys that can be objects, insertion order and a size property. Which type?',
            options: [
              { id: 'a', text: 'Record<string, T>', mono: true },
              { id: 'b', text: 'Map<K, V>', mono: true },
              { id: 'c', text: 'Set<T>', mono: true },
              { id: 'd', text: 'T[]', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Map accepts any key type, preserves insertion order and exposes size; a plain object coerces keys to strings or symbols.',
          },
          {
            id: 'typescript-collections-framework:2',
            type: 'assist',
            question: 'What are the average costs of Map.get and Array.prototype.includes?',
            options: [
              { id: 'a', text: 'O(1) for Map.get and O(n) for includes' },
              { id: 'b', text: 'O(log n) for both' },
              { id: 'c', text: 'O(n) for Map.get and O(1) for includes' },
              { id: 'd', text: 'O(1) for both' },
            ],
            correctOption: 'a',
            explanation: 'Map and Set are hash tables with average constant lookup (worst case O(n) on collisions), while includes scans the array in order.',
          },
          {
            id: 'typescript-collections-framework:3',
            type: 'select',
            question: 'What does this log?',
            code: `const m = new Map([["a", 1], ["b", 2]]);
m.set("a", m.get("a")! + 10);
const total = [...m.values()].reduce((x, y) => x + y, 0);
console.log(total);`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '12', mono: true },
              { id: 'c', text: '13', mono: true },
              { id: 'd', text: 'NaN', mono: true },
            ],
            correctOption: 'c',
            explanation: 'get("a") is 1, so set stores 11; values keep insertion order [11, 2] and reduce sums them to 13.',
          },
          {
            id: 'typescript-collections-framework:4',
            type: 'select',
            question: 'What does this log?',
            code: `const counts: Record<string, number> = {};
counts["2"] = 1;
counts["1"] = 2;
counts["b"] = 3;
console.log(Object.keys(counts).join(","));`,
            options: [
              { id: 'a', text: '2,1,b', mono: true },
              { id: 'b', text: '1,2,b', mono: true },
              { id: 'c', text: 'b,1,2', mono: true },
              { id: 'd', text: '2,1,b,3', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Integer-like keys enumerate first in ascending numeric order, then other string keys in insertion order; a Map would keep "2,1,b".',
          },
        ],
      },
      {
        id: 'typescript-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'typescript-stdlib-tour:1',
            type: 'assist',
            question: 'What does Math.round(-2.5) return in JavaScript?',
            options: [
              { id: 'a', text: '-3', mono: true },
              { id: 'b', text: '-2', mono: true },
              { id: 'c', text: '-2.5', mono: true },
              { id: 'd', text: 'NaN', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Math.round rounds halves toward +Infinity, so -2.5 becomes -2 while 2.5 becomes 3; Math.floor(-2.5) is -3.',
          },
          {
            id: 'typescript-stdlib-tour:2',
            type: 'assist',
            question: 'In Node.js, which call reads a whole text file as a string?',
            options: [
              { id: 'a', text: 'fs.readFileSync("data.txt", "utf8")', mono: true },
              { id: 'b', text: 'fs.writeFileSync("data.txt", "hi")', mono: true },
              { id: 'c', text: 'process.argv', mono: true },
              { id: 'd', text: 'JSON.stringify("data.txt")', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Passing an encoding makes readFileSync return a string (otherwise a Buffer) and it throws on I/O errors; in a browser you would fetch the URL instead.',
          },
          {
            id: 'typescript-stdlib-tour:3',
            type: 'select',
            question: 'What does this log?',
            code: `const d = new Date(Date.UTC(2024, 1, 29));
d.setUTCDate(d.getUTCDate() + 1);
console.log(d.toISOString().slice(0, 10));`,
            options: [
              { id: 'a', text: '2024-02-30', mono: true },
              { id: 'b', text: '2024-03-01', mono: true },
              { id: 'c', text: '2024-03-02', mono: true },
              { id: 'd', text: 'Invalid Date', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Date.UTC month is 0-based, so 1 is February; 2024 is a leap year and Date normalizes Feb 30 into Mar 1.',
          },
          {
            id: 'typescript-stdlib-tour:4',
            type: 'select',
            question: 'What does this log?',
            code: `const nums = [10, 9, 1];
console.log(nums.sort());`,
            options: [
              { id: 'a', text: '[1, 9, 10]', mono: true },
              { id: 'b', text: '[1, 10, 9]', mono: true },
              { id: 'c', text: '[10, 9, 1]', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'b',
            explanation: 'The default sort compares string conversions, so "1" < "10" < "9"; it also mutates the array, so pass (a, b) => a - b for numeric order.',
          },
        ],
      },
    ],
  },
];
