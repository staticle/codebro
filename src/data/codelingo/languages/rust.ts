/**
 * CodeLingo: the Rust playground course.
 *
 * Eleven units follow the shared language roadmap, opening with an overview of
 * the language. Rust has no classes, so the traits unit covers structs, traits
 * and trait objects, and the concurrency unit covers threads, channels,
 * Send/Sync and async.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const RUST_UNITS: CodeLingoUnit[] = [
  {
    id: 'rust-overview',
    title: 'Rust Overview',
    description: 'What the language is, where it runs and the ideas that shape the rest of the track.',
    color: '#58cc02',
    lessons: [
      {
        id: 'rust-overview',
        title: 'What Rust is',
        challenges: [
          {
            id: 'rust-overview:1',
            type: 'assist',
            question: 'Where does Rust code run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              { id: 'b', text: 'Only on the Java virtual machine' },
              {
                id: 'c',
                text: 'Anywhere, after compiling to native code: servers, CLI tools, embedded chips and WebAssembly',
              },
              { id: 'd', text: 'Only inside a Rust-specific runtime' },
            ],
            correctOption: 'c',
            explanation:
              'Rust compiles ahead of time to machine code (or WebAssembly), so the same language targets operating systems, microcontrollers and browsers with no virtual machine or garbage collector in the way.',
          },
          {
            id: 'rust-overview:2',
            type: 'select',
            question: 'What does "statically typed" mean for Rust?',
            options: [
              { id: 'a', text: 'Every variable needs an explicit type annotation' },
              { id: 'b', text: 'Types are checked at compile time, and the compiler infers most of them' },
              { id: 'c', text: 'Types are checked only when the program runs' },
              { id: 'd', text: 'Values carry no types at all' },
            ],
            correctOption: 'b',
            explanation:
              'The compiler knows every type before the program runs and rejects mismatches; annotations are only needed where inference cannot decide.',
          },
          {
            id: 'rust-overview:3',
            type: 'select',
            question: 'How does Rust free memory without a garbage collector?',
            options: [
              { id: 'a', text: 'A background thread collects unused values' },
              { id: 'b', text: 'Every value is reference-counted' },
              {
                id: 'c',
                text: 'Ownership: each value has one owner, and it is dropped when the owner goes out of scope',
              },
              { id: 'd', text: 'Memory is never freed' },
            ],
            correctOption: 'c',
            explanation:
              'The compiler tracks ownership and inserts drops at the end of each owner\'s scope, so memory is released deterministically; reference counting like Rc or Arc is opt-in when you need shared ownership.',
          },
          {
            id: 'rust-overview:4',
            type: 'assist',
            question: 'What does "fearless concurrency" mean in Rust?',
            options: [
              { id: 'a', text: 'Rust runs everything on a single thread' },
              { id: 'b', text: 'Threads are unsafe by default' },
              { id: 'c', text: 'Concurrency is limited to async functions' },
              {
                id: 'd',
                text: 'The compiler catches many data races at compile time, using markers like Send and Sync',
              },
            ],
            correctOption: 'd',
            explanation:
              'The type system records what may move to another thread (Send) or be shared across threads (Sync), so many data races become compile errors instead of runtime bugs.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-basics',
    title: 'Rust Basics',
    description: 'Ownership, borrowing, types and Option.',
    color: '#58cc02',
    lessons: [
      {
        id: 'rust-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'rust-basics:1',
            type: 'select',
            question: 'What happens at the last line?',
            code: `let s = String::from("hi");
let t = s;
println!("{t}");
println!("{s}");`,
            options: [
              { id: 'a', text: 'It prints hi twice.' },
              { id: 'b', text: 'It fails to compile: s was moved into t.' },
              { id: 'c', text: 's is copied.' },
              { id: 'd', text: 'It panics at runtime.' },
            ],
            correctOption: 'b',
            explanation:
              'String is not Copy; assigning it moves ownership to t, so using s afterwards is a borrow-checker error.',
          },
          {
            id: 'rust-basics:2',
            type: 'assist',
            question: 'Which description of `&str` and `String` is accurate?',
            options: [
              { id: 'a', text: '&str is a borrowed view of UTF-8 text; String owns a growable buffer.' },
              { id: 'b', text: '&str owns its text; String borrows.' },
              { id: 'c', text: 'They are the same type.' },
              { id: 'd', text: 'String can only hold ASCII.' },
            ],
            correctOption: 'a',
            explanation:
              'String owns and can mutate its buffer, while &str is a pointer-and-length slice into a String, a literal or any other UTF-8 data.',
          },
          {
            id: 'rust-basics:3',
            type: 'select',
            question: 'What does this program print?',
            code: `fn first_char(s: &str) -> Option<char> {
    s.chars().next()
}
match first_char("") {
    Some(c) => println!("{c}"),
    None => println!("empty"),
}`,
            options: [
              { id: 'a', text: 'nothing' },
              { id: 'b', text: 'It panics.' },
              { id: 'c', text: 'empty' },
              { id: 'd', text: 'It fails to compile.' },
            ],
            correctOption: 'c',
            explanation:
              'chars().next() returns None for an empty string, so the None arm runs.',
          },
          {
            id: 'rust-basics:4',
            type: 'assist',
            question: 'Why does Rust require `let mut` before a variable can be changed?',
            options: [
              { id: 'a', text: 'It makes the variable a compile-time constant.' },
              { id: 'b', text: 'It moves the value to the heap.' },
              { id: 'c', text: 'It is only needed for strings.' },
              { id: 'd', text: 'Bindings are immutable by default, so mutation is an explicit, checked choice.' },
            ],
            correctOption: 'd',
            explanation:
              'The compiler enforces declared mutability together with the borrow rules, which catches accidental writes.',
          },
        ],
      },
      {
        id: 'rust-fundamentals-borrowing',
        title: 'Borrowing & references',
        challenges: [
          {
            id: 'rust-fundamentals-borrowing:1',
            type: 'select',
            question: 'What does this print?',
            code: `let s = String::from("hi");
let r = &s;
println!("{s} {r}");`,
            options: [
              { id: 'a', text: 'It fails to compile: s was moved.' },
              { id: 'b', text: 'hi hi' },
              { id: 'c', text: 'hi' },
              { id: 'd', text: 'It panics at runtime.' },
            ],
            correctOption: 'b',
            explanation:
              '&s borrows s instead of moving it, so the owner and the reference both stay usable; printing through a reference reads the same text.',
          },
          {
            id: 'rust-fundamentals-borrowing:2',
            type: 'select',
            question: 'Why does this fail to compile?',
            code: `let mut s = String::from("hi");
let r = &s;
s.push('!');
println!("{r}");`,
            options: [
              { id: 'a', text: 'push needs a mutable borrow while r still holds a shared one.' },
              { id: 'b', text: 'String cannot be mutated.' },
              { id: 'c', text: 'r moves s.' },
              { id: 'd', text: 'It compiles and prints hi!' },
            ],
            correctOption: 'a',
            explanation:
              'A shared borrow (&s) locks out mutation until its last use; the borrow checker enforces this at compile time, not at runtime.',
          },
          {
            id: 'rust-fundamentals-borrowing:3',
            type: 'assist',
            question: 'How many references to a value can exist at once?',
            options: [
              { id: 'a', text: 'Any number of mutable ones.' },
              {
                id: 'b',
                text: 'Many shared (&T) ones, or exactly one mutable (&mut T), never both at once.',
              },
              { id: 'c', text: 'Exactly one, always.' },
              { id: 'd', text: 'Two mutable ones if the threads are separate.' },
            ],
            correctOption: 'b',
            explanation:
              'This is the aliasing rule: readers may share, a writer must be alone. It is what prevents data races before the program runs.',
          },
          {
            id: 'rust-fundamentals-borrowing:4',
            type: 'select',
            question: 'Why does this fail to compile?',
            code: `fn first() -> &str {
    let s = String::from("x");
    &s
}`,
            options: [
              { id: 'a', text: 'It compiles fine.' },
              { id: 'b', text: '&str cannot be returned from a function.' },
              { id: 'c', text: 's is dropped at the end of the function, so the reference would dangle.' },
              { id: 'd', text: 'first needs a parameter.' },
            ],
            correctOption: 'c',
            explanation:
              'A reference may never outlive the value it points at. Returning &s would leave a dangling pointer, so the compiler rejects it; return an owned String instead.',
          },
        ],
      },
      {
        id: 'rust-fundamentals-values',
        title: 'Values, Copy & equality',
        challenges: [
          {
            id: 'rust-fundamentals-values:1',
            type: 'assist',
            question: 'Which types are Copy in Rust?',
            options: [
              { id: 'a', text: 'Every type is Copy.' },
              { id: 'b', text: 'Only String and Vec.' },
              {
                id: 'c',
                text: 'Integers, floats, bool and char are Copy; String and Vec are not.',
              },
              { id: 'd', text: 'Only references.' },
            ],
            correctOption: 'c',
            explanation:
              'Copy means assignment duplicates the value, which only works for plain bit patterns with no heap ownership; String and Vec own a buffer, so they move instead.',
          },
          {
            id: 'rust-fundamentals-values:2',
            type: 'select',
            question: 'What does this print?',
            code: `let a = 1;
let b = a;
println!("{a} {b}");`,
            options: [
              { id: 'a', text: 'It fails: a was moved into b.' },
              { id: 'b', text: '1 1' },
              { id: 'c', text: '1 0' },
              { id: 'd', text: '0 1' },
            ],
            correctOption: 'b',
            explanation:
              'i32 is Copy, so let b = a; copies the number and both names stay valid - unlike a String, which would move.',
          },
          {
            id: 'rust-fundamentals-values:3',
            type: 'select',
            question: 'What does this print?',
            code: `let a = String::from("hi");
let b = a.clone();
println!("{}", a == b);`,
            options: [
              { id: 'a', text: 'true' },
              { id: 'b', text: 'false: they are different objects.' },
              { id: 'c', text: 'It fails: a was moved.' },
              { id: 'd', text: 'hi' },
            ],
            correctOption: 'a',
            explanation:
              'clone duplicates the owned text, and == compares contents through PartialEq, not addresses, so equal strings compare true.',
          },
          {
            id: 'rust-fundamentals-values:4',
            type: 'assist',
            question: 'Why is `0.1 + 0.2 == 0.3` false?',
            options: [
              { id: 'a', text: 'Rust compares floats by reference.' },
              {
                id: 'b',
                text: 'Binary floating point cannot represent 0.1, 0.2 and 0.3 exactly, so the sum is slightly off.',
              },
              { id: 'c', text: 'Rust truncates all floats to two decimals.' },
              { id: 'd', text: 'It is actually true.' },
            ],
            correctOption: 'b',
            explanation:
              'f64 is a binary IEEE-754 double, so those decimals are approximations; compare with a tolerance such as (a - b).abs() < f64::EPSILON instead of ==.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-types',
    title: 'Rust Types & Visibility',
    description: 'Integer widths, overflow behavior and module-based visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'rust-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'rust-primitive-types:1',
            type: 'select',
            question: 'How many bits is i32?',
            options: [
              { id: 'a', text: '8' },
              { id: 'b', text: '16' },
              { id: 'c', text: '32' },
              { id: 'd', text: '64' },
            ],
            correctOption: 'c',
            explanation:
              'i32 is a 32-bit signed integer. The pattern repeats for 8, 16, 64 and 128, with u for unsigned and isize/usize for pointer width.',
          },
          {
            id: 'rust-primitive-types:2',
            type: 'assist',
            question: 'What is the range of u8?',
            options: [
              { id: 'a', text: '-128 to 127' },
              { id: 'b', text: '0 to 255' },
              { id: 'c', text: '0 to 65535' },
              { id: 'd', text: '-32768 to 32767' },
            ],
            correctOption: 'b',
            explanation:
              'Unsigned 8-bit holds 0 through 255; i8 holds -128 through 127. u8 is also the byte type.',
          },
          {
            id: 'rust-primitive-types:3',
            type: 'select',
            question: 'What does this do in a debug build?',
            code: `let x: u8 = 255;
let y = x + 1;`,
            options: [
              { id: 'a', text: 'Wraps to 0' },
              { id: 'b', text: 'Panics' },
              { id: 'c', text: 'Returns 256' },
              { id: 'd', text: 'Saturates to 255' },
            ],
            correctOption: 'b',
            explanation:
              'Debug builds panic on overflow; release builds wrap by default unless overflow-checks are enabled. wrapping_add is always defined.',
          },
          {
            id: 'rust-primitive-types:4',
            type: 'assist',
            question: 'Which of these is NOT a primitive type?',
            options: [
              { id: 'a', text: 'bool', mono: true },
              { id: 'b', text: 'char', mono: true },
              { id: 'c', text: 'String', mono: true },
              { id: 'd', text: 'f64', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'String is a heap-allocated growable UTF-8 type from the standard library; str (a string slice) is the primitive, unsized one.',
          },
        ],
      },
      {
        id: 'rust-access-modifiers',
        title: 'Visibility modifiers',
        challenges: [
          {
            id: 'rust-access-modifiers:1',
            type: 'select',
            question: 'What is the default visibility of an item in Rust?',
            options: [
              { id: 'a', text: 'pub' },
              { id: 'b', text: 'Private to the current module and its descendants' },
              { id: 'c', text: 'Crate-wide' },
              { id: 'd', text: 'protected' },
            ],
            correctOption: 'b',
            explanation:
              'Everything is private to its module (and child modules) until marked pub. There is no implicit public default.',
          },
          {
            id: 'rust-access-modifiers:2',
            type: 'assist',
            question: 'What does pub(crate) mean?',
            options: [
              { id: 'a', text: 'Public outside the crate' },
              { id: 'b', text: 'Visible anywhere in the crate' },
              { id: 'c', text: 'Visible in the same file only' },
              { id: 'd', text: 'Visible to subclasses' },
            ],
            correctOption: 'b',
            explanation:
              'pub(crate) exposes the item to the whole crate but not to dependents; pub(super) limits it to the parent module.',
          },
          {
            id: 'rust-access-modifiers:3',
            type: 'select',
            question: 'Does pub struct User { name: String } make name public?',
            options: [
              { id: 'a', text: 'Yes, all fields' },
              { id: 'b', text: 'No, each field needs its own pub' },
              { id: 'c', text: 'Only in the same module' },
              { id: 'd', text: 'Only with #[derive]' },
            ],
            correctOption: 'b',
            explanation:
              'Visibility applies per item: a public struct can still have private fields, which is how invariants are enforced.',
          },
          {
            id: 'rust-access-modifiers:4',
            type: 'assist',
            question: 'Which visibility modifier does Rust NOT have?',
            options: [
              { id: 'a', text: 'pub(super)' },
              { id: 'b', text: 'pub(in path)' },
              { id: 'c', text: 'protected' },
              { id: 'd', text: 'pub(crate)' },
            ],
            correctOption: 'c',
            explanation:
              'Rust has no class inheritance, so no protected. Visibility is module-based: private, pub, and the restricted pub forms.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-control',
    title: 'Rust Control flow',
    description: 'Match, Result, expressions and functions.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'rust-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'rust-control:1',
            type: 'select',
            question: 'Why does this fail to compile?',
            code: `enum Color { Red, Green, Blue }

fn name(c: Color) -> &'static str {
    match c {
        Color::Red => "red",
        Color::Green => "green",
    }
}`,
            options: [
              { id: 'a', text: 'The match is not exhaustive: Color::Blue is missing.' },
              { id: 'b', text: 'Enums cannot be matched.' },
              { id: 'c', text: 'The function returns the wrong type.' },
              { id: 'd', text: 'Color::Red is unreachable.' },
            ],
            correctOption: 'a',
            explanation:
              'Rust requires every variant to be covered (or a wildcard), so the missing Blue arm is an error.',
          },
          {
            id: 'rust-control:2',
            type: 'assist',
            question: 'In a function returning `Result<T, E>`, what does `let x = may_fail()?;` do?',
            options: [
              { id: 'a', text: 'It panics on error.' },
              { id: 'b', text: 'Returns early with the error if may_fail fails; otherwise binds the Ok value.' },
              { id: 'c', text: 'It retries may_fail.' },
              { id: 'd', text: 'It converts the error to a string automatically.' },
            ],
            correctOption: 'b',
            explanation:
              'The ? operator propagates Err to the caller (converting via From when needed) and unwraps Ok into x.',
          },
          {
            id: 'rust-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `let n = 7;
let label = if n % 2 == 0 { "even" } else { "odd" };
println!("{label}");`,
            options: [
              { id: 'a', text: 'even' },
              { id: 'b', text: '7' },
              { id: 'c', text: 'It fails to compile.' },
              { id: 'd', text: 'odd' },
            ],
            correctOption: 'd',
            explanation:
              'if is an expression producing a &str; 7 is odd, so the else branch is chosen.',
          },
          {
            id: 'rust-control:4',
            type: 'assist',
            question: 'When should a Rust function return `Result` instead of calling `panic!`?',
            options: [
              { id: 'a', text: 'Never: panic is always preferred.' },
              { id: 'b', text: 'Only when the program is out of memory.' },
              { id: 'c', text: 'For expected failures the caller can handle, like a missing file or bad input.' },
              { id: 'd', text: 'When the function has no return value.' },
            ],
            correctOption: 'c',
            explanation:
              'Result makes failure part of the type and lets callers decide; panic is for bugs or unrecoverable states.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-collections',
    title: 'Rust Collections',
    description: 'Vec, HashMap and iterating over them.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'rust-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'rust-collections:1',
            type: 'select',
            question: 'What is `counts["a"]` after this loop?',
            code: `let mut counts = HashMap::new();
for word in ["a", "b", "a"] {
    *counts.entry(word).or_insert(0) += 1;
}`,
            options: [
              { id: 'a', text: '1' },
              { id: 'b', text: '2' },
              { id: 'c', text: '3' },
              { id: 'd', text: 'It panics.' },
            ],
            correctOption: 'b',
            explanation:
              'entry finds or inserts the slot once, and or_insert(0) returns &mut V so the count is incremented in place.',
          },
          {
            id: 'rust-collections:2',
            type: 'assist',
            question: 'What does a `&[T]` parameter accept that `&Vec<T>` does not?',
            options: [
              { id: 'a', text: 'Any contiguous sequence, including arrays and sub-slices, not just Vec.' },
              { id: 'b', text: 'It allows the collection to grow.' },
              { id: 'c', text: 'It takes ownership of the elements.' },
              { id: 'd', text: 'It sorts faster.' },
            ],
            correctOption: 'a',
            explanation:
              'A slice is the common denominator of Vec, arrays and ranges, so &[T] makes the function more general.',
          },
          {
            id: 'rust-collections:3',
            type: 'select',
            question: 'What is different between `a` and `b` here?',
            code: `let v = vec![1, 2, 3];
let a: Vec<i32> = v.iter().map(|x| x * 2).collect();
let b: Vec<i32> = v.into_iter().map(|x| x * 2).collect();`,
            options: [
              { id: 'a', text: 'b fails to compile.' },
              { id: 'b', text: 'a consumes v; b borrows it.' },
              { id: 'c', text: 'a borrows v; b consumes it, so v cannot be used afterwards.' },
              { id: 'd', text: 'They produce different values.' },
            ],
            correctOption: 'c',
            explanation:
              'iter yields &i32 and leaves v usable, while into_iter yields owned i32 and moves the vector.',
          },
          {
            id: 'rust-collections:4',
            type: 'assist',
            question: 'When do you choose `BTreeMap` over `HashMap`?',
            options: [
              { id: 'a', text: 'When you need average O(1) lookup.' },
              { id: 'b', text: 'When the keys are not comparable.' },
              { id: 'c', text: 'When you never read the map.' },
              { id: 'd', text: 'When you need sorted iteration or range queries over ordered keys.' },
            ],
            correctOption: 'd',
            explanation:
              'BTreeMap keeps keys ordered at O(log n) cost, while HashMap is faster on average but unordered.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-traits',
    title: 'Rust Traits & generics',
    description: 'Structs, traits and trait objects.',
    color: '#ff9600',
    lessons: [
      {
        id: 'rust-traits',
        title: 'Traits, generics & trait objects',
        challenges: [
          {
            id: 'rust-traits:1',
            type: 'select',
            question: 'Why does `bump` take `&mut self` while `get` takes `&self`?',
            code: `struct Counter { n: u32 }

impl Counter {
    fn get(&self) -> u32 { self.n }
    fn bump(&mut self) { self.n += 1; }
}`,
            options: [
              { id: 'a', text: 'bump changes the struct, so it needs exclusive access; get only reads.' },
              { id: 'b', text: 'get is static and bump is not.' },
              { id: 'c', text: '&self is faster than &mut self.' },
              { id: 'd', text: 'bump would compile with &self too.' },
            ],
            correctOption: 'a',
            explanation:
              '&mut self guarantees no other borrows during the mutation, while &self is enough for reading.',
          },
          {
            id: 'rust-traits:2',
            type: 'assist',
            question: 'Rust has no class inheritance. How do you share behavior between types?',
            options: [
              { id: 'a', text: 'Copy the methods into each struct.' },
              { id: 'b', text: 'Define a trait and implement it for each type; use generics or dyn for polymorphism.' },
              { id: 'c', text: 'Use a union.' },
              { id: 'd', text: 'Traits can only have one implementor.' },
            ],
            correctOption: 'b',
            explanation:
              'Traits describe capabilities and implementations provide them; default methods share code without a hierarchy.',
          },
          {
            id: 'rust-traits:3',
            type: 'select',
            question: 'What does `dyn Shape` in the slice provide?',
            code: `trait Shape { fn area(&self) -> f64; }
fn total(shapes: &[Box<dyn Shape>]) -> f64 {
    shapes.iter().map(|s| s.area()).sum()
}`,
            options: [
              { id: 'a', text: 'Compile-time monomorphization only.' },
              { id: 'b', text: 'Ownership of all shapes.' },
              { id: 'c', text: 'Runtime polymorphism: each element may be a different Shape implementor.' },
              { id: 'd', text: 'It forbids trait objects.' },
            ],
            correctOption: 'c',
            explanation:
              'Box<dyn Shape> is a fat pointer (data plus vtable), so area dispatches at runtime; generics would monomorphize instead.',
          },
          {
            id: 'rust-traits:4',
            type: 'assist',
            question:
              'You want a Logger type that also writes to a File. Which Rust approach best matches "composition over inheritance"?',
            options: [
              { id: 'a', text: 'Make Logger extend File with inheritance.' },
              { id: 'b', text: 'Duplicate the File methods on Logger.' },
              { id: 'c', text: 'Use unsafe casts between them.' },
              { id: 'd', text: 'Give Logger a field holding something that implements a Write trait.' },
            ],
            correctOption: 'd',
            explanation:
              'A field plus a trait bound composes capabilities and keeps the API stable; Rust has no implementation inheritance anyway.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-functional',
    title: 'Rust Functional',
    description: 'Closures, iterators and pattern matching.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'rust-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'rust-functional:1',
            type: 'select',
            question: 'What is `out`?',
            code: `let v = vec![1, 2, 3, 4, 5];
let out: Vec<i32> = v.iter()
    .filter(|x| *x % 2 == 1)
    .map(|x| x * x)
    .collect();`,
            options: [
              { id: 'a', text: '[1, 9, 25]' },
              { id: 'b', text: '[1, 4, 9, 16, 25]' },
              { id: 'c', text: '[2, 4]' },
              { id: 'd', text: '[1, 3, 5]' },
            ],
            correctOption: 'a',
            explanation:
              'filter keeps the odd values 1, 3 and 5, and map squares them.',
          },
          {
            id: 'rust-functional:2',
            type: 'assist',
            question: 'When must a closure take ownership of a captured value (use `move`)?',
            options: [
              { id: 'a', text: 'Always: closures never borrow.' },
              { id: 'b', text: 'Only when the value is Copy.' },
              { id: 'c', text: 'When it outlives the borrowed variable, for example a thread or a stored callback.' },
              { id: 'd', text: 'When it needs to be faster.' },
            ],
            correctOption: 'c',
            explanation:
              'move transfers the captured values into the closure so it holds no dangling references; spawned threads require it.',
          },
          {
            id: 'rust-functional:3',
            type: 'select',
            question: 'What is `total`?',
            code: `let total = (1..=4).fold(1, |acc, x| acc * x);`,
            options: [
              { id: 'a', text: '10' },
              { id: 'b', text: '24' },
              { id: 'c', text: '4' },
              { id: 'd', text: '1' },
            ],
            correctOption: 'b',
            explanation:
              'fold starts at 1 and multiplies by 1, 2, 3 and 4, giving 4! = 24.',
          },
          {
            id: 'rust-functional:4',
            type: 'assist',
            question: 'What does matching on an enum with data give you over a chain of ifs?',
            options: [
              { id: 'a', text: 'It runs faster in all cases.' },
              { id: 'b', text: 'It allows mutation of immutable values.' },
              { id: 'c', text: 'It removes the need for types.' },
              { id: 'd', text: 'The compiler checks every variant is handled, and binds the payload in each arm.' },
            ],
            correctOption: 'd',
            explanation:
              'Exhaustive match arms destructure variants while the payload types are checked at compile time.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-concurrency',
    title: 'Rust Concurrency',
    description: 'Threads, channels, Send/Sync and async.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'rust-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'rust-concurrency:1',
            type: 'select',
            question: 'Why `Arc<Mutex<i32>>` instead of `Rc<Mutex<i32>>` here?',
            code: `let counter = Arc::new(Mutex::new(0));
for _ in 0..4 {
    let c = Arc::clone(&counter);
    thread::spawn(move || {
        *c.lock().unwrap() += 1;
    });
}`,
            options: [
              { id: 'a', text: 'Mutex requires Rc.' },
              { id: 'b', text: 'Arc makes the data immutable.' },
              { id: 'c', text: 'Arc is thread-safe for shared ownership; Rc is not Send.' },
              { id: 'd', text: 'Rc cannot be cloned.' },
            ],
            correctOption: 'c',
            explanation:
              'Arc uses an atomic reference count that is safe across threads, while the non-atomic count in Rc would race.',
          },
          {
            id: 'rust-concurrency:2',
            type: 'assist',
            question: 'What do the `Send` and `Sync` marker traits mean?',
            options: [
              { id: 'a', text: 'Send: the type is copyable; Sync: it is sorted.' },
              { id: 'b', text: 'Send: ownership can move to another thread; Sync: &T can be shared across threads.' },
              { id: 'c', text: 'They are implemented for all types.' },
              { id: 'd', text: 'They enable async only.' },
            ],
            correctOption: 'b',
            explanation:
              'They encode thread safety at compile time; Rc is neither, and Mutex<T> is Sync when T is Send.',
          },
          {
            id: 'rust-concurrency:3',
            type: 'select',
            question: 'What does this program print?',
            code: `let (tx, rx) = mpsc::channel();
thread::spawn(move || tx.send(42).unwrap());
println!("{}", rx.recv().unwrap());`,
            options: [
              { id: 'a', text: '0' },
              { id: 'b', text: 'It panics because tx moved.' },
              { id: 'c', text: 'It blocks forever.' },
              { id: 'd', text: '42' },
            ],
            correctOption: 'd',
            explanation:
              'The sender moves into the thread and sends 42; recv blocks until the message arrives, then prints it.',
          },
          {
            id: 'rust-concurrency:4',
            type: 'assist',
            question: 'In async Rust, what does `.await` do at an await point?',
            options: [
              { id: 'a', text: 'If the future is not ready, it yields control to the executor so other tasks can run.' },
              { id: 'b', text: 'It blocks the OS thread until completion.' },
              { id: 'c', text: 'It spawns a new thread.' },
              { id: 'd', text: 'It makes the future synchronous.' },
            ],
            correctOption: 'a',
            explanation:
              'Futures are polled by an executor; awaiting suspends the task until the future is ready, giving cooperative concurrency.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-machine-coding',
    title: 'Rust Machine coding',
    description: 'Designing small systems in safe Rust.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'rust-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'rust-machine-coding:1',
            type: 'assist',
            question: 'For an LRU cache in Rust with O(1) get and put, which design fits best?',
            options: [
              { id: 'a', text: 'A HashMap from key to index plus a doubly linked list of entries (or an ordered-map crate).' },
              { id: 'b', text: 'A Vec scanned on every access.' },
              { id: 'c', text: 'A BTreeMap keyed by value.' },
              { id: 'd', text: 'A channel per key.' },
            ],
            correctOption: 'a',
            explanation:
              'The map gives O(1) location while the list gives O(1) move-to-front and tail eviction.',
          },
          {
            id: 'rust-machine-coding:2',
            type: 'select',
            question: 'What behavior does this snippet implement?',
            code: `let mut last = Instant::now();
let debounce = Duration::from_millis(300);
if now.duration_since(last) >= debounce {
    run();
    last = now;
}`,
            options: [
              { id: 'a', text: 'Trailing debounce: run 300 ms after the last call.' },
              { id: 'b', text: 'Leading-edge throttle: run at most once per 300 ms window.' },
              { id: 'c', text: 'Retry with backoff.' },
              { id: 'd', text: 'A token-bucket rate limiter.' },
            ],
            correctOption: 'b',
            explanation:
              'It runs immediately when the window has elapsed and then resets the clock; a true debounce would delay the run until calls stop.',
          },
          {
            id: 'rust-machine-coding:3',
            type: 'select',
            question: 'What does this retry loop do between attempts?',
            code: `let mut delay = Duration::from_millis(100);
for _ in 0..max {
    if let Ok(v) = fetch() { return Ok(v); }
    thread::sleep(delay);
    delay = (delay * 2).min(cap);
}`,
            options: [
              { id: 'a', text: 'Sleeps a fixed 100 ms.' },
              { id: 'b', text: 'Adds random jitter.' },
              { id: 'c', text: 'Sleeps with exponential backoff capped at cap.' },
              { id: 'd', text: 'Retries forever.' },
            ],
            correctOption: 'c',
            explanation:
              'Every failure doubles the delay until min clamps it, and the loop is bounded by max attempts.',
          },
          {
            id: 'rust-machine-coding:4',
            type: 'assist',
            question:
              'A thread-safe pub/sub broker stores subscribers as `HashMap<String, Vec<Box<dyn Fn(&Event) + Send>>>` behind a Mutex. Why is `Send` in the bound?',
            options: [
              { id: 'a', text: 'It makes the closure faster.' },
              { id: 'b', text: 'It allows the closure to return a value.' },
              { id: 'c', text: 'It makes the map sorted.' },
              { id: 'd', text: 'Handlers may run on another thread, so their captured state must be safe to move across threads.' },
            ],
            correctOption: 'd',
            explanation:
              'Mutex<T> is only Sync when T is Send, so callbacks invoked from other threads must have Send captures.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-strings',
    title: 'Rust Strings & text',
    description:
      'Rust strings are UTF-8: String owns a growable buffer and &str borrows a slice, indexed by bytes.',
    color: '#ffc800',
    lessons: [
      {
        id: 'rust-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'rust-strings:1',
            type: 'assist',
            question: 'How is a Rust `String` stored and indexed?',
            options: [
              { id: 'a', text: 'As UTF-16 code units, indexed by code unit' },
              {
                id: 'b',
                text: 'As UTF-8 bytes; len() is bytes while chars() yields Unicode scalar values',
              },
              { id: 'c', text: 'As a linked list of char values' },
              { id: 'd', text: 'As an immutable array of grapheme clusters' },
            ],
            correctOption: 'b',
            explanation:
              'String is a growable UTF-8 buffer and &str a borrowed slice; char is a Unicode scalar value, and grapheme clusters need the external unicode-segmentation crate.',
          },
          {
            id: 'rust-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `let s = "  Hello, Rust  ";
let out: String = s.trim()
    .split(", ")
    .collect::<Vec<_>>()
    .join("-");
println!("{out}");`,
            options: [
              { id: 'a', text: 'Hello-Rust', mono: true },
              { id: 'b', text: 'Hello, Rust', mono: true },
              { id: 'c', text: '  Hello-Rust  ', mono: true },
              { id: 'd', text: '["Hello", "Rust"]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`trim` drops the surrounding spaces, `split` yields &str pieces, and `join` concatenates them with the separator into a new String.',
          },
          {
            id: 'rust-strings:3',
            type: 'assist',
            question: 'What does `format!("{:05.1}|{:<4}|", 3.14159, "ab")` produce?',
            options: [
              { id: 'a', text: '003.1|ab  |', mono: true },
              { id: 'b', text: '3.14159|ab|', mono: true },
              { id: 'c', text: '003.14|  ab|', mono: true },
              { id: 'd', text: '3.1|ab|', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`{:05.1}` rounds to one decimal and zero-pads to width 5, while `{:<4}` left-aligns "ab" in width 4; named arguments like {name} are the readable alternative.',
          },
          {
            id: 'rust-strings:4',
            type: 'select',
            question: 'What happens when this runs?',
            code: `let s = "héllo";
println!("{} {}", s.len(), &s[1..2]);`,
            options: [
              { id: 'a', text: 'It prints 6 and h', mono: true },
              { id: 'b', text: 'It prints 5 and é', mono: true },
              {
                id: 'c',
                text: 'It panics: 1..2 cuts into the two-byte é, and len is 6 bytes',
                mono: true,
              },
              { id: 'd', text: 'It fails to compile: strings cannot be indexed', mono: true },
            ],
            correctOption: 'c',
            explanation:
              '`len` counts UTF-8 bytes, and a range must land on char boundaries; `s.get(1..2)` returns None instead of panicking, and `chars()` walks whole scalars.',
          },
        ],
      },
    ],
  },
  {
    id: 'rust-stdlib',
    title: 'Rust Standard library',
    description:
      'The std collections, math, I/O, time and sorting helpers, plus the crates that cover JSON, regex and randomness.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'rust-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'rust-collections-framework:1',
            type: 'assist',
            question: 'Which Rust type gives O(1) average membership tests for unique values?',
            options: [
              { id: 'a', text: 'Vec<T>' },
              { id: 'b', text: 'HashSet<T>' },
              { id: 'c', text: 'BTreeMap<K, V>' },
              { id: 'd', text: 'VecDeque<T>' },
            ],
            correctOption: 'b',
            explanation:
              'HashSet is a HashMap with unit values, so contains is a hash lookup; Vec scans linearly and BTreeMap/BTreeSet give O(log n) ordered access.',
          },
          {
            id: 'rust-collections-framework:2',
            type: 'assist',
            question:
              'What is the average and worst-case cost of `m.get("a")` on a `HashMap<&str, i32>`?',
            options: [
              { id: 'a', text: 'O(1) average, O(n) worst case', mono: true },
              { id: 'b', text: 'O(log n) always', mono: true },
              { id: 'c', text: 'O(n) average', mono: true },
              { id: 'd', text: 'O(n log n)', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Hashing the key gives expected O(1) lookup, but all keys landing in one bucket degrade it to O(n); BTreeMap guarantees O(log n) instead.',
          },
          {
            id: 'rust-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `use std::collections::VecDeque;
let mut q: VecDeque<i32> = VecDeque::new();
q.push_back(1);
q.push_back(2);
q.push_front(0);
let mut out = Vec::new();
while let Some(x) = q.pop_front() {
    out.push(x * 2);
}
println!("{out:?}");`,
            options: [
              { id: 'a', text: '[0, 2, 4]', mono: true },
              { id: 'b', text: '[2, 4, 0]', mono: true },
              { id: 'c', text: '[2, 4]', mono: true },
              { id: 'd', text: '[0, 1, 2]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`VecDeque` is a ring buffer: push_front puts 0 at the head, and pop_front drains 0, 1, 2 in FIFO order, doubled to [0, 2, 4].',
          },
          {
            id: 'rust-collections-framework:4',
            type: 'select',
            question: 'Why does this fail to compile?',
            code: `let mut v = vec![1, 2, 3];
for x in &v {
    v.push(*x);
}`,
            options: [
              { id: 'a', text: 'push takes &mut v while the loop holds a shared borrow of v' },
              { id: 'b', text: 'x is moved out of the vector' },
              { id: 'c', text: 'Vec cannot grow' },
              { id: 'd', text: 'The loop must use into_iter' },
            ],
            correctOption: 'a',
            explanation:
              'You cannot mutate a collection while iterating over a borrow of it; collect the new items and extend after the loop.',
          },
        ],
      },
      {
        id: 'rust-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'rust-stdlib-tour:1',
            type: 'assist',
            question: 'What does `(2_i32.pow(10), 16_f64.sqrt(), (-5_i32).abs())` evaluate to?',
            options: [
              { id: 'a', text: '(1024, 4.0, 5)', mono: true },
              { id: 'b', text: '(20, 4, 5)', mono: true },
              { id: 'c', text: '(1024, 8.0, -5)', mono: true },
              { id: 'd', text: '(100, 4.0, 5)', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`pow` is exact integer exponentiation (2^10 = 1024), `f64::sqrt` of 16 is 4.0, and `abs` drops the sign; `std::cmp::{min, max}` cover comparisons.',
          },
          {
            id: 'rust-stdlib-tour:2',
            type: 'select',
            question: 'What does this print when stdin is `a\\nb\\nc\\n`?',
            code: `use std::io::Read;
let mut input = String::new();
std::io::stdin().read_to_string(&mut input).unwrap();
println!("{}", input.lines().count());`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: 'a b c', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`read_to_string` consumes all of stdin and `lines()` splits on newlines without a trailing empty item, so three lines count 3.',
          },
          {
            id: 'rust-stdlib-tour:3',
            type: 'assist',
            question: 'Which of these is in Rust\'s standard library?',
            options: [
              { id: 'a', text: 'serde_json::Value' },
              { id: 'b', text: 'std::time::Instant' },
              { id: 'c', text: 'regex::Regex' },
              { id: 'd', text: 'rand::thread_rng' },
            ],
            correctOption: 'b',
            explanation:
              'std covers time (Instant, SystemTime, Duration), but JSON (serde_json), regex and random numbers come from separate crates.',
          },
          {
            id: 'rust-stdlib-tour:4',
            type: 'select',
            question: 'What does this print?',
            code: `let mut words = vec!["bb", "a", "ccc", "dd"];
words.sort_by_key(|w| (w.len(), *w));
println!("{words:?}");`,
            options: [
              { id: 'a', text: '["a", "bb", "dd", "ccc"]', mono: true },
              { id: 'b', text: '["bb", "dd", "a", "ccc"]', mono: true },
              { id: 'c', text: '["ccc", "bb", "dd", "a"]', mono: true },
              { id: 'd', text: '["a", "bb", "ccc", "dd"]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`sort_by_key` is stable and orders by the tuple: length first, then the string itself, so equal-length words come out alphabetically.',
          },
        ],
      },
    ],
  },
];
