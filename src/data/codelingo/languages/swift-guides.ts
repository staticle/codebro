/**
 * Curated lesson guides for the Swift CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const SWIFT_GUIDES: Record<string, CodeLingoGuide> = {
  'swift-overview': [
    {
      title: 'In this lesson',
      body: `Swift is a compiled, statically typed language from Apple that now runs far beyond Apple platforms. This lesson maps its type system, its memory model and the protocol-oriented style the rest of the track builds on.`,
    },
    {
      title: 'One language, many platforms',
      body: `The same Swift compiler and standard library run on Apple operating systems, Linux, and embedded or WebAssembly targets. What changes between them is the surrounding libraries: UIKit and SwiftUI on Apple platforms, Foundation and server frameworks on Linux.`,
      code: `#if os(Linux)
print("server")
#else
print("Apple platform")
#endif`,
    },
    {
      title: 'Types are checked at compile time',
      body: `Swift is statically typed: the compiler knows every expression's type before the program runs. Type inference lets you omit annotations (\`let n = 1\` is an \`Int\`), but there are no implicit numeric conversions, and an optional such as \`Int?\` is its own distinct type.`,
      code: `let n = 1            // Int, inferred
let d = Double(n)    // explicit conversion
let o: Int? = nil    // Optional<Int>`,
    },
    {
      title: 'ARC manages memory',
      body: `Class instances are kept alive by strong references and freed when the last one goes away - Automatic Reference Counting, inserted by the compiler. There is no tracing garbage collector, so deallocation is deterministic, but a reference cycle needs one side marked \`weak\` or \`unowned\` to break.`,
      code: `class Node {
    weak var parent: Node?   // avoids a retain cycle
    deinit { print("freed") }
}`,
    },
    {
      title: 'Value types come first',
      body: `Structs and enums are value types: assigning one copies it, and collections use copy-on-write so the copy stays cheap until one side mutates. Classes are reference types, where every name shares one instance. Swift's standard types - \`Int\`, \`String\`, \`Array\`, \`Dictionary\` - are all structs.`,
      code: `var a = [1, 2]
var b = a
b.append(3)
print(a.count)   // 2: b is a copy`,
    },
    {
      title: 'Protocols with extensions',
      body: `A protocol declares requirements, and an extension can provide default implementations for every conforming type. Because structs, enums and classes can all conform, behavior is composed from protocols instead of inherited down a class tree - the idea called protocol-oriented programming.`,
      code: `protocol Greeter { var name: String { get } }
extension Greeter {
    func greet() -> String { "Hi \\(name)" }
}
struct Person: Greeter { let name: String }
print(Person(name: "Ana").greet())`,
    },
  ],
  'swift-basics': [
    {
      title: 'In this lesson',
      body: `These are the ideas every later lesson assumes: whether an assignment copies or shares, and the optional type that forces you to handle a missing value.`,
    },
    {
      title: 'Structs copy, classes share',
      body: `A struct is a value type: assigning it makes a copy. A class is a reference type: both names point at one instance. Both can have methods and conform to protocols, so the choice is about semantics, not capability.`,
      code: `struct Point { var x = 0 }
class Box { var x = 0 }
var p1 = Point(); var p2 = p1; p2.x = 1   // p1.x stays 0
let b1 = Box(); let b2 = b1; b2.x = 1     // b1.x is 1`,
    },
    {
      title: 'Arrays are value types too',
      body: `\`Array\` is a struct, so \`var b = a\` copies logically: appending to \`b\` leaves \`a\` untouched. Copy-on-write makes that cheap - the storage is shared until one side mutates, then copied.`,
      code: `var a = [1, 2, 3]
var b = a
b.append(4)
print(a.count)   // 3`,
    },
    {
      title: 'Optionals hold a value or nil',
      body: `\`Int?\` is shorthand for \`Optional<Int>\`, an enum with a value (\`.some\`) or \`nil\` (\`.none\`). The type system refuses to treat an optional as its wrapped type, so you must unwrap it before use.`,
      code: `let name: String? = nil   // Optional<String>
let count: Int? = 3`,
    },
    {
      title: '?? supplies a fallback',
      body: `\`optional ?? default\` unwraps when there is a value and evaluates the right-hand side only when it is \`nil\`. The result is non-optional, which is why it can be printed directly.`,
      code: `let name: String? = nil
let shown = name ?? "guest"   // guest`,
    },
    {
      title: 'if let unwraps safely',
      body: `\`if let value = optional\` runs the body only when the optional is non-nil, binding the unwrapped value inside. The original optional is unchanged, and an \`else\` branch handles the nil case.`,
      code: `if let value = maybe {
    print(value)
} else {
    print(0)
}`,
    },
  ],
  'swift-primitive-types': [
    {
      title: 'In this lesson',
      body: `Swift numbers have explicit widths and strict rules: no implicit narrowing, no silent overflow. Knowing each type's range and what happens at the edge prevents bugs that are otherwise invisible.`,
    },
    {
      title: 'Int follows the platform',
      body: `\`Int\` is the platform word size - 64-bit on 64-bit platforms, where it is the same as \`Int64\` - and \`Int8\`, \`Int32\`, \`UInt\` and friends pin an explicit width. Use \`Int\` for general values and a fixed width for binary formats or interoperability.`,
      code: `let a: Int = 1
let b: Int8 = 127
let c: UInt = 1`,
    },
    {
      title: 'Unsigned and signed ranges',
      body: `\`UInt8\` covers 0...255 while \`Int8\` covers -128...127, and each type exposes its bounds as \`.min\` and \`.max\`. Pick unsigned when negative values are meaningless, such as byte values or counts.`,
      code: `print(UInt8.min, UInt8.max)   // 0 255
print(Int8.min, Int8.max)     // -128 127`,
    },
    {
      title: 'Overflow traps, &+ wraps',
      body: `Standard arithmetic traps at runtime when a result does not fit, rather than silently wrapping. The wrapping operators \`&+\`, \`&-\` and \`&*\` opt into two's-complement wrap when that is what you want.`,
      code: `var x: Int8 = 127
// x += 1      // traps
print(x &+ 1)  // -128`,
    },
    {
      title: 'Value types versus reference types',
      body: `\`Int\`, \`String\` and \`Array\` are structs - value types - while class instances and closures are references. Assigning a value type copies it; assigning a class shares the instance, so a mutation is visible through every reference.`,
      code: `var x = 1
var y = x
y += 1
print(x)   // 1: y is a copy`,
    },
  ],
  'swift-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Access control decides what other code can see: the same file, the same module, or another module entirely. It is how a library keeps its implementation details private while exposing a deliberate API.`,
    },
    {
      title: 'internal is the default',
      body: `Without a modifier, a declaration is \`internal\`: visible anywhere in the module (an app or a library target) but hidden from code that imports it.`,
      code: `struct Config {}   // internal
`,
    },
    {
      title: 'fileprivate versus private',
      body: `\`fileprivate\` spans the whole file. \`private\` is the enclosing declaration plus its extensions in the same file, which is narrower unless you really need file-wide access.`,
      code: `private func recalc() {}
fileprivate var audit: [String] = []`,
    },
    {
      title: 'public is visible, open is subclassable',
      body: `\`public\` exposes a declaration to other modules. \`open\` additionally allows subclassing and overriding outside the module; it applies only to classes and their members.`,
      code: `open class Base {}
public class Sealed {}`,
    },
    {
      title: 'The five levels rank',
      body: `From widest to narrowest: \`open\` > \`public\` > \`internal\` > \`fileprivate\` > \`private\`. A member can never be more visible than the type that encloses it.`,
      code: `// open > public > internal > fileprivate > private`,
    },
    {
      title: 'A public property can have a private setter',
      body: `\`public private(set) var\` exposes the getter to other modules while keeping the setter private, so outside code can read the value but only the declaring type can change it.`,
      code: `public private(set) var count = 0`,
    },
  ],
  'swift-control': [
    {
      title: 'In this lesson',
      body: `Functions and control flow are where Swift's type system does the most work: labeled arguments, early exits, exhaustive switches and typed errors. Each card covers one of those tools.`,
    },
    {
      title: 'Argument labels and defaults',
      body: `Parameters have external labels by default, and \`_\` omits one. A parameter with \`= value\` becomes optional at the call site, so a single function supports a short and a long form.`,
      code: `func greet(_ name: String, punctuation: String = "!") -> String {
    "Hello, \\(name)\\(punctuation)"
}
greet("Ana")   // Hello, Ana!`,
    },
    {
      title: 'guard unwraps and exits early',
      body: `\`guard let value = maybe else { return }\` binds \`value\` for the rest of the scope or exits it. Unlike \`if\`, the happy path stays unindented, and the \`else\` block must leave the scope.`,
      code: `guard let value = maybe else { return }
print(value)   // non-optional here`,
    },
    {
      title: 'switch is exhaustive',
      body: `A \`switch\` must cover every possible case, so the compiler proves you did not forget one, and it never falls through to the next case. \`default\` fills whatever is left.`,
      code: `let n = 3
switch n {
case ..<0: print("negative")
case 0: print("zero")
default: print("positive")
}`,
    },
    {
      title: 'switch destructures associated values',
      body: `Patterns can bind associated values, like the radius inside \`.circle(let r)\`, so one case both matches the shape and extracts its data.`,
      code: `switch shape {
case .circle(let r): print("circle \\(r)")
case .square: print("square")
}`,
    },
    {
      title: 'Errors use throws and try',
      body: `A function that can fail is marked \`throws\`; callers write \`try\` inside \`do/catch\`. The thrown value can be any type conforming to \`Error\`, usually an enum.`,
      code: `do {
    let text = try String(contentsOf: url)
} catch {
    print(error)
}`,
    },
    {
      title: 'try? and try! convert errors',
      body: `\`try?\` turns a thrown error into \`nil\` and yields an optional. \`try!\` traps if an error is thrown - use it only when failure is genuinely impossible.`,
      code: `let n = try? parse("x")    // nil
let m = try! parse("42")   // 42, traps on failure`,
    },
  ],
  'swift-collections': [
    {
      title: 'In this lesson',
      body: `Arrays, dictionaries and sets are all value types with copy-on-write storage, and their closures - filter, map, reduce - are the everyday vocabulary for transforming data.`,
    },
    {
      title: 'Dictionary maps keys to values',
      body: `A \`Dictionary\` stores key-value pairs with no defined order, and \`.values\` gives a collection of just the values. Subscripting returns an optional because the key may be missing.`,
      code: `let scores = ["ana": 3, "bo": 5]
for v in scores.values { print(v) }
print(scores["ana"])   // Optional(3)`,
    },
    {
      title: 'reduce folds to one value',
      body: `\`reduce(start, +)\` combines every element into one result - here the sum of the dictionary's values - by carrying an accumulator from element to element.`,
      code: `let total = scores.values.reduce(0, +)   // 8`,
    },
    {
      title: 'Set is unique and unordered',
      body: `\`Set\` deduplicates elements that are \`Hashable\` and has no defined order. \`Array\` keeps order and duplicates, so use a set when membership and uniqueness matter more than position.`,
      code: `let s: Set = [1, 2, 2]
print(s.count)   // 2`,
    },
    {
      title: 'filter keeps matching elements',
      body: `\`filter\` returns a new collection with only the elements whose closure returns true, leaving the original untouched.`,
      code: `[1, 2, 3, 4].filter { $0.isMultiple(of: 2) }   // [2, 4]`,
    },
    {
      title: 'map transforms each element',
      body: `\`map\` returns a new collection with the closure's result for each element. It never changes the count: one output per input.`,
      code: `[2, 4].map { $0 * 2 }   // [4, 8]`,
    },
    {
      title: 'Copy-on-write keeps copies cheap',
      body: `Value types share their storage until one copy mutates, then the buffer is copied first. That is why appending to a copied string or array is fast and still safe: you get value semantics without eager duplication.`,
      code: `var a = [1, 2]
var b = a        // shares storage
b.append(3)      // b copies, a unchanged`,
    },
  ],
  'swift-oop': [
    {
      title: 'In this lesson',
      body: `Swift supports classes, but its idiom leans on protocols and composition. These cards compare inheritance with protocol extensions so you can pick the tool deliberately.`,
    },
    {
      title: 'Protocols are contracts',
      body: `A protocol lists requirements, and structs, classes or enums can conform to it. Extensions can add shared behavior to every conforming type.`,
      code: `protocol Shape { var area: Double { get } }
struct Circle: Shape {
    let r: Double
    var area: Double { .pi * r * r }
}`,
    },
    {
      title: 'Protocol extensions give defaults',
      body: `A method defined in a protocol extension is available to every conforming type, even ones that do not implement it themselves - a conforming type's own version still wins.`,
      code: `extension Animal {
    var description: String { "Says \\(sound)" }
}`,
    },
    {
      title: 'Class methods dispatch dynamically',
      body: `A method call on a class instance runs the most derived override: an array typed \`[Base]\` still calls \`Child\`'s implementation for a child.`,
      code: `class Base { func name() -> String { "base" } }
class Child: Base { override func name() -> String { "child" } }`,
    },
    {
      title: 'Composition beats deep inheritance',
      body: `Holding a smaller type and assembling behavior from parts avoids fragile base classes and diamond problems; protocols model the variation. Most Swift code prefers a struct with a few protocol conformances over a class hierarchy.`,
      code: `struct Engine { func start() {} }
struct Car {
    let engine: Engine
    func start() { engine.start() }
}`,
    },
  ],
  'swift-functional': [
    {
      title: 'In this lesson',
      body: `Swift treats functions as values: you can pass them, return them and capture surrounding state. Functional style is then a set of small, predictable transformations instead of mutation.`,
    },
    {
      title: 'Pure functions have no surprises',
      body: `A pure function depends only on its arguments and changes nothing outside itself, so the same inputs always give the same output. That makes it easy to test and safe to reuse.`,
      code: `func double(_ x: Int) -> Int { x * 2 }   // pure`,
    },
    {
      title: 'Closures capture by reference',
      body: `A closure keeps the variables it uses alive and shares them: two calls that increment a captured \`count\` see 1 then 2, not 1 then 1. An \`@escaping\` closure can outlive the function, so the captured state lives as long as the closure.`,
      code: `func makeCounter() -> () -> Int {
    var count = 0
    return { count += 1; return count }
}`,
    },
    {
      title: 'Functions are values',
      body: `You can pass a closure to \`sorted\`, store it in a variable or return it. A comparator like \`{ $0.count > $1.count }\` decides the order without naming a separate function.`,
      code: `words.sorted { $0.count > $1.count }`,
    },
    {
      title: 'compactMap drops nils',
      body: `\`compactMap\` applies a transform that returns an optional and keeps only the non-nil results. \`map\` would keep the optionals themselves, producing \`[Int?]\` instead of \`[Int]\`.`,
      code: `[1, 2, 3].compactMap { $0 % 2 == 0 ? $0 : nil }   // [2]`,
    },
  ],
  'swift-concurrency': [
    {
      title: 'In this lesson',
      body: `Modern Swift runs many tasks over a few threads. These cards cover the tools that keep that safe: actors for shared state, await for suspension, locks for critical sections and Combine subjects for streams.`,
    },
    {
      title: 'Actors serialize their state',
      body: `An \`actor\` protects its mutable state: only one task at a time touches it. Crossing into it from outside requires \`await\`, because the caller may have to wait its turn.`,
      code: `actor Counter {
    var n = 0
    func inc() { n += 1 }
}`,
    },
    {
      title: 'await marks a suspension',
      body: `Calling a \`@MainActor\` function from another context may suspend while the task hops to the main actor. \`await\` marks that possible pause - it does not block the thread, so other tasks keep running.`,
      code: `@MainActor func updateLabel() {}
Task { await updateLabel() }`,
    },
    {
      title: 'A lock makes a read-modify-write atomic',
      body: `\`value += 1\` is a read, an add and a write. Holding an \`NSLock\` across all of it prevents lost updates from other threads, and \`defer\` guarantees the unlock on every exit path.`,
      code: `lock.lock()
defer { lock.unlock() }
value += 1`,
    },
    {
      title: 'PassthroughSubject broadcasts',
      body: `\`PassthroughSubject\` forwards each event to the subscribers that exist at that moment, with no memory of past values. It is a broadcast channel, not a cache.`,
      code: `let bus = PassthroughSubject<Int, Never>()
bus.send(1)   // nobody subscribed: lost`,
    },
    {
      title: 'CurrentValueSubject replays',
      body: `\`CurrentValueSubject\` stores the latest value and emits it immediately to each new subscriber, then forwards later events. Use it when late subscribers need the current state.`,
      code: `let state = CurrentValueSubject<Int, Never>(0)
state.send(1)
// a new subscriber receives 1 right away`,
    },
  ],
  'swift-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small reusable components - a cache, a debouncer, a rate limiter and a broker - each built from one data structure plus one rule. The cards explain why each piece is there.`,
    },
    {
      title: 'An LRU pairs a dictionary with order',
      body: `A dictionary finds a node in O(1) while an ordered list tracks recency for O(1) moves and eviction. \`NSCache\` alone gives no deterministic LRU policy.`,
      code: `let node = map[key]!                    // O(1) lookup
list.moveToFront(node)                  // O(1) reorder
map.removeValue(forKey: list.tail.key)  // O(1) evict`,
    },
    {
      title: 'Debounce cancels and reschedules',
      body: `Each call cancels the pending work item and schedules a fresh one, so the action runs once, after calls stop for the delay.`,
      code: `pending?.cancel()
let item = DispatchWorkItem(block: action)
pending = item
DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: item)`,
    },
    {
      title: 'Token buckets refill and cap',
      body: `Tokens increase with elapsed time (rate × seconds), but \`min(capacity, ...)\` stops idle time from banking extra burst allowance.`,
      code: `tokens = min(capacity, tokens + elapsed * refillPerSecond)`,
    },
    {
      title: 'CurrentValueSubject replays',
      body: `\`CurrentValueSubject\` holds and emits the latest value on subscription; \`PassthroughSubject\` emits only future events.`,
      code: `let current = CurrentValueSubject<Int, Never>(0)
current.send(1)   // new subscribers receive 1`,
    },
  ],
  'swift-strings': [
    {
      title: 'In this lesson',
      body: `Swift strings are Unicode-correct value types, which makes them slower to index but safe to compare. These cards explain graphemes, equality, indices, slices and interpolation.`,
    },
    {
      title: 'Character is a grapheme cluster',
      body: `A Swift \`Character\` is what a reader sees as one character, possibly several Unicode scalars - a base letter plus combining marks, or an emoji with modifiers. Iterating a string yields these grapheme clusters, not bytes.`,
      code: `let flag = "🇺🇸"
print(flag.count)                 // 1 character
print(flag.unicodeScalars.count)   // 2 scalars`,
    },
    {
      title: 'String equality is canonical',
      body: `Swift compares strings by canonical equivalence: "é" and "e\\u{301}" are equal even though their UTF-8 bytes differ. Count follows graphemes, so the two can have different byte lengths but the same character count.`,
      code: `let a = "é"
let b = "e\\u{301}"
print(a == b)         // true
print(a.utf8.count)   // 2; b is 3`,
    },
    {
      title: 'Indexing uses String.Index',
      body: `Grapheme clusters vary in width, so an \`Int\` offset would be ambiguous and \`s[0]\` does not compile. Use \`s.startIndex\` or \`s.index(_:offsetBy:)\`; even \`count\` walks the string in O(n).`,
      code: `let i = s.index(s.startIndex, offsetBy: 2)`,
    },
    {
      title: 'Ranges slice into a Substring',
      body: `\`s[..<space]\` slices by index range and returns a \`Substring\` sharing the original storage - convert with \`String(...)\` to own a copy.`,
      code: `let space = s.firstIndex(of: " ")!
print(s[..<space])`,
    },
    {
      title: 'Interpolation evaluates expressions',
      body: `\\(...) inside a string runs any expression and inserts the result, which is more than a plain variable substitution.`,
      code: `print("\\(name): \\(score * 6)")   // Ana: 42`,
    },
  ],
  'swift-collections-framework': [
    {
      title: 'In this lesson',
      body: `The standard library's collections are chosen by their cost model: Set hashes, Array scans, Dictionary looks up, and ArraySlice shares. These cards cover the operations that make each one the right tool.`,
    },
    {
      title: 'Set enforces uniqueness',
      body: `A \`Set\` stores \`Hashable\` elements once each, so inserting a duplicate is a no-op and \`contains\` is average O(1).`,
      code: `var ids: Set<Int> = [1, 2]
ids.insert(2)   // still 2 elements`,
    },
    {
      title: 'Array scans, Set hashes',
      body: `\`Array.contains\` checks elements one by one: O(n). \`Set.contains\` hashes the element: O(1) on average, O(n) worst case with collisions.`,
      code: `let ids: Set = [1, 2, 3]
ids.contains(2)       // hashed lookup
[1, 2, 3].contains(2)  // linear scan`,
    },
    {
      title: 'Dictionary default subscript',
      body: `\`dict[key, default: 0] += 1\` inserts the default when the key is missing and returns it, so counters need no nil check.`,
      code: `var counts: [String: Int] = [:]
for w in ["a", "b", "a"] { counts[w, default: 0] += 1 }
print(counts["a"]!)   // 2`,
    },
    {
      title: 'ArraySlice is a view',
      body: `A slice shares the array's storage but keeps value semantics: mutating the array while the slice holds it triggers copy-on-write, so the slice keeps the old view.`,
      code: `var a = [1, 2, 3]
let slice = a[1...]
a[1] = 20
print(slice[1], a[1])   // 2 20`,
    },
  ],
  'swift-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `Beyond the language keywords sits the standard library and Foundation: numbers, file I/O, Codable and comparison. Each card covers one everyday API and its sharp edge.`,
    },
    {
      title: 'Int() truncates',
      body: `Converting a floating-point value with \`Int(...)\` drops the fraction, moving toward zero. It also traps if the value does not fit in \`Int\`.`,
      code: `print(Int(7.9))    // 7
print(Int(-7.9))   // -7, toward zero`,
    },
    {
      title: 'rounded() rounds',
      body: `\`rounded()\` goes to the nearest value with halves away from zero, while \`rounded(.down)\` floors and \`rounded(.towardZero)\` truncates. It returns the same floating-point type, not an Int.`,
      code: `print((7.5).rounded())        // 8.0
print((7.5).rounded(.down))   // 7.0`,
    },
    {
      title: 'Reading a file with String',
      body: `\`String(contentsOf: url, encoding: .utf8)\` reads text and throws on I/O errors. \`readLine()\` reads one line of stdin instead.`,
      code: `let text = try String(contentsOf: url, encoding: .utf8)`,
    },
    {
      title: 'Codable maps to JSON',
      body: `A struct conforming to \`Codable\` gets synthesized coding from its stored properties, and \`JSONDecoder\` matches JSON keys to them.`,
      code: `struct User: Codable { let name: String; let age: Int }
let user = try JSONDecoder().decode(User.self, from: data)`,
    },
    {
      title: 'Sorting strings is case-sensitive',
      body: `\`String\` is \`Comparable\` by Unicode order, so uppercase "Bo" sorts before lowercase words. Lowercase first or use \`localizedStandardCompare\` for a human order.`,
      code: `["ana", "Bo", "cy"].sorted()   // ["Bo", "ana", "cy"]`,
    },
  ],
  'swift-fundamentals-equality': [
    {
      title: 'In this lesson',
      body: `Equality in Swift is about values, not just memory: == asks whether two things mean the same, while === asks whether they are literally the same object. These cards separate the two and show how strings and hashing stay consistent with them.`,
    },
    {
      title: '== compares values',
      body: `\`==\` comes from \`Equatable\` and compares contents. Numbers, strings and arrays have it already, and a struct that declares \`Equatable\` gets an implementation synthesized from its stored properties.`,
      code: `struct Point: Equatable { var x: Int }
print(Point(x: 1) == Point(x: 1))   // true`,
    },
    {
      title: '=== compares identity',
      body: `\`===\` asks whether two references point at the same instance, so it only applies to classes. Two objects can be equal in content and still be different instances.`,
      code: `let a = Box()
let b = a
print(a === b)   // true: one instance`,
    },
    {
      title: 'Strings compare canonically',
      body: `String equality is Unicode canonical equivalence, not byte equality: a composed accent and a base letter plus combining accent compare equal. Their UTF-8 encodings can still differ, so byte counts may disagree with character counts.`,
      code: `let a = "é"
let b = "e\\u{301}"
print(a == b)   // true`,
    },
    {
      title: 'Hashable keeps sets consistent',
      body: `\`Hashable\` refines \`Equatable\`: equal values must produce equal hashes, which is what lets \`Set\` and \`Dictionary\` find and deduplicate them. The compiler synthesizes it when all stored properties are hashable.`,
      code: `struct User: Hashable { let id: Int }
let seen: Set<User> = [User(id: 1), User(id: 1)]
print(seen.count)   // 1`,
    },
  ],
  'swift-fundamentals-errors': [
    {
      title: 'In this lesson',
      body: `Swift makes failure part of a function's type: a throwing function says so, and the compiler makes callers acknowledge it. These cards cover the keywords and the construct that always runs.`,
    },
    {
      title: 'throws and try',
      body: `A function marked \`throws\` can propagate any \`Error\`; the caller writes \`try\` inside \`do/catch\` or converts it with \`try?\` or \`try!\`. The compiler rejects an unhandled throwing call.`,
      code: `do {
    let n = try parse("42")
    print(n)
} catch {
    print(error)
}`,
    },
    {
      title: 'try? returns an optional',
      body: `\`try?\` turns a thrown error into \`nil\` and wraps success in an optional. \`try!\` unwraps the result and traps if an error is thrown, so it belongs only where failure is impossible.`,
      code: `let a = try? parse("x")   // nil
let b = try! parse("42")  // 42`,
    },
    {
      title: 'defer runs on every exit',
      body: `A \`defer\` block runs when the surrounding scope exits, whether by normal completion, \`return\` or a thrown error, and blocks run in reverse order. It is the standard place for cleanup.`,
      code: `func save() throws {
    defer { print("cleanup") }
    throw SaveError.full
}`,
    },
    {
      title: 'catch clauses match in order',
      body: `Each \`catch\` is a pattern checked in order, and a bare \`catch\` matches anything left, binding the error implicitly as \`error\`. Specific cases must come before the catch-all.`,
      code: `do { try save() }
catch SaveError.full { print("full") }
catch { print("other: \\(error)") }`,
    },
  ],
};
