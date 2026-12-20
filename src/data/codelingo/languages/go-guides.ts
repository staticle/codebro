/**
 * Curated lesson guides for the Go CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson with an overview card, then one card per concept in
 * plain language with a small Go sample. The lesson's multiple-choice
 * exercises then check them. Content is static and client-side, like the
 * exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const GO_GUIDES: Record<string, CodeLingoGuide> = {
  'go-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where Go runs, how its type system works, and the runtime ideas - goroutines and garbage collection - that shape every Go program. The rest of the course builds on these.`,
    },
    {
      title: 'Compiled to a native binary',
      body: `Go is compiled ahead of time into a standalone executable, so running a program needs no interpreter or virtual machine - just the operating system. That single binary is why Go is common for servers, command-line tools and cloud infrastructure. The same source can also target WebAssembly for the browser.`,
      code: `// go build -o app .  -> one binary
package main
func main() { fmt.Println("hi") }`,
    },
    {
      title: 'Statically and strongly typed',
      body: `Static typing means the compiler knows the type of every expression before the program runs, and it rejects mismatches instead of converting them. Go is also strongly typed: there are no implicit conversions, so an int never silently becomes a float64. Inference with := still produces a static type - it only saves you from writing it.`,
      code: `n := 1   // n is int
f := 1.5 // f is float64
// n + f  // compile error: mismatched types`,
    },
    {
      title: 'Goroutines are cheap threads',
      body: `A goroutine is a function the Go runtime runs concurrently - a lightweight thread that starts with a tiny stack and grows as needed. The runtime multiplexes thousands of them onto a handful of OS threads, so starting one with go f() is far cheaper than spawning a thread.`,
      code: `for i := 1; i <= 3; i++ {
    go worker(i) // all three run concurrently
}`,
    },
    {
      title: 'The garbage collector frees memory',
      body: `Go manages memory automatically: a garbage collector - a runtime component that finds unreachable values - reclaims heap memory, so you rarely free anything yourself. You still decide when to allocate, but you never track ownership by hand.`,
      code: `p := &Point{X: 1, Y: 2}
// p is reclaimed once nothing refers to it`,
    },
    {
      title: 'Interfaces are implicit',
      body: `A type satisfies an interface simply by having the required methods - there is no implements keyword. This lets you define an interface where you consume a value, even for types you did not write.`,
      code: `type Speaker interface{ Speak() string }
type Dog struct{}
func (Dog) Speak() string { return "woof" }
var s Speaker = Dog{} // Dog implements Speaker`,
    },
  ],
  'go-basics': [
    {
      title: 'In this lesson',
      body: `Declarations and the zero value are the two ideas behind almost every Go line. These cards show what an unset variable holds, how assignment evaluates, and when := is allowed.`,
    },
    {
      title: 'Every type has a zero value',
      body: `Declared but unset values are usable immediately: 0 for numbers, "" for strings, false for bools, and nil for pointers, slices, maps, channels, funcs and interfaces. A struct zeroes each of its fields in turn, recursively. That is why Go code rarely needs a constructor just to initialize memory.`,
      code: `var n int     // 0
var s string  // ""
var p *int    // nil
var pt Point  // Point{0, 0}`,
    },
    {
      title: 'Multiple assignment evaluates the right side first',
      body: `In y, x = x, y both right-hand values are computed before either variable is written, which is exactly what makes the line a swap. The same rule applies to := and to assigning several function results at once.`,
      code: `x, y := 10, 0
y, x = x, y
fmt.Println(x, y) // 0 10`,
    },
    {
      title: 'Integer division truncates',
      body: `When both operands are integers, / produces an integer and drops the fraction toward zero: 7 / 2 is 3, not 3.5. Make one side a float when you need the exact quotient.`,
      code: `fmt.Println(7 / 2)   // 3
fmt.Println(7 / 2.0) // 3.5
fmt.Println(-7 / 2)  // -3: truncates toward zero`,
    },
    {
      title: ':= declares inside functions',
      body: `Short declaration := creates a variable whose type is inferred from the right side, and it works only inside function bodies. It requires at least one new name on the left, so m, err := f() is legal even when err already exists - m is the new one.`,
      code: `n := 10
m, err := f() // ok: m and err are new
n, err = f()  // plain assignment
n, err := f() // compile error: no new variable`,
    },
    {
      title: 'var and = are not :=',
      body: `var declares a name, at package level or inside a function, while = only assigns to something already declared. Use var for globals and zero-value declarations, := for locals, and = when the names exist.`,
      code: `var total int // declares, zero value
total = 10    // assigns
total := 20   // compile error: no new name`,
    },
  ],
  'go-fundamentals-values': [
    {
      title: 'In this lesson',
      body: `Equality looks simple until slices, interfaces and pointers get involved. These cards cover what == actually compares in Go, and when it refuses to compile or panics at runtime.`,
    },
    {
      title: '== compares the values of comparable types',
      body: `For numbers, strings, booleans, pointers, channels, interfaces, arrays and structs, == compares values - structs field by field and arrays element by element. Two structs are equal when every field is equal, not when they are the same variable.`,
      code: `type P struct{ X, Y int }
fmt.Println(P{1, 2} == P{1, 2}) // true`,
    },
    {
      title: 'Slices, maps and funcs are not comparable',
      body: `These three types can only be compared with nil, because there is no obvious definition of equality for them - same elements? same backing array? Comparing two slices is a compile error, not false.`,
      code: `a, b := []int{1}, []int{1}
// fmt.Println(a == b) // compile error
fmt.Println(a == nil)  // false: allowed`,
    },
    {
      title: 'Interface equality can panic',
      body: `An interface comparison first compares the dynamic type - the concrete type stored inside - and then the value. If that value is uncomparable, such as a slice stored in any, the comparison compiles but panics at runtime.`,
      code: `var a any = []int{1}
var b any = []int{1}
fmt.Println(a == b) // panic: uncomparable type []int`,
    },
    {
      title: 'Pointers compare addresses',
      body: `== on pointers asks whether they point to the same memory, not whether the pointed-to values are equal. Dereference both sides, *a == *b, to compare the values instead.`,
      code: `a, b := &P{1, 2}, &P{1, 2}
fmt.Println(a == b, *a == *b) // false true`,
    },
  ],
  'go-fundamentals-slices': [
    {
      title: 'In this lesson',
      body: `Arrays and slices look alike but behave completely differently on assignment. These cards separate them, then cover the length, capacity and aliasing rules that make slices subtle.`,
    },
    {
      title: 'Arrays are values',
      body: `An array such as [3]int has a fixed length that is part of its type, and assigning it copies every element. That is why arrays are rarely passed around: a function receives a full copy unless you pass a pointer.`,
      code: `a := [3]int{1, 2, 3}
b := a
b[0] = 99
fmt.Println(a[0]) // 1: a was copied`,
    },
    {
      title: 'A slice is a header: pointer, len, cap',
      body: `A slice is a descriptor - a pointer to a backing array, a length (the elements you can use) and a capacity (how far the view can extend). Copying a slice copies the descriptor, so both copies share the same array.`,
      code: `s := []int{1, 2, 3}
fmt.Println(len(s), cap(s)) // 3 3`,
    },
    {
      title: 'append may reuse the backing array',
      body: `If spare capacity remains, append writes into the shared array and the old and new slices alias. When capacity is exhausted it allocates a new array and copies, and the slices separate - the reason an append result should always be assigned back.`,
      code: `a := make([]int, 3, 4)
b := append(a, 1)
b[0] = 9
fmt.Println(a[0]) // 9: same array`,
    },
    {
      title: 'You can reslice up to capacity',
      body: `The high bound in s[:n] may go up to the slice's capacity, not just its length, which extends a view without allocating. Elements beyond the length are whatever the backing array holds - often stale data, so zero them when that matters.`,
      code: `s := make([]int, 2, 5)
t := s[:4]
fmt.Println(len(t), cap(t)) // 4 5`,
    },
  ],
  'go-primitive-types': [
    {
      title: 'In this lesson',
      body: `Go's basic types are few but precise: aliases, platform-dependent widths and silent overflow. Knowing them explains most surprises when numbers change size or sign.`,
    },
    {
      title: 'byte and rune are aliases',
      body: `byte is another name for uint8 - one raw byte - and rune is another name for int32 - one Unicode code point, the numeric value of a character. They are aliases, not distinct types, so a byte and a uint8 are interchangeable without conversion.`,
      code: `fmt.Println(rune('a'), byte(97)) // 97 97
var b byte = 255                 // same as uint8`,
    },
    {
      title: 'int is the platform word',
      body: `int is one machine word: 64 bits on a 64-bit platform, 32 on a 32-bit one. Use it for ordinary counting and indexing, but switch to int32 or int64 when the width must be fixed - for file formats, hashing or portability.`,
      code: `var n int       // 64 bits on most machines
var fixed int64 // always 64 bits`,
    },
    {
      title: 'Overflow wraps silently',
      body: `Fixed-width integers wrap around: the bit pattern rolls over like an odometer, so one more than the maximum int8 (127) is -128. This is two's complement arithmetic, and it never panics or errors. Go also never widens a type implicitly to avoid it, so check bounds yourself when they matter.`,
      code: `var x int8 = 127
x++ // -128
fmt.Println(x)`,
    },
    {
      title: 'Composite types are built from others',
      body: `Composite types are assembled from other types: arrays, slices, maps, structs, pointers, functions, interfaces and channels. The basic types - int, string, bool, the floats - are the leaves, and almost every real program is a tree of composites.`,
      code: `type Point struct{ X, Y int }
var xs []Point       // slice of structs
var m map[string]int // map keyed by string`,
    },
  ],
  'go-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Go has no public or private keywords: visibility comes from names, packages and directory layout. These cards show exactly who can see what, because getting it wrong changes your package's API.`,
    },
    {
      title: 'Capitalization is the access modifier',
      body: `An identifier starting with an uppercase letter is exported - visible to other packages that import this one. A lowercase name is unexported and stays inside the declaring package. No keyword is involved, so Counter and counter are as different as public and private.`,
      code: `type Counter struct{ n int } // Counter exported, n private
func New() *Counter          { return &Counter{} }`,
    },
    {
      title: 'Unexported fields are package-only',
      body: `A lowercase struct field is visible anywhere in its own package, but code in other packages sees only the exported fields. It is a common pattern to keep state private and expose it through methods instead.`,
      code: `type Counter struct{ n int }
func (c *Counter) Inc() { c.n++ } // the only way in`,
    },
    {
      title: 'There are no visibility keywords',
      body: `Go has no public, private or protected: capitalization decides, and protected would make no sense without inheritance. The boundary is the package, not the class or the file.`,
      code: `func Exported() {}   // callers outside the package
func unexported() {} // this package only`,
    },
    {
      title: 'internal/ limits imports',
      body: `A package under an internal/ directory can be imported only by code rooted at its parent directory, and the go tool enforces it. That makes it a real boundary for implementation details, not just a naming convention.`,
      code: `// module/internal/cache is importable only inside module/
import "example.com/app/internal/cache"`,
    },
  ],
  'go-control': [
    {
      title: 'In this lesson',
      body: `Go's control flow is deliberately small - one loop, no implicit fallthrough, and errors as ordinary values. These cards cover the details that change what actually runs.`,
    },
    {
      title: 'defer runs at return, last in first out',
      body: `A defer statement registers a call to run when the surrounding function returns, and registered calls run in reverse order - last in, first out (LIFO). That makes defer ideal for cleanup such as closing a file after opening it.`,
      code: `f, _ := os.Open("in.txt")
defer f.Close() // runs at return
for i := 0; i < 3; i++ {
    defer fmt.Println(i) // prints 2, 1, 0
}`,
    },
    {
      title: 'if can start with a short statement',
      body: `if v, err := f(); err != nil declares v and err before the condition, scoped to the if and its else branches. It keeps an error check tight and stops the temporary from leaking into the rest of the function.`,
      code: `if n, err := strconv.Atoi("42"); err == nil {
    fmt.Println(n) // 42
}`,
    },
    {
      title: 'switch does not fall through',
      body: `Unlike C, each switch case ends on its own, so only one body runs by default. An explicit fallthrough keyword continues into the next case body regardless of its condition.`,
      code: `switch n {
case 2:
    fmt.Print("two")
    fallthrough
case 3:
    fmt.Print("three") // "twothree" when n == 2
}`,
    },
    {
      title: 'for is the only loop',
      body: `Go has just one loop keyword, for, in three shapes: the classic three-part form, a condition-only form that behaves like while, and for {} for an infinite loop. range adapts it to slices, maps, strings and channels.`,
      code: `for i := 0; i < 3; i++ {} // classic
for n > 0 { n-- }        // while
for {}                   // forever`,
    },
    {
      title: 'Errors are returned values',
      body: `An idiomatic Go function reports an expected failure with an error result, usually last, and the caller checks if err != nil. error is a built-in interface with a single Error() string method. panic is reserved for unrecoverable bugs, not ordinary failures.`,
      code: `n, err := strconv.Atoi("x")
if err != nil {
    log.Fatal(err)
}`,
    },
  ],
  'go-collections': [
    {
      title: 'In this lesson',
      body: `Slices, maps and strings are the workhorses of Go data, and each has a sharp edge around sharing or missing values. These cards make those edges explicit.`,
    },
    {
      title: 'A slice is a view over an array',
      body: `A slice is a small descriptor - a pointer to an array, a length and a capacity - not the data itself. Slicing copies the descriptor, so two slices can point into the same backing array and a write through one is visible through the other.`,
      code: `a := []int{1, 2, 3}
b := a[1:]
b[0] = 99
fmt.Println(a[1]) // 99`,
    },
    {
      title: 'append may allocate a new array',
      body: `While a slice has spare capacity, append writes into the shared backing array and can overwrite neighbors that other slices still see. Once capacity is exhausted, append allocates a bigger array and copies, so the old and new slices stop aliasing.`,
      code: `a := []int{1, 2, 3}
b := a[:2]
b = append(b, 9) // spare capacity: a[2] becomes 9`,
    },
    {
      title: 'A map with struct{} is a set',
      body: `Go has no set type, so the idiom is map[T]struct{} with presence as membership. Lookup is average O(1) - constant time, hashing the key - and the empty struct value occupies no memory per element.`,
      code: `seen := map[string]struct{}{}
seen["a"] = struct{}{}
_, ok := seen["a"] // true`,
    },
    {
      title: 'A missing key reads as the zero value',
      body: `Indexing a map never panics: a missing key returns the value type's zero value. The comma-ok form v, ok := m[k] tells you whether the key was really present, which matters when the zero value is a legitimate value.`,
      code: `m := map[string]int{"a": 1}
v, ok := m["b"]
fmt.Println(v, ok) // 0 false`,
    },
    {
      title: 'Map iteration order is randomized',
      body: `Ranging over a map deliberately varies the order between runs, so never rely on it. When order matters, collect the keys and sort them first.`,
      code: `keys := make([]string, 0, len(m))
for k := range m { keys = append(keys, k) }
sort.Strings(keys)`,
    },
  ],
  'go-types': [
    {
      title: 'In this lesson',
      body: `Go builds behavior from structs, methods, embedding and interfaces instead of classes. These cards show how the pieces compose - and where the resemblance to inheritance ends.`,
    },
    {
      title: 'Interfaces are satisfied implicitly',
      body: `A type implements an interface by defining its methods - nothing is declared and there is no implements keyword. That is why a type can satisfy an interface its author never heard of, and why an interface can live in the package that consumes it.`,
      code: `type Speaker interface{ Speak() string }
type Dog struct{}
func (Dog) Speak() string { return "woof" }
var s Speaker = Dog{}`,
    },
    {
      title: 'A value receiver gets a copy',
      body: `A method with a value receiver, func (c Counter), receives a copy of the value, so changes it makes are lost when it returns. Use one when the method only reads, or when the type is small and immutable.`,
      code: `type Counter struct{ n int }
func (c Counter) Reset() { c.n = 0 } // caller unchanged`,
    },
    {
      title: 'A pointer receiver mutates the original',
      body: `A pointer receiver, func (c *Counter), receives the address, so it edits the caller's value. Calling a pointer method on an addressable variable is shorthand for (&c).Inc() - Go takes the address automatically.`,
      code: `func (c *Counter) Inc() { c.n++ }
c := Counter{}
c.Inc() // (&c).Inc()`,
    },
    {
      title: 'Embedding promotes methods',
      body: `Embedding a type as an unnamed field promotes its fields and methods to the outer type, so the outer type can call them directly. It is Go's way to reuse behavior without a class hierarchy.`,
      code: `type Logger struct{}
func (Logger) Log() { fmt.Println("log") }
type Service struct{ Logger }
Service{}.Log() // prints log`,
    },
    {
      title: 'Embedding is composition, not inheritance',
      body: `The outer type gains the inner type's behavior, but there is no virtual dispatch - no lookup that picks an override at runtime. The embedded value is an ordinary field that was flattened, so an outer method with the same name simply shadows the promoted one.`,
      code: `type Service struct{ Logger }
func (Service) Name() string { return "service" }`,
    },
  ],
  'go-functional': [
    {
      title: 'In this lesson',
      body: `Go is not a functional language, but functions are ordinary values, which is enough for callbacks, closures and small generic helpers. These cards show what that buys you.`,
    },
    {
      title: 'Functions are values',
      body: `A function type such as func(int) int is a value: store it in a variable, pass it as an argument, return it from another function. That single fact enables callbacks, closures and middleware.`,
      code: `double := func(n int) int { return n * 2 }
var f func(int) int = double
fmt.Println(f(3)) // 6`,
    },
    {
      title: 'Closures capture variables',
      body: `A function literal keeps access to variables in the scope where it was defined, even after that scope returns - that captured environment is a closure. Each call of the outer function creates a fresh capture, which is how closures hold private state.`,
      code: `add := func(a int) func(int) int {
    return func(b int) int { return a + b }
}
inc := add(1)
inc(10) // 11`,
    },
    {
      title: 'Higher-order functions take functions',
      body: `A higher-order function accepts or returns another function, so behavior becomes a parameter. apply below does not know what f does - it only knows its signature, which is the point.`,
      code: `apply := func(f func(int) int, n int) int { return f(n) }
apply(func(n int) int { return n * 2 }, 5) // 10`,
    },
    {
      title: 'Write map and filter yourself',
      body: `Go ships no built-in map, filter or reduce; idiomatic code uses plain loops, and since Go 1.18 small generic helpers are easy to write. Generics here means type parameters - [T, U any] - so one helper works for every element type.`,
      code: `func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs { out = append(out, f(x)) }
    return out
}`,
    },
  ],
  'go-concurrency': [
    {
      title: 'In this lesson',
      body: `Go's concurrency model is built into the language - goroutines, channels and context - and so are its failure modes. These cards cover how work runs in parallel and how to share state safely.`,
    },
    {
      title: 'go starts a goroutine',
      body: `A goroutine is a function running concurrently, scheduled by the Go runtime onto OS threads rather than owning a thread itself. go f() starts one and returns immediately, so the caller continues without waiting.`,
      code: `go func() { fmt.Println("runs concurrently") }()`,
    },
    {
      title: 'An unbuffered channel is a rendezvous',
      body: `A send on an unbuffered channel blocks until a receiver takes the value, and a receive blocks until something is sent. That meeting point - a rendezvous - also synchronizes the two goroutines, which is why a channel can replace a lock.`,
      code: `ch := make(chan int)
go func() { ch <- 1 + 1 }()
fmt.Println(<-ch) // 2`,
    },
    {
      title: 'A buffered channel decouples send and receive',
      body: `A buffered channel holds up to its capacity of values, so a send blocks only when the buffer is full and a receive only when it is empty. The buffer absorbs bursts, letting a fast sender get ahead of a slow receiver for a while.`,
      code: `ch := make(chan int, 2)
ch <- 1 // does not block
ch <- 2
// a third send would block until a receive`,
    },
    {
      title: 'close tells receivers to stop',
      body: `Closing a channel says no more values will be sent; it never blocks, and the sender should be the one to close it. range over a closed channel drains what is buffered and then stops, which is why close ends the loop.`,
      code: `close(ch)
for v := range ch { fmt.Print(v) } // drains, then exits`,
    },
    {
      title: 'Shared memory needs synchronization',
      body: `counter++ is a read-modify-write, not an atomic step, so concurrent goroutines can read the same old value and lose updates. Guard shared state with a mutex (sync.Mutex), atomics (sync/atomic), or pass ownership through channels - the race detector finds violations.`,
      code: `var mu sync.Mutex
mu.Lock()
counter++
mu.Unlock()`,
    },
    {
      title: 'context carries cancellation',
      body: `context.Context passes cancellation, a deadline and request-scoped values down a call chain. Functions select on ctx.Done() to stop early instead of finishing work nobody needs.`,
      code: `select {
case v := <-ch: use(v)
case <-ctx.Done(): return ctx.Err()
}`,
    },
  ],
  'go-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary Go pieces: a map plus a list, a timer, a mutex, a backoff loop. The cards focus on why each structure fits so you can rebuild them from first principles.`,
    },
    {
      title: 'An LRU cache is a map plus a list',
      body: `The map finds an entry in O(1) - constant time - and a doubly linked list moves it to the front in O(1); the tail is the least recently used entry to evict. container/list supplies the linked list, and the map stores its elements by key.`,
      code: `type entry struct{ k, v int }
cache := map[int]*list.Element{}
lru := list.New()`,
    },
    {
      title: 'Debounce restarts a timer',
      body: `On each call, stop the pending timer and start a new one, so the function runs once after calls stop for the delay. It suits search boxes and resize handlers, where only the final event matters - throttle, by contrast, allows one call per interval.`,
      code: `if t != nil { t.Stop() }
t = time.AfterFunc(d, f)`,
    },
    {
      title: 'Never hold a lock across a blocking call',
      body: `A channel send can block, and holding a lock while it does would stall every other publisher and subscriber. Copy the subscribers under the lock, release it, then send - the copy is safe because the slice header points at the same channels.`,
      code: `mu.RLock()
subs := slices.Clone(b.subs[topic])
mu.RUnlock()
for _, ch := range subs { ch <- msg }`,
    },
    {
      title: 'Backoff stops on cancellation or a permanent error',
      body: `Retrying a cancelled request or a non-retryable error wastes time and hides bugs, so check the context and classify the error before sleeping. Return a permanent error wrapped with %w so callers can inspect it with errors.Is.`,
      code: `if ctx.Err() != nil { return ctx.Err() }
if !retryable(err) { return err }
time.Sleep(backoff(attempt))`,
    },
  ],
  'go-strings': [
    {
      title: 'In this lesson',
      body: `Go strings look like text but behave like read-only byte slices, which is why editing and measuring them has surprises. These cards cover what a string is, how to count it, and how to build new ones.`,
    },
    {
      title: 'A string is an immutable byte slice',
      body: `A Go string is read-only bytes, conventionally UTF-8 (a variable-width encoding), stored as a pointer and a length. Because it is immutable, concatenation builds a new string, and repeated s += x in a loop copies everything every time - use a strings.Builder instead.`,
      code: `s := "héllo"
// s[0] = 'H' // compile error: strings are immutable`,
    },
    {
      title: 'len counts bytes; range decodes runes',
      body: `len(s) is the number of bytes and s[i] is a byte. range decodes UTF-8 into runes - Unicode code points - so a multi-byte character counts once there, which is why byte length and rune count differ.`,
      code: `s := "héllo"
fmt.Println(len(s), len([]rune(s))) // 6 5`,
    },
    {
      title: 'The strings package builds new strings',
      body: `strings.Split, Join, ReplaceAll and TrimSpace each return a new string rather than modifying the input. For many concatenations use strings.Builder, which grows a buffer instead of copying on every append.`,
      code: `parts := strings.Split("a,b,c", ",")
strings.Join(parts, "-")               // "a-b-c"
strings.ReplaceAll("banana", "a", "o") // "bonono"`,
    },
    {
      title: '%q shows a string as a quoted literal',
      body: `In fmt, %s prints raw text, %q quotes and escapes it like a Go literal so hidden characters show, and %c prints an integer as a rune. %v uses the default format for the value, which for a string is %s.`,
      code: `s := "a\\tb"
fmt.Printf("%q\\n", s) // "a\\tb"
fmt.Printf("%s\\n", s) // raw text`,
    },
  ],
  'go-collections-framework': [
    {
      title: 'In this lesson',
      body: `Go has no collections framework, so the language's built-in types are the framework - and choosing one is choosing a cost model. These cards cover the roles and the real performance of each.`,
    },
    {
      title: 'Slices, maps and struct{} fill the framework roles',
      body: `[]T is the dynamic list, map[K]V is the hash map, and map[K]struct{} is the usual set; container/list and container/heap cover special cases. There is no ArrayList or HashSet to import - the built-ins are the framework.`,
      code: `list := []int{1, 2}
m := map[string]int{}
set := map[string]struct{}{}`,
    },
    {
      title: 'Slice indexing is O(1), append amortized O(1)',
      body: `Indexing a slice is constant time. append is amortized O(1): every so often it must grow the backing array and copy everything, but that occasional cost spread over many cheap appends averages to a constant.`,
      code: `xs = append(xs, x) // amortized O(1)
x := xs[0]        // O(1)`,
    },
    {
      title: 'Map lookup is average O(1), not guaranteed',
      body: `A map hashes the key, so a lookup is O(1) on average - but hash collisions, when two keys land in the same bucket, can degrade it in the worst case. Treat it as fast, not as a hard guarantee.`,
      code: `v, ok := m[k] // average O(1)`,
    },
    {
      title: 'Search a sorted slice with sort.Search',
      body: `sort.SearchInts(xs, v) binary-searches a sorted slice and returns the index where v belongs, which equals its position when found. The generic sort.Search takes a predicate for other orderings.`,
      code: `xs := []int{10, 20, 30}
i := sort.SearchInts(xs, 20) // 1`,
    },
    {
      title: 'Only comparable types can be map keys',
      body: `Arrays, structs and pointers are comparable and can be keys; slices, maps and funcs are not, so map[[]int]string does not compile. The same rule decides whether a == b is legal at all.`,
      code: `m := map[[2]int]string{{1, 2}: "a"} // ok
// map[[]int]string                // compile error`,
    },
  ],
  'go-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few packages carry most day-to-day work - and each has a sharp edge worth knowing before it bites. These cards cover the ones you are most likely to reach for.`,
    },
    {
      title: 'Round, Trunc and Floor differ',
      body: `math.Round rounds to the nearest integer, with halves going away from zero; Trunc drops the fraction toward zero; Floor goes toward negative infinity. They agree on positives and differ on negatives, which is the usual source of off-by-one bugs.`,
      code: `math.Round(-2.5) // -3
math.Trunc(-2.5) // -2
math.Floor(-2.5) // -3`,
    },
    {
      title: 'Scanner reads line by line',
      body: `bufio.Scanner splits input into tokens - lines by default: Scan() is true for each token and false at the end. Check Err() afterwards to tell a normal end of file from a read error.`,
      code: `sc := bufio.NewScanner(os.Stdin)
for sc.Scan() { fmt.Println(sc.Text()) }`,
    },
    {
      title: 'time formats with a reference layout',
      body: `Go layouts are the reference time Mon Jan 2 15:04:05 MST 2006 written in the shape you want - not pattern letters. "2006-01-02" is year-month-day because those are the reference values in that order.`,
      code: `t := time.Date(2024, time.February, 29, 0, 0, 0, 0, time.UTC)
t.Format("2006-01-02") // "2024-02-29"`,
    },
    {
      title: 'regexp returns every match with -1',
      body: `FindAllString(s, -1) returns every match; a positive n caps how many, and FindString returns only the first. MustCompile panics on a bad pattern, which is fine for constants but not for user input - use Compile there.`,
      code: `re := regexp.MustCompile("[0-9]+")
re.FindAllString("a1b22", -1) // ["1" "22"]`,
    },
  ],
};
