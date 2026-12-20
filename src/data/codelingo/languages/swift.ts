/**
 * CodeLingo's Swift course: eleven units from the language overview to machine coding.
 *
 * Content is static and client-side, like the DSA roadmap: each lesson is a
 * short run of multiple-choice challenges, and progress is stored separately
 * (`../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const SWIFT_UNITS: CodeLingoUnit[] = [
  {
    id: 'swift-overview',
    title: 'Swift Overview',
    description: 'What the language is, where it runs and how it manages memory.',
    color: '#58cc02',
    lessons: [
      {
        id: 'swift-overview',
        title: 'What Swift is',
        challenges: [
          {
            id: 'swift-overview:1',
            type: 'assist',
            question: 'Where does Swift run?',
            options: [
              { id: 'a', text: 'Only inside Xcode' },
              { id: 'b', text: 'Only on Apple operating systems' },
              { id: 'c', text: 'On Apple platforms, Linux servers and embedded or WebAssembly targets' },
              { id: 'd', text: 'Only on the JVM' },
            ],
            correctOption: 'c',
            explanation:
              "Swift is Apple's language for iOS, macOS, watchOS and tvOS, but it is open source: the same compiler and standard library run on Linux, and embedded and WebAssembly targets exist. Xcode is one IDE, not a requirement.",
          },
          {
            id: 'swift-overview:2',
            type: 'select',
            question: "Which statement describes Swift's type system?",
            options: [
              { id: 'a', text: 'Dynamically typed: types are checked at runtime' },
              { id: 'b', text: 'Statically typed: the compiler checks types, and inference fills in omitted annotations' },
              { id: 'c', text: 'Untyped: every value is a string' },
              { id: 'd', text: 'Weakly typed: Int converts to Double automatically' },
            ],
            correctOption: 'b',
            explanation:
              'The compiler knows the type of every expression before the program runs. `let n = 1` infers `Int`, and there are no implicit numeric conversions: `Int` to `Double` needs `Double(n)`. Optionals such as `Int?` are part of the same checked type system.',
          },
          {
            id: 'swift-overview:3',
            type: 'select',
            question: 'How does Swift reclaim class instances?',
            options: [
              { id: 'a', text: 'A tracing garbage collector runs during execution' },
              { id: 'b', text: 'Automatic Reference Counting: the compiler inserts retain/release, and the last strong reference deallocates' },
              { id: 'c', text: 'You call malloc and free manually' },
              { id: 'd', text: 'A borrow checker rejects the program instead' },
            ],
            correctOption: 'b',
            explanation:
              'ARC is deterministic: deinit runs as soon as the last strong reference goes away, with no collector pause. A reference cycle never reaches zero, so one side is marked weak or unowned.',
          },
          {
            id: 'swift-overview:4',
            type: 'assist',
            question: "What is a distinctive feature of Swift's design?",
            options: [
              { id: 'a', text: 'Classes are the only way to model data' },
              { id: 'b', text: 'Protocols with extensions let structs, enums and classes share behavior without inheritance' },
              { id: 'c', text: 'It requires a virtual machine' },
              { id: 'd', text: 'It has no optionals' },
            ],
            correctOption: 'b',
            explanation:
              'Protocols declare requirements, and extensions can supply default implementations, so values of any kind can conform. Combined with structs and enums as value types, this is protocol-oriented programming: composition instead of a deep class tree.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-basics',
    title: 'Swift basics',
    description: 'Value vs reference types, optionals and the type system.',
    color: '#58cc02',
    lessons: [
      {
        id: 'swift-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'swift-basics:1',
            type: 'assist',
            question: 'What is the key difference between a Swift struct and a Swift class?',
            options: [
              { id: 'a', text: 'Only classes can conform to protocols' },
              { id: 'b', text: 'Structs cannot have methods' },
              { id: 'c', text: 'Structs are value types (copied), classes are reference types (shared)' },
              { id: 'd', text: 'Structs are always heap-allocated' },
            ],
            correctOption: 'c',
            explanation:
              'Assigning a struct copies it, while two class references point at one instance; both can have methods and conform to protocols.',
          },
          {
            id: 'swift-basics:2',
            type: 'select',
            question: 'What does this print?',
            code: `var a = [1, 2, 3]
var b = a
b.append(4)
print(a.count)`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Array is a struct with value semantics, so b is a copy (on write) and appending to it leaves a untouched.',
          },
          {
            id: 'swift-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `let name: String? = nil
let shown = name ?? "guest"
print(shown)`,
            options: [
              { id: 'a', text: 'nil', mono: true },
              { id: 'b', text: 'Optional("guest")', mono: true },
              { id: 'c', text: 'A runtime crash' },
              { id: 'd', text: 'guest', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '?? unwraps the optional or supplies the right-hand default when it is nil.',
          },
          {
            id: 'swift-basics:4',
            type: 'assist',
            question: 'What does `if let name = name { ... }` do?',
            options: [
              { id: 'a', text: 'Compares name with itself' },
              { id: 'b', text: 'Binds the unwrapped value for the body when the optional is non-nil' },
              { id: 'c', text: 'Forces a crash when name is nil' },
              { id: 'd', text: 'Declares a new optional' },
            ],
            correctOption: 'b',
            explanation:
              'Optional binding unwraps safely: the body runs only when there is a value, and the bound name is non-optional inside it.',
          },
        ],
      },
      {
        id: 'swift-fundamentals-equality',
        title: 'Values & equality',
        challenges: [
          {
            id: 'swift-fundamentals-equality:1',
            type: 'select',
            question: 'What does this print?',
            code: `class Box { var n = 1 }
let a = Box()
let b = a
let c = Box()
print(a === b, a === c)`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '=== tests identity: a and b point at one instance, while c is a different object even though its contents look the same. Classes get content equality only by conforming to Equatable.',
          },
          {
            id: 'swift-fundamentals-equality:2',
            type: 'select',
            question: 'What does this print?',
            code: `struct Point: Equatable { var x: Int; var y: Int }
print(Point(x: 1, y: 2) == Point(x: 1, y: 2))`,
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'A compile error: == is not implemented' },
              { id: 'd', text: 'A runtime crash' },
            ],
            correctOption: 'a',
            explanation:
              'Declaring Equatable lets the compiler synthesize == from the stored properties, so two points with equal fields are equal. == compares values; the two literals are different instances with the same contents.',
          },
          {
            id: 'swift-fundamentals-equality:3',
            type: 'select',
            question: 'What does this print?',
            code: `let a = "é"
let b = "e\\u{301}"
print(a == b, a.utf8.count == b.utf8.count)`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Swift compares strings by canonical equivalence, so a composed accent and a base letter plus combining accent are equal. Their UTF-8 encodings still differ in length, which is why string count and byte count can disagree.',
          },
          {
            id: 'swift-fundamentals-equality:4',
            type: 'assist',
            question: 'What does this print?',
            code: `struct User: Hashable { let id: Int }
let seen: Set<User> = [User(id: 1), User(id: 1)]
print(seen.count)`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'A compile error: User is not Hashable' },
            ],
            correctOption: 'b',
            explanation:
              'Hashable refines Equatable, and the compiler synthesizes both from the stored properties. Equal values must hash equally, so the Set keeps one of the duplicates.',
          },
        ],
      },
      {
        id: 'swift-fundamentals-errors',
        title: 'Error handling',
        challenges: [
          {
            id: 'swift-fundamentals-errors:1',
            type: 'assist',
            question: 'How does Swift mark and call a function that can fail?',
            options: [
              { id: 'a', text: 'It returns nil on failure' },
              { id: 'b', text: 'It is declared throws, and callers use try inside do/catch' },
              { id: 'c', text: 'It calls fatalError on failure' },
              { id: 'd', text: 'It must be async' },
            ],
            correctOption: 'b',
            explanation:
              'throws puts failure in the function type, so the compiler makes every caller acknowledge it with try, try? or try!. do/catch handles the error; async is about concurrency, not errors.',
          },
          {
            id: 'swift-fundamentals-errors:2',
            type: 'select',
            question: 'What does this print?',
            code: `enum LoadError: Error { case missing }
func load() throws -> Int { throw LoadError.missing }
let value = try? load()
print(value as Any)`,
            options: [
              { id: 'a', text: 'nil', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'A crash' },
              { id: 'd', text: 'LoadError.missing', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'try? turns a thrown error into nil and returns an optional (Int? here). try! would trap instead, and a plain try would need a surrounding do/catch.',
          },
          {
            id: 'swift-fundamentals-errors:3',
            type: 'select',
            question: 'What does this print?',
            code: `func save() throws {
    defer { print("cleanup") }
    throw LoadError.missing
}
try? save()`,
            options: [
              { id: 'a', text: 'nothing' },
              { id: 'b', text: 'cleanup', mono: true },
              { id: 'c', text: 'A crash' },
              { id: 'd', text: 'A compile error: defer cannot run before a throw' },
            ],
            correctOption: 'b',
            explanation:
              'defer runs when the scope exits - after a throw, an early return or normal completion - and blocks run in reverse order. try? swallows the error afterwards.',
          },
          {
            id: 'swift-fundamentals-errors:4',
            type: 'assist',
            question: 'Which catch clause handles every error that earlier clauses did not match?',
            options: [
              { id: 'a', text: 'catch LoadError.missing { }', mono: true },
              { id: 'b', text: 'catch { }', mono: true },
              { id: 'c', text: 'finally { }', mono: true },
              { id: 'd', text: 'else { }', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'A bare catch matches anything and binds the error implicitly as error. Clauses are checked in order, so specific patterns must come before it.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-types',
    title: 'Swift Types & Access',
    description: 'Fixed-width integers, trapping overflow and the five access levels.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'swift-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'swift-primitive-types:1',
            type: 'assist',
            question: 'What is Int on a 64-bit platform?',
            options: [
              { id: 'a', text: 'Always 32-bit' },
              { id: 'b', text: 'Always 64-bit' },
              { id: 'c', text: 'The platform word size: 64-bit here' },
              { id: 'd', text: 'Arbitrary precision' },
            ],
            correctOption: 'c',
            explanation:
              'Int is 64-bit on 64-bit platforms and 32-bit on 32-bit ones; Int8/16/32/64 and the UInt versions are explicit.',
          },
          {
            id: 'swift-primitive-types:2',
            type: 'select',
            question: 'What is the range of UInt8?',
            options: [
              { id: 'a', text: '-128 to 127' },
              { id: 'b', text: '0 to 255' },
              { id: 'c', text: '0 to 65535' },
              { id: 'd', text: '0 to 2^63 - 1' },
            ],
            correctOption: 'b',
            explanation:
              'UInt8 is unsigned 8-bit: 0...255, also written UInt8.min...UInt8.max. Int8 covers -128...127.',
          },
          {
            id: 'swift-primitive-types:3',
            type: 'select',
            question: 'What happens here?',
            code: `var x: Int8 = 127
x += 1`,
            options: [
              { id: 'a', text: 'It traps at runtime' },
              { id: 'b', text: 'It wraps to -128' },
              { id: 'c', text: 'It becomes 128' },
              { id: 'd', text: 'It saturates' },
            ],
            correctOption: 'a',
            explanation:
              'Standard arithmetic traps on overflow; the wrapping operators (&+, &-, &*) opt into two-complement wrap.',
          },
          {
            id: 'swift-primitive-types:4',
            type: 'assist',
            question: 'Which of these is a reference type?',
            options: [
              { id: 'a', text: 'Int', mono: true },
              { id: 'b', text: 'String', mono: true },
              { id: 'c', text: 'Array<Int>', mono: true },
              { id: 'd', text: 'A class instance' },
            ],
            correctOption: 'd',
            explanation:
              'Int, String and Array are structs (value types; Array copies on write). Classes and closures are references.',
          },
        ],
      },
      {
        id: 'swift-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'swift-access-modifiers:1',
            type: 'select',
            question: 'What is the default access level in Swift?',
            options: [
              { id: 'a', text: 'open' },
              { id: 'b', text: 'public' },
              { id: 'c', text: 'internal' },
              { id: 'd', text: 'fileprivate' },
            ],
            correctOption: 'c',
            explanation:
              'internal is the default: visible anywhere in the module, hidden from importers.',
          },
          {
            id: 'swift-access-modifiers:2',
            type: 'assist',
            question: 'What does fileprivate allow?',
            options: [
              { id: 'a', text: 'Access anywhere in the module' },
              { id: 'b', text: 'Access anywhere in the same file' },
              { id: 'c', text: 'Access in subclasses only' },
              { id: 'd', text: 'Access in the same type only' },
            ],
            correctOption: 'b',
            explanation:
              'fileprivate spans the whole file; private is the enclosing declaration and its extensions in the same file.',
          },
          {
            id: 'swift-access-modifiers:3',
            type: 'select',
            question: 'What does open add over public?',
            options: [
              { id: 'a', text: 'Nothing' },
              { id: 'b', text: 'Subclassing and overriding outside the module' },
              { id: 'c', text: 'Access from other files' },
              { id: 'd', text: 'Protocol conformance' },
            ],
            correctOption: 'b',
            explanation:
              'public is visible but not subclassable outside the module; open lifts that restriction for classes and members.',
          },
          {
            id: 'swift-access-modifiers:4',
            type: 'assist',
            question: 'Which access level is the most restrictive?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'internal' },
              { id: 'c', text: 'fileprivate' },
              { id: 'd', text: 'private' },
            ],
            correctOption: 'd',
            explanation:
              'The order is open > public > internal > fileprivate > private.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-control',
    title: 'Swift control flow',
    description: 'Conditionals, pattern matching, functions and error handling.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'swift-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'swift-control:1',
            type: 'select',
            question: 'What does this print?',
            code: `func greet(_ name: String, punctuation: String = "!") -> String {
    "Hello, \\(name)\\(punctuation)"
}
print(greet("Ana"))`,
            options: [
              { id: 'a', text: 'Hello, Ana punctuation' },
              { id: 'b', text: 'Hello, Ana!' },
              { id: 'c', text: 'A compile error: punctuation is required' },
              { id: 'd', text: 'Hello, !' },
            ],
            correctOption: 'b',
            explanation:
              'The underscore omits the first argument label, and punctuation falls back to its default value.',
          },
          {
            id: 'swift-control:2',
            type: 'assist',
            question: 'What does `guard let value = maybe else { return }` do?',
            options: [
              { id: 'a', text: 'Unwraps in a loop' },
              { id: 'b', text: 'Throws an error automatically' },
              { id: 'c', text: 'Declares an optional' },
              { id: 'd', text: 'Exits the scope early when maybe is nil, otherwise binds value' },
            ],
            correctOption: 'd',
            explanation:
              'guard keeps the happy path unindented: the else block must exit the scope, and value is non-optional afterward.',
          },
          {
            id: 'swift-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `enum Shape { case circle(radius: Double), square(side: Double) }
let s = Shape.circle(radius: 2)
switch s {
case .circle(let r): print("circle \\(r)")
case .square: print("square")
}`,
            options: [
              { id: 'a', text: 'square' },
              { id: 'b', text: 'circle 0.0' },
              { id: 'c', text: 'circle 2.0' },
              { id: 'd', text: 'A compile error: the switch is not exhaustive' },
            ],
            correctOption: 'c',
            explanation:
              'Pattern matching extracts the associated value, so r is 2.0 and the circle case prints it.',
          },
          {
            id: 'swift-control:4',
            type: 'assist',
            question: 'How does Swift handle a function that can fail?',
            options: [
              { id: 'a', text: 'It is marked `throws`, and callers use `try` inside do/catch' },
              { id: 'b', text: 'It returns nil on failure' },
              { id: 'c', text: 'It calls fatalError' },
              { id: 'd', text: 'It must be async' },
            ],
            correctOption: 'a',
            explanation:
              'throws propagates typed errors up to do/catch; try? and try! are shortcuts that convert the error.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-collections',
    title: 'Swift collections',
    description: 'Arrays, dictionaries and sets with value semantics.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'swift-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'swift-collections:1',
            type: 'select',
            question: 'What does this print?',
            code: `let scores = ["ana": 3, "bo": 5]
let total = scores.values.reduce(0, +)
print(total)`,
            options: [
              { id: 'a', text: '["ana": 3, "bo": 5]', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '8', mono: true },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'c',
            explanation:
              "values is a collection of the dictionary's values, and reduce folds 3 and 5 into 8 with +.",
          },
          {
            id: 'swift-collections:2',
            type: 'assist',
            question: 'Which Swift collection stores unique elements with no defined order?',
            options: [
              { id: 'a', text: 'Set' },
              { id: 'b', text: 'Array' },
              { id: 'c', text: 'Dictionary' },
              { id: 'd', text: 'Tuple' },
            ],
            correctOption: 'a',
            explanation:
              'Set is unordered and deduplicates by Hashable equality; Array keeps order and duplicates.',
          },
          {
            id: 'swift-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `let nums = [1, 2, 3, 4]
let evens = nums.filter { $0 % 2 == 0 }
let doubled = evens.map { $0 * 2 }
print(doubled)`,
            options: [
              { id: 'a', text: '[2, 4]', mono: true },
              { id: 'b', text: '[4, 8]', mono: true },
              { id: 'c', text: '[1, 3]', mono: true },
              { id: 'd', text: '[2, 4, 6, 8]', mono: true },
            ],
            correctOption: 'b',
            explanation: 'filter keeps 2 and 4, then map doubles them.',
          },
          {
            id: 'swift-collections:4',
            type: 'assist',
            question: 'Why can appending to a Swift String be cheap even though String is a value type?',
            options: [
              { id: 'a', text: 'Strings are arrays of bytes with no copying ever' },
              { id: 'b', text: 'Strings are reference types' },
              { id: 'c', text: 'append mutates the literal in place' },
              { id: 'd', text: 'String uses copy-on-write, so the buffer is copied only when it is shared' },
            ],
            correctOption: 'd',
            explanation:
              'Swift collections share storage until mutation: if the buffer is also referenced elsewhere, it is copied first.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-oop',
    title: 'Swift OOP',
    description: 'Classes, structs, protocols and protocol-oriented design.',
    color: '#ff9600',
    lessons: [
      {
        id: 'swift-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'swift-oop:1',
            type: 'assist',
            question: 'What does a Swift protocol enable?',
            options: [
              { id: 'a', text: 'Multiple inheritance of stored properties' },
              { id: 'b', text: 'A contract of requirements that structs, classes and enums can conform to' },
              { id: 'c', text: 'Only class-only polymorphism' },
              { id: 'd', text: 'Automatic memory management' },
            ],
            correctOption: 'b',
            explanation:
              'Protocols define methods, properties and associated types; extensions can add default implementations, which is protocol-oriented programming.',
          },
          {
            id: 'swift-oop:2',
            type: 'select',
            question: 'What does this print?',
            code: `protocol Animal { var sound: String { get } }
extension Animal { var description: String { "Says \\(sound)" } }
struct Dog: Animal { let sound = "Woof" }
print(Dog().description)`,
            options: [
              { id: 'a', text: 'Says ' },
              { id: 'b', text: 'A compile error: description is not implemented' },
              { id: 'c', text: 'Dog' },
              { id: 'd', text: 'Says Woof' },
            ],
            correctOption: 'd',
            explanation:
              "The protocol extension supplies description for every conforming type, using the conforming type's sound.",
          },
          {
            id: 'swift-oop:3',
            type: 'select',
            question: 'What does this print?',
            code: `class Base { func name() -> String { "base" } }
class Child: Base { override func name() -> String { "child" } }
let items: [Base] = [Base(), Child()]
print(items.map { $0.name() })`,
            options: [
              { id: 'a', text: '["base", "child"]', mono: true },
              { id: 'b', text: '["base", "base"]', mono: true },
              { id: 'c', text: '["child", "child"]', mono: true },
              { id: 'd', text: 'A compile error: override is not allowed' },
            ],
            correctOption: 'a',
            explanation:
              "Methods on classes are dynamically dispatched, so each element's actual type decides which implementation runs.",
          },
          {
            id: 'swift-oop:4',
            type: 'assist',
            question: 'When is composition (a struct holding another type) preferable to class inheritance?',
            options: [
              { id: 'a', text: 'When you need dynamic dispatch' },
              { id: 'b', text: 'When you need reference semantics' },
              { id: 'c', text: 'When behavior can be assembled from smaller parts instead of a deep hierarchy' },
              { id: 'd', text: 'When you need a deinit' },
            ],
            correctOption: 'c',
            explanation:
              'Composition avoids fragile base classes and diamond problems; protocols plus small types model most variation.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-functional',
    title: 'Swift functional programming',
    description: 'Closures, higher-order functions and immutable transforms.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'swift-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'swift-functional:1',
            type: 'assist',
            question: 'What is a pure function in Swift?',
            options: [
              { id: 'a', text: 'A function marked @escaping' },
              { id: 'b', text: 'A function with no parameters' },
              { id: 'c', text: 'A function that runs on the main actor' },
              { id: 'd', text: 'A function whose output depends only on its inputs and which has no side effects' },
            ],
            correctOption: 'd',
            explanation:
              'Purity means no hidden state or mutation: the same arguments always produce the same result.',
          },
          {
            id: 'swift-functional:2',
            type: 'select',
            question: 'What does this print?',
            code: `func makeCounter() -> () -> Int {
    var count = 0
    return { count += 1; return count }
}
let next = makeCounter()
print(next(), next())`,
            options: [
              { id: 'a', text: '1 1', mono: true },
              { id: 'b', text: '1 2', mono: true },
              { id: 'c', text: '0 1', mono: true },
              { id: 'd', text: '2 2', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The closure captures count by reference, so both calls share and increment the same variable.',
          },
          {
            id: 'swift-functional:3',
            type: 'select',
            question: 'What does this print?',
            code: `let words = ["swift", "go", "rust"]
let result = words.sorted { $0.count > $1.count }
print(result.first!)`,
            options: [
              { id: 'a', text: 'swift', mono: true },
              { id: 'b', text: 'go', mono: true },
              { id: 'c', text: 'rust', mono: true },
              { id: 'd', text: 'A crash' },
            ],
            correctOption: 'a',
            explanation:
              'The closure sorts by descending length, so the longest word, swift, comes first.',
          },
          {
            id: 'swift-functional:4',
            type: 'assist',
            question: 'Which sequence method converts [Int?] into [Int], dropping the nils?',
            options: [
              { id: 'a', text: 'map', mono: true },
              { id: 'b', text: 'filter', mono: true },
              { id: 'c', text: 'compactMap', mono: true },
              { id: 'd', text: 'reduce', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'compactMap applies the transform and keeps only non-nil results; map would keep the optionals.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-concurrency',
    title: 'Swift concurrency',
    description: 'GCD, async/await, actors and Combine-style pub/sub.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'swift-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'swift-concurrency:1',
            type: 'assist',
            question: 'What protection does a Swift actor provide?',
            options: [
              { id: 'a', text: 'It serializes access to its mutable state, so only one task touches it at a time' },
              { id: 'b', text: 'It runs its code in a separate OS process' },
              { id: 'c', text: 'It makes all its properties immutable' },
              { id: 'd', text: 'It removes the need for async/await' },
            ],
            correctOption: 'a',
            explanation:
              "Actor isolation prevents data races on the actor's state; crossing into it from outside requires await.",
          },
          {
            id: 'swift-concurrency:2',
            type: 'select',
            question: 'Why is await needed before updateLabel()?',
            code: `@MainActor
func updateLabel() { /* UI work */ }

Task {
    await updateLabel()
}`,
            options: [
              { id: 'a', text: 'Because the function returns a value' },
              { id: 'b', text: 'Because Task is synchronous' },
              { id: 'c', text: 'Because calling a MainActor function may suspend to hop to the main actor' },
              { id: 'd', text: 'Because the function throws' },
            ],
            correctOption: 'c',
            explanation:
              'The call crosses actor isolation: await marks the possible suspension while the task is scheduled on the main actor.',
          },
          {
            id: 'swift-concurrency:3',
            type: 'select',
            question: 'In a counter guarded by an NSLock, what does this method\u2019s lock protect?',
            code: `func increment() {
    lock.lock()
    defer { lock.unlock() }
    value += 1
}`,
            options: [
              { id: 'a', text: 'The Counter instance from being deallocated' },
              { id: 'b', text: 'value from being read too fast' },
              { id: 'c', text: 'The lock itself from recursion' },
              { id: 'd', text: 'The read-modify-write on value, making increment atomic' },
            ],
            correctOption: 'd',
            explanation:
              'value += 1 is not atomic; holding the lock across the whole operation prevents lost updates from concurrent threads.',
          },
          {
            id: 'swift-concurrency:4',
            type: 'assist',
            question: "Combine's PassthroughSubject is most like which idea?",
            options: [
              { id: 'a', text: 'A cache of the last value only' },
              { id: 'b', text: 'A broadcast channel: every subscriber receives each value published after it subscribed' },
              { id: 'c', text: 'A one-shot future' },
              { id: 'd', text: 'A blocking queue' },
            ],
            correctOption: 'b',
            explanation:
              'PassthroughSubject forwards events to current subscribers without replaying; CurrentValueSubject replays the latest value.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-machine-coding',
    title: 'Swift machine coding',
    description: 'Practical building blocks for caches, debounces, limiters and brokers.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'swift-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'swift-machine-coding:1',
            type: 'assist',
            question: 'For an LRU cache in Swift, which combination gives O(1) get and put?',
            options: [
              { id: 'a', text: 'An array of keys with linear search' },
              { id: 'b', text: 'A Set plus sorting' },
              { id: 'c', text: 'A dictionary keyed by key plus a doubly linked list of nodes' },
              { id: 'd', text: 'A single NSCache and nothing else' },
            ],
            correctOption: 'c',
            explanation:
              'The dictionary finds a node in O(1) and the linked list reorders and evicts in O(1); NSCache alone has no deterministic LRU control.',
          },
          {
            id: 'swift-machine-coding:2',
            type: 'select',
            question: 'What happens on repeated calls within the delay?',
            code: `func debounce(_ delay: TimeInterval, _ action: @escaping () -> Void) -> () -> Void {
    var pending: DispatchWorkItem?
    return {
        pending?.cancel()
        let item = DispatchWorkItem(block: action); pending = item
        DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: item)
    }
}`,
            options: [
              { id: 'a', text: 'Earlier work items are cancelled, so action runs once after the quiet period' },
              { id: 'b', text: 'action runs once per call' },
              { id: 'c', text: 'action runs immediately' },
              { id: 'd', text: 'The queue deadlocks' },
            ],
            correctOption: 'a',
            explanation:
              'Each call cancels the pending item and schedules a fresh one, so only the last survives the delay.',
          },
          {
            id: 'swift-machine-coding:3',
            type: 'select',
            question: 'What does the min prevent?',
            code: `func refill(now: Date) {
    let elapsed = now.timeIntervalSince(last)
    tokens = min(capacity, tokens + elapsed * refillPerSecond)
    last = now
}`,
            options: [
              { id: 'a', text: 'Tokens from going negative' },
              { id: 'b', text: 'The bucket from holding more tokens than capacity' },
              { id: 'c', text: 'Elapsed time from being zero' },
              { id: 'd', text: 'A division by zero' },
            ],
            correctOption: 'b',
            explanation:
              'Refill adds tokens for elapsed time but caps them at capacity, so idle time cannot bank extra burst allowance.',
          },
          {
            id: 'swift-machine-coding:4',
            type: 'assist',
            question: 'In a Combine-based pub/sub broker, which subject replays the latest value to new subscribers?',
            options: [
              { id: 'a', text: 'PassthroughSubject' },
              { id: 'b', text: 'AnyCancellable' },
              { id: 'c', text: 'Future' },
              { id: 'd', text: 'CurrentValueSubject' },
            ],
            correctOption: 'd',
            explanation:
              'CurrentValueSubject stores and emits the current value on subscription; PassthroughSubject emits only future events.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-strings',
    title: 'Swift Strings & text',
    description: 'Value-type text made of grapheme clusters, indexed by String.Index and built with interpolation.',
    color: '#ffc800',
    lessons: [
      {
        id: 'swift-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'swift-strings:1',
            type: 'assist',
            question: 'What does Swift do with "é" (one scalar) and "e\\u{301}" (e plus a combining accent)?',
            options: [
              { id: 'a', text: 'They are different strings because their UTF-8 bytes differ' },
              { id: 'b', text: 'They compare equal and each has count 1, because String compares canonically and Character is a grapheme cluster' },
              { id: 'c', text: 'They compare equal, but count is 2 for the second' },
              { id: 'd', text: 'The second one fails to compile' },
            ],
            correctOption: 'b',
            explanation: 'Swift compares strings with canonical equivalence, and one Character can span several scalars, so both are equal with count 1 even though their utf8 views differ.',
          },
          {
            id: 'swift-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `let s = "hello world"
let space = s.firstIndex(of: " ")!
print(s[..<space])`,
            options: [
              { id: 'a', text: 'hello', mono: true },
              { id: 'b', text: 'hello world', mono: true },
              { id: 'c', text: 'world', mono: true },
              { id: 'd', text: 'A compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'firstIndex returns a String.Index; the half-open range up to it slices out "hello", and the result is a Substring sharing the original storage.',
          },
          {
            id: 'swift-strings:3',
            type: 'select',
            question: 'What does this print?',
            code: `let name = "Ana"
let score = 7
print("\\(name): \\(score * 6)")`,
            options: [
              { id: 'a', text: 'Ana: 42', mono: true },
              { id: 'b', text: 'Ana: score * 6', mono: true },
              { id: 'c', text: '\\(name): \\(score * 6)', mono: true },
              { id: 'd', text: 'A compile error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Interpolation \\(...) evaluates any expression, so the name and the product are substituted; raw (#"..."#) and multiline ("""...""") literals handle escaping.',
          },
          {
            id: 'swift-strings:4',
            type: 'assist',
            question: 'Why is s[0] a compile error for a Swift String?',
            options: [
              { id: 'a', text: 'Because strings are immutable' },
              { id: 'b', text: 'Because subscripts take a String.Index: grapheme clusters vary in width, so an Int offset would be ambiguous and O(n)' },
              { id: 'c', text: 'Because subscript only accepts ranges' },
              { id: 'd', text: 'Because s must first be converted to an Array' },
            ],
            correctOption: 'b',
            explanation: 'Use s.startIndex or s.index(s.startIndex, offsetBy: n); Character boundaries do not line up with UTF-8 bytes or UTF-16 units.',
          },
        ],
      },
    ],
  },
  {
    id: 'swift-stdlib',
    title: 'Swift Standard library',
    description: 'Collections, Foundation I/O, Codable and the everyday standard library.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'swift-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'swift-collections-framework:1',
            type: 'assist',
            question: 'You store unique user IDs and check membership constantly. Which Swift collection fits?',
            options: [
              { id: 'a', text: 'Array', mono: true },
              { id: 'b', text: 'Set', mono: true },
              { id: 'c', text: 'Dictionary', mono: true },
              { id: 'd', text: 'ArraySlice', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Set enforces uniqueness and hashes elements for O(1) average contains; Array.contains scans linearly and ArraySlice is just a view of an array.',
          },
          {
            id: 'swift-collections-framework:2',
            type: 'assist',
            question: 'Why prefer Set.contains over Array.contains for large data?',
            options: [
              { id: 'a', text: 'Set is ordered, so it can binary search' },
              { id: 'b', text: 'Set.contains is O(1) on average via hashing, while Array.contains scans O(n)' },
              { id: 'c', text: 'Array.contains is O(log n)' },
              { id: 'd', text: 'Set stores its elements as strings' },
            ],
            correctOption: 'b',
            explanation: 'Set is a hash table over Hashable elements: average constant lookup, worst case O(n) on collisions. Array keeps order and must scan.',
          },
          {
            id: 'swift-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `var counts: [String: Int] = [:]
for word in ["a", "b", "a"] {
    counts[word, default: 0] += 1
}
print(counts["a"]!)`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'b',
            explanation: 'The default subscript inserts 0 for a missing key and returns it for +=, so "a" is counted twice; counts["a"] is Optional(2), force-unwrapped.',
          },
          {
            id: 'swift-collections-framework:4',
            type: 'select',
            question: 'What does this print?',
            code: `var a = [1, 2, 3]
let slice = a[1...]
a[1] = 20
print(slice[1], a[1])`,
            options: [
              { id: 'a', text: '2 20', mono: true },
              { id: 'b', text: '20 20', mono: true },
              { id: 'c', text: '2 2', mono: true },
              { id: 'd', text: 'A crash', mono: true },
            ],
            correctOption: 'a',
            explanation: 'ArraySlice shares storage but keeps value semantics: mutating a while the slice references the buffer triggers copy-on-write, so the slice still reads 2.',
          },
        ],
      },
      {
        id: 'swift-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'swift-stdlib-tour:1',
            type: 'assist',
            question: 'What do Int(7.9) and (7.5).rounded() produce?',
            options: [
              { id: 'a', text: '8 and 8.0' },
              { id: 'b', text: '7 and 8.0: Int() truncates toward zero while rounded() defaults to half away from zero' },
              { id: 'c', text: '7 and 7.0' },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'b',
            explanation: 'Int(7.9) drops the fraction, and rounded() uses .toNearestOrAwayFromZero, so 7.5 becomes 8.0 and -7.5 becomes -8.0; rounded(.down) floors instead.',
          },
          {
            id: 'swift-stdlib-tour:2',
            type: 'assist',
            question: 'Which Foundation call reads a text file into a String?',
            options: [
              { id: 'a', text: 'readLine()' },
              { id: 'b', text: 'try String(contentsOf: url, encoding: .utf8)' },
              { id: 'c', text: 'FileHandle.standardInput' },
              { id: 'd', text: 'JSONEncoder()' },
            ],
            correctOption: 'b',
            explanation: 'String(contentsOf:encoding:) throws on I/O errors and decodes the bytes; readLine reads one line from stdin, and FileHandle gives raw bytes.',
          },
          {
            id: 'swift-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `struct User: Codable { let name: String; let age: Int }
let data = #"{"name":"Ada","age":36}"#.data(using: .utf8)!
let user = try! JSONDecoder().decode(User.self, from: data)
print(user.name, user.age)`,
            options: [
              { id: 'a', text: 'Ada 36', mono: true },
              { id: 'b', text: 'name age', mono: true },
              { id: 'c', text: 'Optional("Ada") Optional(36)', mono: true },
              { id: 'd', text: 'A decode error', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Codable synthesizes keyed coding from the stored property names, and JSONDecoder matches the JSON keys to them; the raw string avoids escaping the quotes.',
          },
          {
            id: 'swift-stdlib-tour:4',
            type: 'select',
            question: 'What does this print?',
            code: `let names = ["ana", "Bo", "cy"]
print(names.sorted())`,
            options: [
              { id: 'a', text: '["ana", "Bo", "cy"]', mono: true },
              { id: 'b', text: '["Bo", "ana", "cy"]', mono: true },
              { id: 'c', text: '["cy", "ana", "Bo"]', mono: true },
              { id: 'd', text: 'A compile error', mono: true },
            ],
            correctOption: 'b',
            explanation: 'String is Comparable with a case-sensitive Unicode ordering, so uppercase "Bo" sorts before lowercase words; lowercased() or localizedStandardCompare gives case-insensitive order.',
          },
        ],
      },
    ],
  },
];
