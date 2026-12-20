/**
 * Curated lesson guides for the Rust CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const RUST_GUIDES: Record<string, CodeLingoGuide> = {
  'rust-overview': [
    {
      title: 'In this lesson',
      body: `This lesson is the map of the track: what Rust is, where it runs and which ideas shape the rest of the course.`,
    },
    {
      title: 'One language, many targets',
      body: `Rust compiles ahead of time to native machine code (or to WebAssembly), so the same language targets servers, command-line tools, embedded chips and browsers. There is no virtual machine to install: the output is a normal executable.`,
      code: `fn main() {
    println!("Hello from a native binary");
}`,
    },
    {
      title: 'Types are checked before the program runs',
      body: `Rust is statically typed: the compiler knows every value's type before anything runs and rejects mismatches. It also infers most types, so you annotate only where the information is missing.`,
      code: `let n = 1;                 // inferred i32
let text: String = "hi".to_string();`,
    },
    {
      title: 'Ownership manages memory',
      body: `Every value has exactly one owner, and the value is freed when that owner goes out of scope - so Rust needs no garbage collector. Moving a value from one name to another transfers the responsibility.`,
      code: `let s = String::from("hi");   // s owns the buffer
{
    let t = s;               // ownership moves to t
}                            // t dropped: memory freed`,
    },
    {
      title: 'Borrowing shares without moving',
      body: `Instead of handing a value over, code can borrow it with a reference: \`&T\` reads and \`&mut T\` writes. The compiler checks that references never outlive the data and that a writer is never aliased.`,
      code: `let s = String::from("hi");
let r = &s;               // a shared borrow
println!("{s} {r}");      // both usable`,
    },
    {
      title: 'Fearless concurrency',
      body: `The same compile-time checks extend to threads: marker traits such as \`Send\` and \`Sync\` describe what may move to or be shared with another thread. Data races become compile errors instead of mysterious runtime bugs.`,
      code: `let v = vec![1, 2, 3];
std::thread::spawn(move || println!("{v:?}"));`,
    },
  ],
  'rust-basics': [
    {
      title: 'In this lesson',
      body: `The first Rust lesson: how values are owned, moved, borrowed and matched, plus why bindings start immutable. These habits explain most compiler errors you will see later.`,
    },
    {
      title: 'Every value has one owner',
      body: `Ownership means each value is tied to one variable, which is responsible for freeing it when it goes out of scope. No garbage collector is needed.`,
      code: `let s = String::from("hi");   // s owns the string
{
    let t = s;               // ownership moved to t
}                            // t dropped, string freed`,
    },
    {
      title: 'Assignment moves an owned value',
      body: `For a type that owns heap data, assigning it to another name moves it: the old name becomes unusable. The compiler rejects any later use of the moved-from variable.`,
      code: `let s = String::from("hi");
let t = s;          // moved: s is no longer valid
println!("{t}");`,
    },
    {
      title: 'Copy types are duplicated',
      body: `Simple types such as integers, floats, \`bool\` and \`char\` implement \`Copy\`, so assignment duplicates them and both names stay valid. \`String\` and \`Vec\` are not \`Copy\` because duplicating a pointer would double-free the heap buffer.`,
      code: `let n = 1;
let m = n;          // copied, not moved
println!("{n} {m}"); // 1 1`,
    },
    {
      title: 'String owns its text',
      body: `\`String\` is a heap-allocated, growable UTF-8 buffer that the variable owns. Because it owns the buffer, it can be resized and mutated.`,
      code: `let mut s = String::from("hi");
s.push_str(" there");   // grows the owned buffer`,
    },
    {
      title: '&str borrows text',
      body: `\`&str\` is a borrowed view of UTF-8 text - a pointer and a length - into a \`String\`, a literal or any other UTF-8 data. It cannot outlive the text it points at.`,
      code: `let owned = String::from("hi");
let view: &str = &owned;   // borrows owned`,
    },
    {
      title: 'Option models a missing value',
      body: `\`Option<T>\` is either \`Some(value)\` or \`None\`, replacing null. A \`match\` forces you to handle both cases.`,
      code: `match "".chars().next() {
    Some(c) => println!("{c}"),
    None => println!("empty"),
}`,
    },
    {
      title: 'Bindings are immutable by default',
      body: `\`let\` creates a binding you cannot reassign or mutate. Adding \`mut\` is an explicit promise that the value changes, and the compiler checks every write against it.`,
      code: `let n = 1;
// n = 2;     // error
let mut m = 1;
m = 2;        // fine`,
    },
  ],
  'rust-fundamentals-borrowing': [
    {
      title: 'In this lesson',
      body: `Borrowing is how Rust lets code use a value without taking ownership, and the borrow checker enforces the rules that make that safe. These cards cover shared and exclusive references and why some programs are rejected.`,
    },
    {
      title: 'A reference borrows instead of moving',
      body: `Taking \`&s\` creates a reference that points at \`s\` without transferring ownership. The owner stays responsible for the value, and the reference must not outlive it.`,
      code: `let s = String::from("hi");
let r = &s;            // borrow, not move
println!("{s} {r}");   // both usable`,
    },
    {
      title: 'Shared borrows can coexist',
      body: `Any number of shared references (\`&T\`) may exist at once because none of them can mutate the value. They are read-only views.`,
      code: `let s = String::from("hi");
let a = &s;
let b = &s;
println!("{a} {b}");`,
    },
    {
      title: 'A mutable borrow is exclusive',
      body: `\`&mut T\` allows writes, so Rust permits exactly one at a time and no shared references alongside it. This aliasing rule is checked at compile time.`,
      code: `let mut s = String::from("hi");
let r = &mut s;
r.push('!');
// s.push('?');   // error while r is alive`,
    },
    {
      title: 'References cannot outlive their data',
      body: `The compiler rejects a reference that would outlive the value it points at. Returning \`&s\` for a local \`s\` fails because \`s\` is dropped when the function returns.`,
      code: `fn first() -> &str {
    let s = String::from("x");
    &s   // error: s is dropped here
}`,
    },
  ],
  'rust-fundamentals-values': [
    {
      title: 'In this lesson',
      body: `Rust values are either copied or moved, and equality is a trait rather than a language primitive. These cards explain when a name stays valid and what \`==\` actually compares.`,
    },
    {
      title: 'Copy types are duplicated',
      body: `Types that implement \`Copy\` - integers, floats, \`bool\`, \`char\` and shared references - are duplicated on assignment, so both names stay valid.`,
      code: `let a = 1;
let b = a;          // copied
println!("{a} {b}"); // 1 1`,
    },
    {
      title: 'Owned types move; clone copies',
      body: `\`String\` and \`Vec\` own heap data, so assignment moves them. Calling \`.clone()\` makes an explicit deep copy when you really need both values.`,
      code: `let a = String::from("hi");
let b = a;          // moved: a is gone
let c = b.clone();  // explicit copy`,
    },
    {
      title: 'Equality compares contents',
      body: `\`==\` calls the \`PartialEq\` implementation, and for \`String\` that compares the text, not the address. You can derive \`PartialEq\` for your own structs to compare all fields.`,
      code: `let a = String::from("hi");
let b = String::from("hi");
println!("{}", a == b);   // true`,
    },
    {
      title: 'Floats compare approximately',
      body: `Binary floating point cannot represent 0.1, 0.2 or 0.3 exactly, so their sum is not equal to 0.3. Compare with a tolerance such as \`(a - b).abs() < f64::EPSILON\` instead of \`==\`.`,
      code: `let sum = 0.1 + 0.2;
println!("{}", sum == 0.3);               // false
println!("{}", (sum - 0.3).abs() < 1e-9); // true`,
    },
  ],
  'rust-primitive-types': [
    {
      title: 'In this lesson',
      body: `Numbers in Rust carry their exact width and signedness, and overflow behavior depends on the build. These cards make those choices explicit instead of surprising.`,
    },
    {
      title: 'Integers have explicit widths',
      body: `\`i32\` is a 32-bit signed integer and the default for whole numbers; \`u8\` is unsigned 8-bit and \`usize\` is pointer-width for indexing. The pattern repeats for 8, 16, 64 and 128 bits.`,
      code: `let x: i32 = -1;
let byte: u8 = 255;
let index: usize = 0;`,
    },
    {
      title: 'Signed and unsigned ranges differ',
      body: `Unsigned integers start at 0: \`u8\` covers 0 to 255. Signed ones spend half their range on negatives: \`i8\` covers -128 to 127.`,
      code: `println!("{}", u8::MAX);   // 255
println!("{}", i8::MIN);   // -128`,
    },
    {
      title: 'Overflow panics in debug builds',
      body: `In a debug build, \`255u8 + 1\` panics because the arithmetic overflowed the type. Release builds wrap to 0 by default unless overflow checks are enabled, so the same code can behave differently.`,
      code: `let x: u8 = 255;
let y = x + 1;   // debug: panic; release: 0`,
    },
    {
      title: 'Checked methods make overflow explicit',
      body: `Instead of relying on the build profile, call the method that states your intent: \`checked_add\` returns an \`Option\`, \`wrapping_add\` wraps and \`saturating_add\` clamps at the maximum.`,
      code: `let x: u8 = 255;
x.checked_add(1);     // None
x.wrapping_add(1);    // 0
x.saturating_add(1);  // 255`,
    },
    {
      title: 'String is not a primitive',
      body: `\`bool\`, \`char\`, the numeric types and \`str\` are primitives baked into the language. \`String\` is a standard-library type - an owned, growable UTF-8 buffer - which is why it has methods and heap storage.`,
      code: `let c: char = 'r';          // primitive: one scalar value
let s: String = "r".into(); // std type: owned buffer`,
    },
  ],
  'rust-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Rust has no \`private\` keyword: visibility is a property of items and modules. These cards show what is private by default and how \`pub\` narrows or widens it.`,
    },
    {
      title: 'Private by default',
      body: `Every item is private to its module and that module's child modules until you mark it otherwise. There is no implicit public default.`,
      code: `mod inner {
    fn hidden() {}   // only visible inside inner
}`,
    },
    {
      title: 'pub exports an item',
      body: `\`pub\` makes an item visible to its parent modules and to other crates. It is the only way to widen the default.`,
      code: `pub fn api() {}   // callable from outside`,
    },
    {
      title: 'Restricted forms narrow visibility',
      body: `\`pub(crate)\` is visible anywhere in the crate but not to dependents, \`pub(super)\` only in the parent module, and \`pub(in path)\` in a chosen module.`,
      code: `pub(crate) fn helper() {}
pub(super) fn sibling() {}`,
    },
    {
      title: 'Fields have their own visibility',
      body: `A \`pub struct\` does not make its fields public: each field needs its own \`pub\`. That is how a type can expose methods while guarding its invariants.`,
      code: `pub struct User {
    pub name: String,
    age: u32,   // private
}`,
    },
    {
      title: 'There is no protected',
      body: `Rust has no class inheritance, so it has no \`protected\`. Visibility is module-based: private, \`pub\` and the restricted \`pub(...)\` forms cover every case.`,
      code: `mod a {
    pub(super) fn only_parent() {}
}`,
    },
  ],
  'rust-control': [
    {
      title: 'In this lesson',
      body: `Control flow in Rust is expression-based: branches produce values and \`match\` must be exhaustive. These cards also separate recoverable errors from panics.`,
    },
    {
      title: 'if is an expression',
      body: `\`if\`, \`match\` and blocks all produce values, so you can bind their result directly. Both branches of an \`if\` must have the same type.`,
      code: `let n = 7;
let label = if n % 2 == 0 { "even" } else { "odd" };
println!("{label}");   // odd`,
    },
    {
      title: 'match must be exhaustive',
      body: `Every possible value needs an arm, or a wildcard. The compiler rejects a \`match\` that misses an enum variant - that is the point of enums.`,
      code: `match color {
    Color::Red => "red",
    Color::Green => "green",
    Color::Blue => "blue",   // omitting one is an error
}`,
    },
    {
      title: 'Result makes failure part of the type',
      body: `\`Result<T, E>\` is \`Ok(value)\` or \`Err(error)\`. Return it for failures a caller can handle; use \`panic!\` only for bugs or unrecoverable states.`,
      code: `fn read() -> Result<String, std::io::Error> {
    std::fs::read_to_string("x")
}`,
    },
    {
      title: '? propagates an error',
      body: `Inside a function returning \`Result\`, \`expr?\` returns early with the \`Err\` or evaluates to the \`Ok\` value. It converts the error with \`From\` when needed.`,
      code: `let text = std::fs::read_to_string("x")?;   // early return on Err`,
    },
    {
      title: 'panic! is for bugs',
      body: `A panic unwinds the stack and aborts the current operation - it is not a normal error channel. Use it when the program has a broken invariant, and prefer \`Result\` for anything the caller might fix.`,
      code: `fn half(n: i32) -> i32 {
    assert!(n % 2 == 0, "odd input"); // panic on a bug
    n / 2
}`,
    },
  ],
  'rust-collections': [
    {
      title: 'In this lesson',
      body: `\`Vec\`, \`HashMap\` and friends differ in ownership and cost. These cards cover updating a map in place, passing slices and choosing between iterating and consuming.`,
    },
    {
      title: 'The entry API finds or inserts once',
      body: `\`map.entry(key)\` locates the slot in one lookup. \`or_insert(0)\` fills it if empty and returns \`&mut V\`, so you can update in place.`,
      code: `for word in ["a", "b", "a"] {
    *counts.entry(word).or_insert(0) += 1;
}`,
    },
    {
      title: 'Slices generalize over sequences',
      body: `\`&[T]\` is a borrowed view of any contiguous sequence - a \`Vec\`, an array or a sub-slice - so a function taking it is more reusable than one taking \`&Vec<T>\`.`,
      code: `fn sum(xs: &[i32]) -> i32 { xs.iter().sum() }
sum(&vec![1, 2]);
sum(&[3, 4]);`,
    },
    {
      title: 'iter borrows the collection',
      body: `\`iter()\` yields references (\`&T\`) and leaves the collection usable afterwards. That is the default when you only read the items.`,
      code: `let v = vec![1, 2];
for x in v.iter() {
    println!("{x}");
}
println!("{v:?}");   // still usable`,
    },
    {
      title: 'into_iter consumes the collection',
      body: `\`into_iter()\` yields owned values and moves the collection, so it cannot be used afterwards. Use it when you are done with the container and want to transform its elements.`,
      code: `let v = vec![1, 2];
let doubled: Vec<i32> = v.into_iter().map(|x| x * 2).collect();
// v is gone here`,
    },
    {
      title: 'BTreeMap keeps keys ordered',
      body: `Choose \`BTreeMap\` when you need sorted iteration or range queries: it costs O(log n) per operation. \`HashMap\` is faster on average but unordered.`,
      code: `let mut m = std::collections::BTreeMap::new();
m.insert(2, "b");
m.insert(1, "a");
// keys iterate as 1, 2`,
    },
  ],
  'rust-traits': [
    {
      title: 'In this lesson',
      body: `Structs hold data and traits describe behavior - Rust's answer to classes and interfaces. These cards cover methods, generics, dynamic dispatch and composition.`,
    },
    {
      title: '&self borrows for reading',
      body: `A method taking \`&self\` borrows the value immutably: it can read fields but not change them, and many calls can share it.`,
      code: `impl Counter {
    fn get(&self) -> u32 { self.n }
}`,
    },
    {
      title: '&mut self takes exclusive access',
      body: `\`&mut self\` demands exclusive access so the method can change the struct; the compiler guarantees no other borrow overlaps the mutation.`,
      code: `impl Counter {
    fn bump(&mut self) { self.n += 1; }
}`,
    },
    {
      title: 'Traits declare shared behavior',
      body: `A trait is a set of methods a type can implement. \`impl Trait for Type\` provides them, and default methods share code without any inheritance hierarchy.`,
      code: `trait Shape { fn area(&self) -> f64; }
impl Shape for Circle {
    fn area(&self) -> f64 { 3.14 * self.r * self.r }
}`,
    },
    {
      title: 'Generics are static dispatch',
      body: `A generic bound like \`T: Shape\` is resolved at compile time: the compiler generates a specialized copy per type (monomorphization). Calls are direct, but code size grows.`,
      code: `fn total<T: Shape>(shapes: &[T]) -> f64 {
    shapes.iter().map(|s| s.area()).sum()
}`,
    },
    {
      title: 'dyn Trait is dynamic dispatch',
      body: `\`Box<dyn Shape>\` is a fat pointer - data plus vtable - so the method is chosen at runtime. That allows a mixed collection of implementors at the cost of indirection.`,
      code: `let shapes: Vec<Box<dyn Shape>> = vec![
    Box::new(Circle { r: 1.0 }),
    Box::new(Square { side: 2.0 }),
];`,
    },
    {
      title: 'Compose with fields and bounds',
      body: `Instead of inheriting from \`File\`, give \`Logger\` a field whose type implements \`Write\`. The capability is composed in, and the API stays stable.`,
      code: `struct Logger<W: std::io::Write> { out: W }`,
    },
  ],
  'rust-functional': [
    {
      title: 'In this lesson',
      body: `Iterators and closures are the functional core of Rust: lazy chains, captured state and pattern matching. Each card covers one adapter or rule.`,
    },
    {
      title: 'filter keeps matching items',
      body: `\`filter\` takes a predicate and yields only the items for which it returns \`true\`. It returns a lazy iterator, not a collection.`,
      code: `v.iter().filter(|x| *x % 2 == 1)`,
    },
    {
      title: 'map transforms each item',
      body: `\`map\` applies a closure to every item and yields the results in order, also lazily.`,
      code: `xs.iter().map(|x| x * x)`,
    },
    {
      title: 'Adapters are lazy; consumers run them',
      body: `\`filter\` and \`map\` only build a plan. A consumer like \`collect\`, \`sum\` or \`for_each\` drives the chain and produces the result.`,
      code: `let out: Vec<i32> = v.iter()
    .filter(|x| *x % 2 == 1)
    .map(|x| x * x)
    .collect();`,
    },
    {
      title: 'Closures capture by borrow',
      body: `A closure borrows the variables it uses by default, so the surrounding values stay usable while it exists.`,
      code: `let factor = 2;
let double = |x| x * factor;   // borrows factor
println!("{}", double(3));     // 6`,
    },
    {
      title: 'move transfers captures',
      body: `\`move\` makes the closure take ownership of what it captures, which you need when it outlives the variable - a spawned thread or a stored callback.`,
      code: `let factor = 2;
let owned = move |x| x * factor; // takes factor`,
    },
    {
      title: 'fold reduces to one value',
      body: `\`fold(start, |acc, x| ...)\` threads an accumulator through every item and returns its final value - a sum, a product or a built structure.`,
      code: `(1..=4).fold(1, |acc, x| acc * x)   // 24`,
    },
    {
      title: 'Matching an enum binds its data',
      body: `Each \`match\` arm destructures a variant and binds its payload, and the compiler checks that every variant is handled. That replaces a chain of type checks.`,
      code: `match msg {
    Msg::Quit => break,
    Msg::Move { x, y } => move_to(x, y),
    Msg::Text(s) => print!("{s}"),
}`,
    },
  ],
  'rust-concurrency': [
    {
      title: 'In this lesson',
      body: `Rust's concurrency story is "shared state, checked at compile time". These cards cover sharing ownership, the Send/Sync markers, channels and async tasks.`,
    },
    {
      title: 'Arc shares ownership across threads',
      body: `\`Arc<T>\` is an atomically reference-counted pointer: cloning it shares the value, and the count updates safely from many threads. \`Rc<T>\` uses a non-atomic count and is not \`Send\`.`,
      code: `let counter = Arc::new(Mutex::new(0));
let c = Arc::clone(&counter);
thread::spawn(move || *c.lock().unwrap() += 1);`,
    },
    {
      title: 'Send allows moving to a thread',
      body: `\`Send\` marks types whose ownership can safely move to another thread. Most types are \`Send\`; \`Rc\` is the classic exception.`,
      code: `let data = vec![1, 2];
thread::spawn(move || println!("{data:?}")); // Vec is Send`,
    },
    {
      title: 'Sync allows sharing references',
      body: `\`Sync\` marks types whose \`&T\` can be shared between threads. \`Mutex<T>\` is \`Sync\` when \`T\` is \`Send\`, which is why locks make sharing safe.`,
      code: `let shared = Arc::new(Mutex::new(0));
// Mutex<i32> is Sync: &Mutex can be shared`,
    },
    {
      title: 'Channels pass messages',
      body: `\`mpsc::channel()\` gives a sender and a receiver. The sender can move into a thread and send; \`recv\` blocks until a message arrives or every sender is dropped.`,
      code: `let (tx, rx) = mpsc::channel();
thread::spawn(move || tx.send(42).unwrap());
println!("{}", rx.recv().unwrap());   // 42`,
    },
    {
      title: 'await yields to the executor',
      body: `A future is polled by an executor. When it is not ready, \`.await\` suspends the task and lets others run instead of blocking the OS thread.`,
      code: `async fn load() -> String {
    fetch().await   // suspends, does not block
}`,
    },
  ],
  'rust-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a map, a timer, a counter. The cards focus on why each structure fits so you can rebuild them from first principles.`,
    },
    {
      title: 'An LRU pairs a map with a list',
      body: `The \`HashMap\` locates an entry in O(1) and a doubly linked list (or ordered map) tracks recency, so move-to-front and eviction are O(1) too.`,
      code: `map.remove(&key);
list.push_front(key);   // most recent
list.pop_back();        // evict least recent`,
    },
    {
      title: 'Throttle limits the rate',
      body: `Throttling runs at most once per time window and drops or delays the rest. It is about the maximum frequency, not about waiting for quiet.`,
      code: `if now.duration_since(last) >= window {
    run();
    last = now;
}`,
    },
    {
      title: 'Debounce waits for quiet',
      body: `Debouncing delays the call until input has stopped for the delay, resetting the timer on every new call. Only the last call in a burst runs.`,
      code: `// reset the deadline on every call
deadline = Instant::now() + delay;`,
    },
    {
      title: 'Backoff doubles with a cap',
      body: `On failure, multiply the delay (usually by two) up to a maximum, and stop after a bounded number of attempts. Jitter avoids synchronized retries.`,
      code: `delay = (delay * 2).min(cap);`,
    },
    {
      title: 'Send makes captures thread-safe',
      body: `A callback that may run on another thread must be \`Send\`: everything it captured has to be safe to move across threads. \`Mutex<T>\` is only \`Sync\` when \`T\` is \`Send\`.`,
      code: `Box<dyn Fn(&Event) + Send>`,
    },
  ],
  'rust-strings': [
    {
      title: 'In this lesson',
      body: `Rust strings are UTF-8, so bytes, chars and what a human sees are three different counts. These cards keep them apart while you slice, format and transform text.`,
    },
    {
      title: 'String owns, &str borrows',
      body: `\`String\` is an owned, growable UTF-8 buffer; \`&str\` is a borrowed slice of UTF-8. Many string methods return \`&str\`, and \`String\` converts with \`to_owned\` or \`to_string\`.`,
      code: `let owned = String::from("hi");
let view: &str = &owned;`,
    },
    {
      title: 'len counts bytes',
      body: `Rust strings are UTF-8, so \`len()\` is bytes, not characters. A multi-byte character like é counts 2, and an emoji 4.`,
      code: `println!("{}", "héllo".len());   // 6`,
    },
    {
      title: 'chars yields scalar values',
      body: `\`chars()\` walks Unicode scalar values (one \`char\` each). Grapheme clusters - what a human calls a character - need the external unicode-segmentation crate.`,
      code: `println!("{}", "héllo".chars().count());   // 5`,
    },
    {
      title: 'Slicing needs char boundaries',
      body: `A range into a string is a byte range and panics if it cuts a character; \`get(range)\` returns \`None\` instead. Slice only at boundaries from \`char_indices\` or with \`chars\`.`,
      code: `let s = "héllo";
// &s[1..2]        // panics: cuts into é
println!("{:?}", s.get(1..2));   // None`,
    },
    {
      title: 'Text methods build new strings',
      body: `\`trim\`, \`split\` and \`join\` return new values rather than editing in place, so they chain into a fresh \`String\`.`,
      code: `let out = "  a, b ".trim().split(", ").collect::<Vec<_>>().join("-");
println!("{out}");   // a-b`,
    },
    {
      title: 'format! pads and rounds',
      body: `\`{:05.1}\` rounds to one decimal and zero-pads to width 5; \`{:<4}\` left-aligns in width 4. \`format!\` returns a \`String\` instead of printing.`,
      code: `format!("{:05.1}|{:<4}|", 3.14159, "ab")   // 003.1|ab  |`,
    },
  ],
  'rust-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards compare the std types and cover the borrow rule that bites when you mutate while iterating.`,
    },
    {
      title: 'HashSet holds unique values',
      body: `\`HashSet<T>\` is a \`HashMap\` with unit values: it deduplicates and answers \`contains\` with a hash lookup, average O(1).`,
      code: `let mut seen = std::collections::HashSet::new();
seen.insert(1);   // duplicates are ignored`,
    },
    {
      title: 'Hash tables are average O(1)',
      body: `\`HashMap\` lookup hashes the key, so it is O(1) on average but O(n) if every key collides. \`BTreeMap\` guarantees O(log n) and keeps order.`,
      code: `let mut m = HashMap::new();
m.insert("a", 1);
m.get("a");   // average O(1)`,
    },
    {
      title: 'VecDeque is a ring buffer',
      body: `\`VecDeque\` supports O(1) push and pop at both ends, unlike \`Vec\` where removing from the front is O(n). Use it for queues.`,
      code: `let mut q = VecDeque::new();
q.push_back(1);
q.push_front(0);
while let Some(x) = q.pop_front() { println!("{x}"); }   // 0, 1`,
    },
    {
      title: 'No mutation while borrowed',
      body: `Iterating \`&v\` holds a shared borrow. Calling \`v.push\` needs a mutable borrow, so the compiler rejects it. Collect new items and extend after the loop.`,
      code: `let mut v = vec![1, 2];
for x in &v {
    // v.push(*x);   // error: v is borrowed
}
let extra: Vec<i32> = v.iter().map(|x| x + 1).collect();
v.extend(extra);`,
    },
  ],
  'rust-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is large, but a few modules carry most day-to-day work. These cards cover numeric methods, stdin, sorting and the line between std and external crates.`,
    },
    {
      title: 'Numbers carry their own methods',
      body: `Integer and float types expose \`pow\`, \`sqrt\`, \`abs\` and friends, so no math module import is needed. \`std::cmp::{min, max}\` covers comparisons.`,
      code: `println!("{}", 2_i32.pow(10));   // 1024
println!("{}", 16_f64.sqrt());   // 4
println!("{}", (-5_i32).abs());  // 5`,
    },
    {
      title: 'Read all input, then count lines',
      body: `\`read_to_string\` fills a \`String\` with all of stdin, and \`lines()\` splits on newlines without a trailing empty item, so three lines count 3.`,
      code: `let mut input = String::new();
std::io::stdin().read_to_string(&mut input).unwrap();
println!("{}", input.lines().count());`,
    },
    {
      title: 'std versus external crates',
      body: `\`std\` ships collections, I/O, time (\`Instant\`, \`SystemTime\`) and math. JSON (\`serde_json\`), regex and randomness (\`rand\`) are separate crates you add to Cargo.toml.`,
      code: `use std::time::Instant;   // std
// serde_json, regex, rand: add to Cargo.toml`,
    },
    {
      title: 'sort_by_key is stable',
      body: `\`sort_by_key\` orders by the key and keeps equal keys in their original order. A tuple key sorts by its first field, then the next - length, then the word.`,
      code: `let mut words = vec!["bb", "a", "ccc", "dd"];
words.sort_by_key(|w| (w.len(), *w));
println!("{words:?}");   // ["a", "bb", "dd", "ccc"]`,
    },
  ],
};
