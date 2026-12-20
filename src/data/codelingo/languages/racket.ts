/**
 * CodeLingo: the Racket course.
 *
 * Eleven units follow the shared language roadmap: an overview of the
 * language, then basics, control flow, collections, structs and modules,
 * functional programming, concurrency, machine coding, strings and the
 * standard library. Each lesson holds four multiple-choice challenges. Unit
 * order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const RACKET_UNITS: CodeLingoUnit[] = [
  {
    id: 'racket-overview',
    title: 'Racket Overview',
    description: 'What Racket is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'racket-overview',
        title: 'What Racket is',
        challenges: [
          {
            id: 'racket-overview:1',
            type: 'assist',
            question: 'What is Racket?',
            options: [
              {
                id: 'a',
                text: 'A dialect of Lisp and Scheme used for teaching, scripting, research and web servers',
              },
              { id: 'b', text: 'A JavaScript framework for building web pages' },
              { id: 'c', text: 'A statically typed systems language' },
              { id: 'd', text: 'A relational database' },
            ],
            correctOption: 'a',
            explanation:
              'Racket descends from Scheme, a Lisp dialect, so code and data share one parenthesized shape. It runs from the `racket` command line, in DrRacket and embedded in other programs, and is used well beyond the classroom - web servers, language research and scripting.',
          },
          {
            id: 'racket-overview:2',
            type: 'select',
            question: 'How does Racket check types?',
            options: [
              { id: 'a', text: 'Statically, before the program runs' },
              {
                id: 'b',
                text: 'Dynamically at runtime, with optional Typed Racket modules for static checking',
              },
              { id: 'c', text: 'It has no type system at all' },
              { id: 'd', text: 'Only the editor checks types' },
            ],
            correctOption: 'b',
            explanation:
              'Racket is dynamically typed: a value carries its type and a function accepts anything until an operation fails on it. Typed Racket is an opt-in dialect that adds static types to individual modules.',
          },
          {
            id: 'racket-overview:3',
            type: 'select',
            question: 'How does a Racket program execute?',
            options: [
              { id: 'a', text: 'The source text is interpreted line by line' },
              {
                id: 'b',
                text: 'It is compiled to bytecode for a virtual machine, with a JIT for hot code and a garbage collector',
              },
              { id: 'c', text: 'It is compiled to native code with manual memory management' },
              { id: 'd', text: 'It is translated to JavaScript and run in a browser' },
            ],
            correctOption: 'b',
            explanation:
              'The `racket` executable is a virtual machine: programs compile to bytecode, hot code is JIT-compiled, and the garbage collector reclaims pairs, vectors and closures automatically. Places can run several VMs in parallel.',
          },
          {
            id: 'racket-overview:4',
            type: 'assist',
            question: 'What can a Racket macro do that a function cannot?',
            options: [
              { id: 'a', text: 'Introduce new syntax by rewriting unevaluated code' },
              { id: 'b', text: 'Run faster than any function' },
              { id: 'c', text: 'Access raw memory directly' },
              { id: 'd', text: 'Nothing: a macro is just another name for a function' },
            ],
            correctOption: 'a',
            explanation:
              'A macro receives its arguments as syntax, not values, and expands into new code before evaluation. Forms like `let` and `match` are macros, and the `#lang` mechanism builds whole languages from them.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-basics',
    title: 'Racket Basics',
    description: 'Prefix syntax, truthiness, exact numbers, symbols and structural equality.',
    color: '#58cc02',
    lessons: [
      {
        id: 'racket-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'racket-basics:1',
            type: 'assist',
            question: 'Which values are false in Racket?',
            options: [
              { id: 'a', text: '`#f` and `\'()`' },
              { id: 'b', text: '`#f`, 0 and the empty string' },
              { id: 'c', text: 'Only `#f`' },
              { id: 'd', text: 'Only `null`' },
            ],
            correctOption: 'c',
            explanation:
              'Every value except `#f` is truthy in Racket, including 0, `""` and the empty list `\'()`.',
          },
          {
            id: 'racket-basics:2',
            type: 'select',
            question: 'Which expression returns `#t`?',
            code: `(define a (list 1 2))
(define b (list 1 2))`,
            options: [
              { id: 'a', text: '(equal? a b)', mono: true },
              { id: 'b', text: '(eq? a b)', mono: true },
              { id: 'c', text: '(eqv? a b)', mono: true },
              { id: 'd', text: '(equal? (car a) b)', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`equal?` compares structure recursively; `eq?` and `eqv?` see two different pairs, so they are false.',
          },
          {
            id: 'racket-basics:3',
            type: 'select',
            question: 'What is the result?',
            code: `(/ 1 2)`,
            options: [
              { id: 'a', text: '0.5', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: '1', mono: true },
              { id: 'd', text: '1/2', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Racket\'s numbers are exact by default: dividing integers produces an exact rational rather than truncating.',
          },
          {
            id: 'racket-basics:4',
            type: 'assist',
            question: 'What does `\'foo` evaluate to?',
            options: [
              { id: 'a', text: 'The string `"foo"`' },
              { id: 'b', text: 'The symbol `foo`' },
              { id: 'c', text: 'An error, because `foo` is unbound' },
              { id: 'd', text: 'The value bound to `foo`' },
            ],
            correctOption: 'b',
            explanation:
              'Quote suppresses evaluation, so `\'foo` is the symbol itself; without it Racket would look up a binding named `foo`.',
          },
        ],
      },
      {
        id: 'racket-fundamentals-lists',
        title: 'Pairs & lists',
        challenges: [
          {
            id: 'racket-fundamentals-lists:1',
            type: 'select',
            question: 'What is the result?',
            code: `(cons 1 '(2 3))`,
            options: [
              { id: 'a', text: '\'(1 2 3)', mono: true },
              { id: 'b', text: '\'(1 . 2)', mono: true },
              { id: 'c', text: '\'(2 3 1)', mono: true },
              { id: 'd', text: 'An error, because cons needs two lists', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`cons` builds a pair whose second half is the list `\'(2 3)`, and a pair ending in a list prints as that list: `(1 2 3)`. With `(cons 1 2)` the second half is not a list, so it prints as `(1 . 2)`.',
          },
          {
            id: 'racket-fundamentals-lists:2',
            type: 'assist',
            question: 'Which procedure returns the first element of a pair?',
            options: [
              { id: 'a', text: 'car', mono: true },
              { id: 'b', text: 'cdr', mono: true },
              { id: 'c', text: 'cons', mono: true },
              { id: 'd', text: 'list', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`car` returns the first half of a pair and `cdr` the second half. `cons` builds a pair and `list` builds a whole list, so neither takes one apart.',
          },
          {
            id: 'racket-fundamentals-lists:3',
            type: 'select',
            question: 'What is the result?',
            code: `(cdr '(a b c))`,
            options: [
              { id: 'a', text: '\'a', mono: true },
              { id: 'b', text: '\'(a b)', mono: true },
              { id: 'c', text: '\'(b c)', mono: true },
              { id: 'd', text: '\'()', mono: true },
            ],
            correctOption: 'c',
            explanation:
              '`cdr` drops the first element and returns the rest of the list, `\'(b c)`. Repeating it reaches the empty list, `\'()`.',
          },
          {
            id: 'racket-fundamentals-lists:4',
            type: 'assist',
            question: 'Why is `(cons 1 2)` not a proper list?',
            options: [
              { id: 'a', text: 'Because it contains a number' },
              {
                id: 'b',
                text: 'Because a proper list is a chain of pairs that ends in the empty list `\'()`',
              },
              { id: 'c', text: 'Because cons only accepts lists' },
              { id: 'd', text: 'It is a proper list of two elements' },
            ],
            correctOption: 'b',
            explanation:
              'A proper list ends in `\'()`; `(cons 1 2)` ends in `2`, so it is an improper pair printed `(1 . 2)`. Procedures like `length` and `map` reject it.',
          },
        ],
      },
      {
        id: 'racket-fundamentals-functions',
        title: 'Functions & scope',
        challenges: [
          {
            id: 'racket-fundamentals-functions:1',
            type: 'assist',
            question: 'Which definition is equivalent to `(define (double x) (* x 2))`?',
            options: [
              { id: 'a', text: '(define double (lambda (x) (* x 2)))', mono: true },
              { id: 'b', text: '(define (lambda x) double)', mono: true },
              { id: 'c', text: '(lambda (double x) (* x 2))', mono: true },
              { id: 'd', text: '(define double (* x 2))', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`(define (f x) body)` is shorthand for `(define f (lambda (x) body))`: `lambda` creates the procedure and `define` binds it to the name.',
          },
          {
            id: 'racket-fundamentals-functions:2',
            type: 'select',
            question: 'What is the result?',
            code: `(define x 10)
(define (f x) x)
(f 2)`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '10', mono: true },
              { id: 'c', text: '12', mono: true },
              { id: 'd', text: 'An error, because x is defined twice', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The parameter `x` is a new binding that shadows the outer `x` inside `f`, so the call returns its argument, 2. The outer `x` is still 10 afterwards.',
          },
          {
            id: 'racket-fundamentals-functions:3',
            type: 'assist',
            question: 'In `(define (f . xs) xs)`, what is `xs` when you call `(f 1 2 3)`?',
            options: [
              { id: 'a', text: 'The first argument, `1`' },
              { id: 'b', text: 'The list `\'(1 2 3)` of all the arguments' },
              { id: 'c', text: 'An arity error, because the parameter list is malformed' },
              { id: 'd', text: 'The number `6`' },
            ],
            correctOption: 'b',
            explanation:
              'A dot before the last parameter means "rest": `xs` collects every remaining argument into one list. `(define (f a . xs) ...)` would bind `a` to 1 and `xs` to `\'(2 3)`.',
          },
          {
            id: 'racket-fundamentals-functions:4',
            type: 'select',
            question: 'What happens?',
            code: `((lambda (x) x) 1 2)`,
            options: [
              { id: 'a', text: 'It returns `1`' },
              { id: 'b', text: 'It returns `2`' },
              { id: 'c', text: 'It raises an arity error: the procedure expects exactly one argument' },
              { id: 'd', text: 'It returns `\'(1 2)`' },
            ],
            correctOption: 'c',
            explanation:
              'A lambda declared with one parameter accepts exactly one argument; Racket checks arity at the call and raises an error for extras.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-types',
    title: 'Racket Types & Modules',
    description: 'Exact arithmetic, inexact reals and provide-based visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'racket-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'racket-primitive-types:1',
            type: 'assist',
            question: 'What limits a Racket exact integer?',
            options: [
              { id: 'a', text: '32 bits' },
              { id: 'b', text: '64 bits' },
              { id: 'c', text: 'Memory: arbitrary precision, with fixnums for speed' },
              { id: 'd', text: '128 bits' },
            ],
            correctOption: 'c',
            explanation:
              'Exact integers grow arbitrarily; small ones run as unboxed fixnums and the switch to bignums is transparent.',
          },
          {
            id: 'racket-primitive-types:2',
            type: 'select',
            question: 'What is a flonum?',
            options: [
              { id: 'a', text: 'A 64-bit IEEE double, an inexact real' },
              { id: 'b', text: 'An exact rational' },
              { id: 'c', text: 'A 32-bit float' },
              { id: 'd', text: 'An arbitrary-precision decimal' },
            ],
            correctOption: 'a',
            explanation:
              'Flonums are the usual double: inexact. Exact rationals and integers are separate, unbounded representations.',
          },
          {
            id: 'racket-primitive-types:3',
            type: 'assist',
            question: 'What is (/ 1 3) in Racket?',
            options: [
              { id: 'a', text: '0.333333...' },
              { id: 'b', text: 'The exact rational 1/3' },
              { id: 'c', text: 'An error' },
              { id: 'd', text: '0' },
            ],
            correctOption: 'b',
            explanation:
              'Exact arithmetic is the default: 1/3 stays exact. (/ 1.0 3) is inexact because a flonum is involved.',
          },
          {
            id: 'racket-primitive-types:4',
            type: 'select',
            question: 'Which of these is a composite (non-primitive) value?',
            options: [
              { id: 'a', text: 'boolean', mono: true },
              { id: 'b', text: 'char', mono: true },
              { id: 'c', text: 'vector', mono: true },
              { id: 'd', text: 'symbol', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Vectors, pairs, strings, hash tables and structs are composite values built from other values.',
          },
        ],
      },
      {
        id: 'racket-access-modifiers',
        title: 'Module & class visibility',
        challenges: [
          {
            id: 'racket-access-modifiers:1',
            type: 'select',
            question: 'How does a module export a binding?',
            options: [
              { id: 'a', text: 'export', mono: true },
              { id: 'b', text: 'provide', mono: true },
              { id: 'c', text: 'public', mono: true },
              { id: 'd', text: 'require', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'provide lists exported bindings (optionally with contracts); require is its import counterpart.',
          },
          {
            id: 'racket-access-modifiers:2',
            type: 'assist',
            question: 'What does require do?',
            options: [
              { id: 'a', text: 'Exports bindings' },
              { id: 'b', text: 'Imports another module\u2019s provided bindings' },
              { id: 'c', text: 'Declares a struct' },
              { id: 'd', text: 'Starts a thread' },
            ],
            correctOption: 'b',
            explanation:
              'require brings a module in; only what it provides becomes visible.',
          },
          {
            id: 'racket-access-modifiers:3',
            type: 'assist',
            question: 'In racket/class, what does define/public do?',
            options: [
              { id: 'a', text: 'Defines a private method' },
              { id: 'b', text: 'Defines a public method' },
              { id: 'c', text: 'Defines a field' },
              { id: 'd', text: 'Defines an interface' },
            ],
            correctOption: 'b',
            explanation:
              'Plain define creates a private method; define/public exposes it to callers of the object.',
          },
          {
            id: 'racket-access-modifiers:4',
            type: 'select',
            question: 'Which struct option makes fields mutable?',
            options: [
              { id: 'a', text: '#:transparent', mono: true },
              { id: 'b', text: '#:mutable', mono: true },
              { id: 'c', text: '#:prefab', mono: true },
              { id: 'd', text: '#:sealed', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '#:mutable allows set-field!; #:transparent exposes fields to reflection, #:prefab changes serialization, #:sealed blocks subtyping.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-control',
    title: 'Racket Control Flow',
    description: 'Conditionals, binding forms, comprehensions and exception handling.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'racket-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'racket-control:1',
            type: 'select',
            question: 'What is the result?',
            code: `(define (fact n)
  (if (= n 0)
      1
      (* n (fact (- n 1)))))
(fact 4)`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '24', mono: true },
              { id: 'c', text: '4', mono: true },
              { id: 'd', text: '120', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The base case returns 1 at 0, and the recursive case multiplies: 4 × 3 × 2 × 1 = 24.',
          },
          {
            id: 'racket-control:2',
            type: 'assist',
            question: 'What is the difference between `let` and `let*`?',
            options: [
              { id: 'a', text: '`let*` is recursive and `let` is not' },
              { id: 'b', text: '`let*` mutates its bindings' },
              { id: 'c', text: 'There is no difference' },
              { id: 'd', text: '`let*` binds sequentially, so later bindings can refer to earlier ones' },
            ],
            correctOption: 'd',
            explanation:
              'In `let` the initializers see only the outer scope; `let*` nests each binding so the next can use the previous.',
          },
          {
            id: 'racket-control:3',
            type: 'select',
            question: 'What is the result?',
            code: `(for/list ([x \'(1 2 3 4)] #:when (even? x))
  (* x 10))`,
            options: [
              { id: 'a', text: '\'(10 20 30 40)', mono: true },
              { id: 'b', text: '\'(2 4)', mono: true },
              { id: 'c', text: '\'(20 40)', mono: true },
              { id: 'd', text: '\'(40 20)', mono: true },
            ],
            correctOption: 'c',
            explanation:
              '`#:when` keeps only even elements, and `for/list` collects the body in iteration order.',
          },
          {
            id: 'racket-control:4',
            type: 'assist',
            question: 'Which form handles an exception raised by `(/ 1 0)`?',
            options: [
              { id: 'a', text: '`with-handlers` around the expression' },
              { id: 'b', text: '`if`' },
              { id: 'c', text: '`match`' },
              { id: 'd', text: '`letrec`' },
            ],
            correctOption: 'a',
            explanation:
              '`with-handlers` installs a predicate and a handler for raised values, while the other forms only see normal return values.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-collections',
    title: 'Racket Collections',
    description: 'Lists, hash tables, strings and the library functions that traverse them.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'racket-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'racket-collections:1',
            type: 'select',
            question: 'What is the result?',
            code: `(foldl + 0 (sort \'(3 1 2) <))`,
            options: [
              { id: 'a', text: '\'(1 2 3)', mono: true },
              { id: 'b', text: '5', mono: true },
              { id: 'c', text: '9', mono: true },
              { id: 'd', text: '6', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '`sort` orders the list ascending, and `foldl` sums it with the accumulator: 1 + 2 + 3 = 6.',
          },
          {
            id: 'racket-collections:2',
            type: 'select',
            question: 'What is the result?',
            code: `(define h (hash \'a 1))
(hash-ref h \'b \'missing)`,
            options: [
              { id: 'a', text: 'An error, because `\'b` is not in the hash' },
              { id: 'b', text: '`\'missing`', mono: true },
              { id: 'c', text: '`#f`', mono: true },
              { id: 'd', text: '`1`', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The third argument is the failure result, so a missing key returns it instead of raising an exception.',
          },
          {
            id: 'racket-collections:3',
            type: 'assist',
            question: 'Which creates a mutable hash table?',
            options: [
              { id: 'a', text: '`(make-hash)`', mono: true },
              { id: 'b', text: '`(hash)`', mono: true },
              { id: 'c', text: '`(hash-set h k v)`', mono: true },
              { id: 'd', text: '`\'()`', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`make-hash` returns a mutable table updated with `hash-set!`; `hash` and `hash-set` are immutable and return new tables.',
          },
          {
            id: 'racket-collections:4',
            type: 'assist',
            question: 'What does `(string->list "ab")` return?',
            options: [
              { id: 'a', text: '`\'("a" "b")`', mono: true },
              { id: 'b', text: '`\'(97 98)`', mono: true },
              { id: 'c', text: '`(list #\\a #\\b)`', mono: true },
              { id: 'd', text: '`"ab"`', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'A Racket string is a sequence of characters, and `string->list` exposes them as a list of `#\\a`-style characters.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-structs',
    title: 'Racket Structs & modules',
    description: 'Structs, modules and generics: Racket\'s polymorphism without a class hierarchy.',
    color: '#ff9600',
    lessons: [
      {
        id: 'racket-structs',
        title: 'Structs, modules & generics',
        challenges: [
          {
            id: 'racket-structs:1',
            type: 'select',
            question: 'What is the result?',
            code: `(struct posn (x y))
(define p (posn 3 4))
(posn-y p)`,
            options: [
              { id: 'a', text: '`3`', mono: true },
              { id: 'b', text: '`posn`', mono: true },
              { id: 'c', text: '`4`', mono: true },
              { id: 'd', text: '`\'(3 4)`', mono: true },
            ],
            correctOption: 'c',
            explanation:
              '`struct` generates the constructor and one accessor per field; `posn-y` returns the second field.',
          },
          {
            id: 'racket-structs:2',
            type: 'assist',
            question: 'A module written with `(module m racket ...)` exposes which bindings to a `require`?',
            options: [
              { id: 'a', text: 'Only those listed in `provide`' },
              { id: 'b', text: 'Every definition' },
              { id: 'c', text: 'Only structs' },
              { id: 'd', text: 'Only functions with contracts' },
            ],
            correctOption: 'a',
            explanation:
              '`provide` is the export list; everything else stays private to the module, which is Racket\'s encapsulation boundary.',
          },
          {
            id: 'racket-structs:3',
            type: 'select',
            question: 'What is the result?',
            code: `(struct shape () #:transparent)
(struct circle shape (radius))
(define c (circle 2))
(shape? c)`,
            options: [
              { id: 'a', text: '`2`', mono: true },
              { id: 'b', text: 'An error, because `circle` is not a shape' },
              { id: 'c', text: '`#f`', mono: true },
              { id: 'd', text: '`#t`', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Struct inheritance makes `circle` a subtype of `shape`, so the parent predicate accepts it.',
          },
          {
            id: 'racket-structs:4',
            type: 'assist',
            question: 'How do you define a generic operation that several struct types can implement?',
            options: [
              { id: 'a', text: 'Inherit from an abstract struct with virtual methods' },
              { id: 'b', text: 'Declare it with `define-generics` from `racket/generic` and implement it per struct' },
              { id: 'c', text: 'Use `match` in every caller' },
              { id: 'd', text: 'Mutate a global dispatch table with `set!`' },
            ],
            correctOption: 'b',
            explanation:
              'Generics give ad-hoc polymorphism over struct types, similar to interfaces or protocols, without a class hierarchy.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-functional',
    title: 'Racket Functional',
    description: 'Closures, folds, pattern matching and function composition.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'racket-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'racket-functional:1',
            type: 'select',
            question: 'What is the result?',
            code: `(define (make-adder n)
  (lambda (x) (+ x n)))
((make-adder 3) 4)`,
            options: [
              { id: 'a', text: '7', mono: true },
              { id: 'b', text: '12', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: '4', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The returned lambda closes over `n`, so it adds 3 to its argument.',
          },
          {
            id: 'racket-functional:2',
            type: 'assist',
            question: 'Which function combines a list into a single accumulated value?',
            options: [
              { id: 'a', text: '`map`' },
              { id: 'b', text: '`filter`' },
              { id: 'c', text: '`append`' },
              { id: 'd', text: '`foldl`' },
            ],
            correctOption: 'd',
            explanation:
              '`foldl` is the general reduce: it threads an accumulator through the list; `map` and `filter` return lists.',
          },
          {
            id: 'racket-functional:3',
            type: 'select',
            question: 'What is the result?',
            code: `(match \'(ok 42)
  [(list \'ok n) (* n 2)]
  [(list \'err _) 0])`,
            options: [
              { id: 'a', text: '42', mono: true },
              { id: 'b', text: '84', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: 'An error, because no pattern matches' },
            ],
            correctOption: 'b',
            explanation:
              'The first pattern matches the `ok` tag and binds `n` to 42, so the body returns 84.',
          },
          {
            id: 'racket-functional:4',
            type: 'assist',
            question: 'What does `(compose f g)` return?',
            options: [
              { id: 'a', text: 'A procedure computing `f(g(x))`' },
              { id: 'b', text: 'A procedure computing `g(f(x))`' },
              { id: 'c', text: 'The list `(f g)`' },
              { id: 'd', text: 'A struct holding both functions' },
            ],
            correctOption: 'a',
            explanation:
              'Composition builds a new procedure; the rightmost function runs first, so `g` is applied before `f`.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-concurrency',
    title: 'Racket Concurrency',
    description: 'Threads, channels, semaphores and sync: concurrency inside one place.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'racket-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'racket-concurrency:1',
            type: 'select',
            question: 'What is the result?',
            code: `(define ch (make-channel))
(thread (lambda () (channel-put ch 42)))
(channel-get ch)`,
            options: [
              { id: 'a', text: 'A thread descriptor' },
              { id: 'b', text: '42', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: 'An error, because the channel is empty' },
            ],
            correctOption: 'b',
            explanation:
              '`channel-get` blocks until a value is available, so the put from the thread is received as 42.',
          },
          {
            id: 'racket-concurrency:2',
            type: 'assist',
            question: 'Threads in the same Racket place share…',
            options: [
              { id: 'a', text: 'The same memory space, so shared mutable state needs synchronization' },
              { id: 'b', text: 'Nothing; each thread has its own heap' },
              { id: 'c', text: 'Only immutable values' },
              { id: 'd', text: 'A single stack' },
            ],
            correctOption: 'a',
            explanation:
              'Unlike places, threads are lightweight tasks in one place and share data, so semaphores or channels prevent races.',
          },
          {
            id: 'racket-concurrency:3',
            type: 'select',
            question: 'What does a semaphore with count 1 accomplish?',
            code: `(define sem (make-semaphore 1))
(semaphore-wait sem)
; critical section
(semaphore-post sem)`,
            options: [
              { id: 'a', text: 'It makes the section run in parallel' },
              { id: 'b', text: 'It blocks forever' },
              { id: 'c', text: 'It duplicates the thread' },
              { id: 'd', text: 'Mutual exclusion: only one thread enters the critical section at a time' },
            ],
            correctOption: 'd',
            explanation:
              '`semaphore-wait` decrements the count and blocks at zero; `semaphore-post` releases the next thread.',
          },
          {
            id: 'racket-concurrency:4',
            type: 'assist',
            question: 'What does `sync` do in Racket?',
            options: [
              { id: 'a', text: 'Blocks every thread in the program' },
              { id: 'b', text: 'Starts a new OS process' },
              { id: 'c', text: 'Waits until one of the given events is ready and returns its result' },
              { id: 'd', text: 'Locks a hash table' },
            ],
            correctOption: 'c',
            explanation:
              'Channels and other synchronizable events can be passed to `sync`, which is the basis of message-passing servers; `sync/timeout` adds a deadline.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-machine-coding',
    title: 'Racket Machine Coding',
    description: 'Design decisions for caches, timeouts, retries and log parsing in Racket.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'racket-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'racket-machine-coding:1',
            type: 'assist',
            question: 'What is a sound design for an LRU cache in Racket?',
            options: [
              { id: 'a', text: 'An immutable list scanned on every lookup' },
              { id: 'b', text: 'One thread per key' },
              { id: 'c', text: 'A vector sorted by key' },
              { id: 'd', text: 'A mutable hash from key to node plus a doubly linked list for recency, guarded by a lock' },
            ],
            correctOption: 'd',
            explanation:
              'O(1) lookup needs a hash, recency order needs a linked list, and shared mutation across threads needs a lock or a single owning thread.',
          },
          {
            id: 'racket-machine-coding:2',
            type: 'select',
            question: 'What happens when nothing arrives within 0.3 seconds?',
            code: `(define ch (make-channel))
(define v (sync/timeout 0.3 ch))
(if v (handle v) (give-up))`,
            options: [
              { id: 'a', text: '`v` is 0 and `handle` runs' },
              { id: 'b', text: '`v` is `#f` and `give-up` runs' },
              { id: 'c', text: 'The thread blocks forever' },
              { id: 'd', text: 'An exception is raised' },
            ],
            correctOption: 'b',
            explanation:
              '`sync/timeout` returns `#f` on timeout; note that a `#f` sent through the channel would be indistinguishable from a timeout.',
          },
          {
            id: 'racket-machine-coding:3',
            type: 'assist',
            question: 'What should a retry loop with exponential backoff do?',
            options: [
              { id: 'a', text: 'Sleep `base * 2^n` with jitter, capped, and stop after a maximum number of attempts' },
              { id: 'b', text: 'Retry immediately in a tight loop' },
              { id: 'c', text: 'Reduce the delay after each failure' },
              { id: 'd', text: 'Retry forever without a cap' },
            ],
            correctOption: 'a',
            explanation:
              'The growing, capped delay protects the failing service, and jitter avoids synchronized retry storms.',
          },
          {
            id: 'racket-machine-coding:4',
            type: 'select',
            question: 'What is the result?',
            code: `(define line "2026-05-01 ERROR db timeout")
(match (string-split line)
  [(list date level _ ...) (list date level)])`,
            options: [
              { id: 'a', text: '\'("ERROR" "db")', mono: true },
              { id: 'b', text: '\'("2026-05-01")', mono: true },
              { id: 'c', text: '\'("2026-05-01" "ERROR")', mono: true },
              { id: 'd', text: 'A match error, because the list has four strings' },
            ],
            correctOption: 'c',
            explanation:
              '`string-split` breaks on whitespace, and the pattern takes the first two elements while `_ ...` accepts the rest.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-strings',
    title: 'Racket Strings & text',
    description:
      'Racket strings are immutable Unicode character sequences, with mutable copies available on demand.',
    color: '#ffc800',
    lessons: [
      {
        id: 'racket-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'racket-strings:1',
            type: 'assist',
            question: 'What is a Racket string?',
            options: [
              { id: 'a', text: 'A mutable byte array with a length' },
              {
                id: 'b',
                text: 'An immutable sequence of characters, indexed by character rather than byte',
              },
              { id: 'c', text: 'A linked list of characters' },
              { id: 'd', text: 'A UTF-16 code unit sequence' },
            ],
            correctOption: 'b',
            explanation:
              'String literals are immutable sequences of characters (Unicode code points, not grapheme clusters); `string-copy` and `make-string` return mutable strings that `string-set!` can change.',
          },
          {
            id: 'racket-strings:2',
            type: 'select',
            question: 'What is the result?',
            code: `(require racket/string)
(define s "  Hello, Racket  ")
(string-join (string-split (string-trim s) ", ") "-")`,
            options: [
              { id: 'a', text: '"Hello-Racket"', mono: true },
              { id: 'b', text: '"Hello, Racket"', mono: true },
              { id: 'c', text: '"  Hello-Racket  "', mono: true },
              { id: 'd', text: '\'("Hello" "Racket")', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`string-trim` drops the surrounding spaces, `string-split` cuts at ", " into two strings, and `string-join` glues them with "-".',
          },
          {
            id: 'racket-strings:3',
            type: 'assist',
            question: 'What does `(format "~a vs ~s" "hi" "hi")` return?',
            options: [
              { id: 'a', text: 'hi vs hi', mono: true },
              { id: 'b', text: 'hi vs "hi"', mono: true },
              { id: 'c', text: '"hi" vs "hi"', mono: true },
              { id: 'd', text: 'hi vs #<void>', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`~a` displays an argument without quotes, while `~s` writes it readably, so the second string keeps its quotes.',
          },
          {
            id: 'racket-strings:4',
            type: 'select',
            question: 'What are the two values?',
            code: `(define s "héllo")
(values (string-length s) (string-ref s 1))`,
            options: [
              { id: 'a', text: '5 and #\\é', mono: true },
              { id: 'b', text: '6 and #\\é', mono: true },
              { id: 'c', text: '5 and #\\h', mono: true },
              { id: 'd', text: 'An error, because é is not ASCII', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`string-length` counts characters, so é counts once even though UTF-8 stores it in two bytes; `string-ref` returns the character at that index, not a byte.',
          },
        ],
      },
    ],
  },
  {
    id: 'racket-stdlib',
    title: 'Racket Standard library',
    description:
      'Exact arithmetic, ports, JSON and regexes: the Racket libraries you reach for every day.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'racket-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'racket-collections-framework:1',
            type: 'assist',
            question:
              'Which Racket collection is fixed-length, mutable in place and gives O(1) positional access?',
            options: [
              { id: 'a', text: 'A list' },
              { id: 'b', text: 'A vector' },
              { id: 'c', text: 'A hash table' },
              { id: 'd', text: 'A stream' },
            ],
            correctOption: 'b',
            explanation:
              'Vectors are indexed arrays updated with `vector-set!`; lists are linked and immutable by default, hash tables index by key, and streams are lazy sequences.',
          },
          {
            id: 'racket-collections-framework:2',
            type: 'select',
            question: 'Which cost dominates in this expression?',
            code: `(require racket/list)
(define xs (range 1000))
(list-ref xs 999)`,
            options: [
              { id: 'a', text: 'O(1): indexing is constant time', mono: true },
              { id: 'b', text: 'O(n): the list is walked to the element', mono: true },
              { id: 'c', text: 'O(log n): binary search', mono: true },
              { id: 'd', text: 'O(n log n): it sorts first', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`range` builds a list, and `list-ref` follows the chain one pair at a time, so the last element costs n steps; `vector-ref` on a vector would be O(1).',
          },
          {
            id: 'racket-collections-framework:3',
            type: 'select',
            question: 'What is the result?',
            code: `(define h (make-hash))
(hash-set! h 'a 1)
(hash-update! h 'a add1)
(hash-ref h 'a)`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '\'a', mono: true },
              { id: 'd', text: 'An error, because the key is missing', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`hash-set!` inserts a 1 under \'a, and `hash-update!` applies `add1` to the existing value in place, so the mutable table now holds 2.',
          },
          {
            id: 'racket-collections-framework:4',
            type: 'assist',
            question: 'What can you rely on about the order in which `(hash-keys h)` returns keys?',
            options: [
              { id: 'a', text: 'Insertion order, like a list' },
              { id: 'b', text: 'Sorted order' },
              { id: 'c', text: 'No particular order: sort the keys yourself when order matters' },
              { id: 'd', text: 'Reverse insertion order' },
            ],
            correctOption: 'c',
            explanation:
              'Hash tables order entries by hashing, which is unspecified; `sort` the keys, or use a list or vector when order matters.',
          },
        ],
      },
      {
        id: 'racket-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'racket-stdlib-tour:1',
            type: 'assist',
            question: 'For negative numbers, how do `quotient`, `remainder` and `modulo` differ?',
            options: [
              {
                id: 'a',
                text: '`quotient` truncates toward zero; `remainder` takes the dividend\'s sign and `modulo` the divisor\'s',
              },
              { id: 'b', text: 'All three truncate toward zero' },
              { id: 'c', text: '`modulo` and `remainder` are the same for every sign' },
              { id: 'd', text: '`quotient` rounds up; the other two round down' },
            ],
            correctOption: 'a',
            explanation:
              'For -7 and 3, quotient is -2, remainder is -1 and modulo is 2; modulo shifts the result into the divisor\'s sign, which is why it is preferred for wrapping indexes.',
          },
          {
            id: 'racket-stdlib-tour:2',
            type: 'select',
            question: 'What is the result?',
            code: `(define in (open-input-string "alpha\\nbeta\\n"))
(read-line in)`,
            options: [
              { id: 'a', text: '"alpha"', mono: true },
              { id: 'b', text: '"beta"', mono: true },
              { id: 'c', text: '"alpha\\n"', mono: true },
              { id: 'd', text: 'An eof object', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`open-input-string` wraps the text in a port and `read-line` returns the first line without its newline; a second call returns "beta", then eof.',
          },
          {
            id: 'racket-stdlib-tour:3',
            type: 'select',
            question: 'What is the result?',
            code: `(require json)
(define j (string->jsexpr "{\\"n\\": 3}"))
(hash-ref j 'n)`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '"3"', mono: true },
              { id: 'c', text: '#t', mono: true },
              { id: 'd', text: 'An error, because the key is the string "n"', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`string->jsexpr` turns JSON objects into hash tables with symbol keys, so the number 3 is found under \'n.',
          },
          {
            id: 'racket-stdlib-tour:4',
            type: 'assist',
            question: 'What does `(regexp-match? #rx"^[0-9]+$" "123")` return?',
            options: [
              { id: 'a', text: '#t', mono: true },
              { id: 'b', text: '"123"', mono: true },
              { id: 'c', text: '(list "123")', mono: true },
              { id: 'd', text: '#f', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`#rx` builds a regexp value, `regexp-match?` answers a boolean, and the anchored pattern accepts only digits; `regexp-match` would return the matched string instead.',
          },
        ],
      },
    ],
  },
];
