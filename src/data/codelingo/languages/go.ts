/**
 * CodeLingo's Go course: eleven units from the language overview to machine coding.
 *
 * Content is static and client-side, like the DSA roadmap: each lesson is a
 * short run of multiple-choice challenges, and progress is stored separately
 * (`../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const GO_UNITS: CodeLingoUnit[] = [
  {
    id: 'go-overview',
    title: 'Go Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'go-overview',
        title: 'What Go is',
        challenges: [
          {
            id: 'go-overview:1',
            type: 'assist',
            question: 'Where does Go typically run?',
            options: [
              { id: 'a', text: 'Only inside web browsers' },
              {
                id: 'b',
                text: 'As a compiled native binary: servers, CLIs, network services and cloud infrastructure',
              },
              { id: 'c', text: 'Only on the Java virtual machine' },
              { id: 'd', text: 'Only as a scripting language inside shells' },
            ],
            correctOption: 'b',
            explanation:
              'Go compiles ahead of time to a standalone executable (or to WebAssembly for the browser). Its fast startup and single binary make it popular for backend services, command-line tools and cloud infrastructure.',
          },
          {
            id: 'go-overview:2',
            type: 'select',
            question: 'Go is statically typed. What does that mean?',
            options: [
              { id: 'a', text: 'Types are attached to values and checked only at runtime' },
              {
                id: 'b',
                text: 'Every variable has a type fixed at compile time, and mismatches are compile errors',
              },
              { id: 'c', text: 'Types are optional annotations, like in TypeScript' },
              { id: 'd', text: 'All values share one dynamic type' },
            ],
            correctOption: 'b',
            explanation:
              'The compiler knows the type of every expression, so a string cannot be passed where an int is expected. Type inference with := still produces a static type; it only saves you from writing it.',
          },
          {
            id: 'go-overview:3',
            type: 'assist',
            question: 'How does Go run concurrent work and manage memory?',
            options: [
              { id: 'a', text: 'One OS thread per task, and you free memory by hand' },
              {
                id: 'b',
                text: 'Goroutines scheduled onto OS threads by the runtime, with a garbage collector reclaiming memory',
              },
              { id: 'c', text: 'A single thread only, with reference counting' },
              { id: 'd', text: 'Separate processes for concurrency, with no automatic memory management' },
            ],
            correctOption: 'b',
            explanation:
              'A goroutine starts with a tiny stack and the runtime multiplexes many onto a few OS threads. The garbage collector reclaims unreachable heap memory, so you never call free yourself.',
          },
          {
            id: 'go-overview:4',
            type: 'select',
            question: 'Why does this compile without an `implements` declaration?',
            code: `type Speaker interface{ Speak() string }

type Dog struct{}

func (Dog) Speak() string { return "woof" }

var s Speaker = Dog{}`,
            options: [
              { id: 'a', text: 'Dog inherits from Speaker' },
              { id: 'b', text: 'Go interfaces are satisfied implicitly by a type\u2019s method set' },
              { id: 'c', text: 'The compiler generates missing methods' },
              { id: 'd', text: 'Speaker is a struct, so any value fits' },
            ],
            correctOption: 'b',
            explanation:
              'A type implements an interface by having its methods; nothing is declared. That is one of Go\u2019s most distinctive features, and it lets interfaces live in the package that consumes them.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-basics',
    title: 'Go basics',
    description: 'Types, zero values and declarations: the shape of every Go program.',
    color: '#58cc02',
    lessons: [
      {
        id: 'go-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'go-basics:1',
            type: 'assist',
            question: 'Which values have `nil` as their zero value in Go?',
            options: [
              { id: 'a', text: 'Strings and numeric types' },
              { id: 'b', text: 'Pointers, slices, maps, channels and interfaces' },
              { id: 'c', text: 'Every struct type' },
              { id: 'd', text: 'Only pointers' },
            ],
            correctOption: 'b',
            explanation:
              'nil is the zero value for pointer-like kinds: pointers, slices, maps, channels, funcs and interfaces. A string zeroes to "" and an int to 0.',
          },
          {
            id: 'go-basics:2',
            type: 'select',
            question: 'What does this print?',
            code: `x := 10
var y int
y, x = x, y
fmt.Println(x, y)`,
            options: [
              { id: 'a', text: '10 0', mono: true },
              { id: 'b', text: '10 10', mono: true },
              { id: 'c', text: '0 10', mono: true },
              { id: 'd', text: '0 0', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Go evaluates the right-hand side first, so y receives 10 and x receives the old zero value of y: 0.',
          },
          {
            id: 'go-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `a := 7
fmt.Println(a / 2)`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '3.5', mono: true },
              { id: 'c', text: '4', mono: true },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'a',
            explanation:
              'Both operands are int, so / is integer division and truncates toward zero: 7 / 2 is 3, not 3.5.',
          },
          {
            id: 'go-basics:4',
            type: 'assist',
            question: 'Where can the short declaration `:=` be used?',
            options: [
              { id: 'a', text: 'At package level, for globals' },
              { id: 'b', text: 'Only inside struct definitions' },
              { id: 'c', text: 'Anywhere `var` is allowed' },
              { id: 'd', text: 'Inside functions, where it declares at least one new variable' },
            ],
            correctOption: 'd',
            explanation:
              '`:=` infers types and requires at least one new name on the left. Package-level declarations use `var`.',
          },
        ],
      },
      {
        id: 'go-fundamentals-values',
        title: 'Values & equality',
        challenges: [
          {
            id: 'go-fundamentals-values:1',
            type: 'select',
            question: 'What does this print?',
            code: `type P struct{ X, Y int }
fmt.Println(P{1, 2} == P{1, 2})`,
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'a',
            explanation:
              'Structs are comparable when all their fields are, and == compares them field by field. It is not identity: the two literals are different values that happen to be equal.',
          },
          {
            id: 'go-fundamentals-values:2',
            type: 'select',
            question: 'What does this print?',
            code: `a := []int{1}
b := []int{1}
fmt.Println(a == b)`,
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'c',
            explanation:
              'Slices are not comparable: only comparison with nil is allowed. Use slices.Equal (or a loop) to compare contents.',
          },
          {
            id: 'go-fundamentals-values:3',
            type: 'select',
            question: 'What happens at runtime?',
            code: `var a any = []int{1}
var b any = []int{1}
fmt.Println(a == b)`,
            options: [
              { id: 'a', text: 'true', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'd',
            explanation:
              'Comparing interfaces compares the dynamic values inside, and []int is not comparable, so the comparison panics. The compiler cannot catch it because the interface type itself is comparable.',
          },
          {
            id: 'go-fundamentals-values:4',
            type: 'assist',
            question: 'How do you compare the values two pointers point to?',
            options: [
              { id: 'a', text: 'With ==, which follows the pointers' },
              { id: 'b', text: 'With *a == *b, dereferencing both sides' },
              { id: 'c', text: 'Pointers cannot be compared at all' },
              { id: 'd', text: 'With a == b, but only when both are nil' },
            ],
            correctOption: 'b',
            explanation:
              '== on pointers compares the addresses themselves. Dereferencing compares the pointed-to values, and == on those values follows the ordinary rules.',
          },
        ],
      },
      {
        id: 'go-fundamentals-slices',
        title: 'Arrays & slices',
        challenges: [
          {
            id: 'go-fundamentals-slices:1',
            type: 'select',
            question: 'What does this print?',
            code: `a := [3]int{1, 2, 3}
b := a
b[0] = 99
fmt.Println(a[0])`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '99', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'a',
            explanation:
              'Arrays are values: assigning b := a copies all three elements, so writing through b leaves a untouched. A slice would have shared the backing array instead.',
          },
          {
            id: 'go-fundamentals-slices:2',
            type: 'assist',
            question: 'What do length and capacity mean for a slice?',
            options: [
              { id: 'a', text: 'len is the allocated array size, cap is the elements in use' },
              {
                id: 'b',
                text: 'len is the elements in view, cap is how far the view can extend into the backing array',
              },
              { id: 'c', text: 'They are always equal' },
              { id: 'd', text: 'len exists only for arrays, cap only for slices' },
            ],
            correctOption: 'b',
            explanation:
              'len(s) is how many elements you can index now; cap(s) is the number of elements from the start of the view to the end of the backing array. Reslicing can raise len up to cap.',
          },
          {
            id: 'go-fundamentals-slices:3',
            type: 'select',
            question: 'What does this print?',
            code: `a := make([]int, 3, 4)
b := append(a, 1)
b[0] = 9
fmt.Println(a[0])`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '9', mono: true },
              { id: 'c', text: '1', mono: true },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'b',
            explanation:
              'a has spare capacity, so append wrote into the same backing array and b aliases a. Writing b[0] is visible through a[0]; had cap been 3, append would have copied and printed 0.',
          },
          {
            id: 'go-fundamentals-slices:4',
            type: 'select',
            question: 'What does this print?',
            code: `s := make([]int, 2, 5)
t := s[:4]
fmt.Println(len(t), cap(t))`,
            options: [
              { id: 'a', text: '2 5', mono: true },
              { id: 'b', text: '4 5', mono: true },
              { id: 'c', text: '4 2', mono: true },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'b',
            explanation:
              'A slice can be resliced up to its capacity, not just its length, so s[:4] is legal even though len(s) is 2. The new view has length 4 and still reaches the end of the same array, so cap stays 5.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-types-access',
    title: 'Go Types & Export',
    description: 'Predeclared types, their widths and capitalization-based visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'go-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'go-primitive-types:1',
            type: 'select',
            question: 'Which type is an alias for uint8?',
            options: [
              { id: 'a', text: 'rune', mono: true },
              { id: 'b', text: 'byte', mono: true },
              { id: 'c', text: 'int', mono: true },
              { id: 'd', text: 'uint', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'byte is uint8 and rune is int32. int and uint are word-sized instead.',
          },
          {
            id: 'go-primitive-types:2',
            type: 'assist',
            question: 'How wide is int on a 64-bit platform?',
            options: [
              { id: 'a', text: 'Always 32 bits' },
              { id: 'b', text: 'Always 64 bits' },
              { id: 'c', text: '64 here, 32 on 32-bit platforms' },
              { id: 'd', text: 'Arbitrary precision' },
            ],
            correctOption: 'c',
            explanation:
              'int is the platform word size; int32 and int64 are the fixed-width types. Slices and maps are sized by the same word.',
          },
          {
            id: 'go-primitive-types:3',
            type: 'select',
            question: 'What does this print?',
            code: `var x int8 = 127
x++
fmt.Println(x)`,
            options: [
              { id: 'a', text: '128', mono: true },
              { id: 'b', text: '-128', mono: true },
              { id: 'c', text: 'panic', mono: true },
              { id: 'd', text: '127', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Integer overflow wraps in two-complement arithmetic - there is no panic. Go never converts int8 to a wider type implicitly.',
          },
          {
            id: 'go-primitive-types:4',
            type: 'assist',
            question: 'Which of these is a composite type?',
            options: [
              { id: 'a', text: 'int', mono: true },
              { id: 'b', text: 'string', mono: true },
              { id: 'c', text: 'struct', mono: true },
              { id: 'd', text: 'bool', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Composite types are array, slice, map, struct, pointer, function, interface and channel. int, string, bool and the float types are the predeclared basic types.',
          },
        ],
      },
      {
        id: 'go-access-modifiers',
        title: 'Export & visibility',
        challenges: [
          {
            id: 'go-access-modifiers:1',
            type: 'assist',
            question: 'How do you export a name from a Go package?',
            options: [
              { id: 'a', text: 'Prefix it with export' },
              { id: 'b', text: 'Capitalize its first letter' },
              { id: 'c', text: 'Add an export tag' },
              { id: 'd', text: 'Declare it in package main' },
            ],
            correctOption: 'b',
            explanation:
              'An identifier starting with an uppercase letter is exported; lowercase stays package-private. No keyword is involved.',
          },
          {
            id: 'go-access-modifiers:2',
            type: 'select',
            question: 'Who can use a lowercase struct field?',
            options: [
              { id: 'a', text: 'Any package' },
              { id: 'b', text: 'Only the declaring package' },
              { id: 'c', text: 'Subclasses' },
              { id: 'd', text: 'Nobody' },
            ],
            correctOption: 'b',
            explanation:
              'Unexported fields are visible anywhere in the declaring package. Other packages see only the exported fields.',
          },
          {
            id: 'go-access-modifiers:3',
            type: 'assist',
            question: 'Which visibility keyword does Go have?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'private' },
              { id: 'c', text: 'protected' },
              { id: 'd', text: 'None: export is by capitalization' },
            ],
            correctOption: 'd',
            explanation:
              'Go has no access modifiers. Capitalization decides export, and there is no protected because there is no inheritance.',
          },
          {
            id: 'go-access-modifiers:4',
            type: 'select',
            question: 'Who may import a package that lives under an internal/ directory?',
            options: [
              { id: 'a', text: 'Anyone' },
              { id: 'b', text: 'Only code rooted at the parent of internal' },
              { id: 'c', text: 'Only test files' },
              { id: 'd', text: 'Only package main' },
            ],
            correctOption: 'b',
            explanation:
              'The go tool enforces it: code in the tree rooted at internal\u2019s parent can import it, outside code cannot.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-control',
    title: 'Go control flow',
    description: 'Branching, the one loop, functions and errors as values.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'go-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'go-control:1',
            type: 'select',
            question: 'In what order are the numbers printed?',
            code: `for i := 0; i < 3; i++ {
    defer fmt.Println(i)
}`,
            options: [
              { id: 'a', text: '2, 1, 0', mono: true },
              { id: 'b', text: '0, 1, 2', mono: true },
              { id: 'c', text: '0, 0, 0', mono: true },
              { id: 'd', text: 'Nothing is printed' },
            ],
            correctOption: 'a',
            explanation:
              'Deferred calls run when the surrounding function returns, last in first out, so the prints come out reversed.',
          },
          {
            id: 'go-control:2',
            type: 'assist',
            question: "Go's `if` statement can include which extra clause before the condition?",
            options: [
              { id: 'a', text: 'A `finally` block' },
              { id: 'b', text: 'A second condition joined by `or`' },
              { id: 'c', text: 'A `switch` keyword' },
              { id: 'd', text: 'A short initialization statement' },
            ],
            correctOption: 'd',
            explanation:
              '`if v, err := f(); err != nil` scopes v and err to the if and its else branches, which keeps error checks tight.',
          },
          {
            id: 'go-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `n := 2
switch n {
case 2:
    fmt.Print("two")
    fallthrough
case 3:
    fmt.Print("three")
}`,
            options: [
              { id: 'a', text: 'two', mono: true },
              { id: 'b', text: 'three', mono: true },
              { id: 'c', text: 'twothree', mono: true },
              { id: 'd', text: 'two three', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Go does not fall through implicitly; the explicit fallthrough keyword also runs the next case body, printing both words.',
          },
          {
            id: 'go-control:4',
            type: 'assist',
            question: 'How does a Go function report a failure that the caller can handle?',
            options: [
              { id: 'a', text: 'By panicking, which the caller catches' },
              { id: 'b', text: 'By returning an error as one of its results' },
              { id: 'c', text: 'By setting a global error flag' },
              { id: 'd', text: 'By throwing an exception with `throw`' },
            ],
            correctOption: 'b',
            explanation:
              'Idiomatic Go returns an error value, usually last, and callers check `if err != nil`. panic is reserved for unrecoverable bugs.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-collections',
    title: 'Go collections',
    description: 'Slices, maps and strings, the three workhorses of Go data.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'go-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'go-collections:1',
            type: 'select',
            question: 'What does this print?',
            code: `a := []int{1, 2, 3}
b := a[1:]
b[0] = 99
fmt.Println(a[1])`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '99', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'b',
            explanation:
              'A slice is a view over the same backing array, so writing through b is visible through a.',
          },
          {
            id: 'go-collections:2',
            type: 'assist',
            question: 'What is the idiomatic Go way to build a set of strings?',
            options: [
              { id: 'a', text: 'map[string]struct{}, using presence as membership', mono: true },
              { id: 'b', text: 'A slice and linear scans' },
              { id: 'c', text: 'A comma-separated string' },
              { id: 'd', text: "An array indexed by the string's hash" },
            ],
            correctOption: 'a',
            explanation:
              'Go has no set type; a map with an empty struct value gives O(1) membership and costs no extra memory per element.',
          },
          {
            id: 'go-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `m := map[string]int{"a": 1}
v, ok := m["b"]
fmt.Println(v, ok)`,
            options: [
              { id: 'a', text: 'A panic: the key is missing' },
              { id: 'b', text: '1 true', mono: true },
              { id: 'c', text: 'nil false', mono: true },
              { id: 'd', text: '0 false', mono: true },
            ],
            correctOption: 'd',
            explanation:
              "A missing key returns the value type's zero value, and the two-value form reports presence with ok == false.",
          },
          {
            id: 'go-collections:4',
            type: 'assist',
            question: 'Why does `range` over a map not guarantee a fixed order?',
            options: [
              { id: 'a', text: 'Map keys are stored in sorted order' },
              { id: 'b', text: 'It only ranges over values' },
              { id: 'c', text: 'Go deliberately randomizes map iteration order' },
              { id: 'd', text: 'Maps are slices internally' },
            ],
            correctOption: 'c',
            explanation:
              'Map iteration order is unspecified and intentionally varies between runs, so sort the keys when order matters.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-types',
    title: 'Go Types & interfaces',
    description: 'Structs, methods, embedding and interfaces instead of classes.',
    color: '#ff9600',
    lessons: [
      {
        id: 'go-types',
        title: 'Methods, embedding & interfaces',
        challenges: [
          {
            id: 'go-types:1',
            type: 'assist',
            question: 'How does a type satisfy a Go interface?',
            options: [
              { id: 'a', text: 'It declares `implements InterfaceName`' },
              { id: 'b', text: 'It extends the interface as a base class' },
              { id: 'c', text: "It defines all the interface's methods; nothing is declared" },
              { id: 'd', text: 'It registers with the interface at init time' },
            ],
            correctOption: 'c',
            explanation:
              'Go interfaces are satisfied implicitly: the method set is the contract, so there is no declaration or inheritance involved.',
          },
          {
            id: 'go-types:2',
            type: 'select',
            question: 'What does this print?',
            code: `type Counter struct{ n int }
func (c *Counter) Inc() { c.n++ }
c := Counter{}
c.Inc()
fmt.Println(c.n)`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: 'A panic' },
            ],
            correctOption: 'a',
            explanation:
              'c is addressable, so the pointer-receiver call is shorthand for (&c).Inc(), which mutates the struct.',
          },
          {
            id: 'go-types:3',
            type: 'select',
            question: 'What happens?',
            code: `type Logger struct{}
func (Logger) Log() { fmt.Println("log") }
type Service struct {
    Logger
}
Service{}.Log()`,
            options: [
              { id: 'a', text: 'A compile error: Service has no Log method' },
              { id: 'b', text: 'A panic' },
              { id: 'c', text: 'Nothing is printed' },
              { id: 'd', text: 'It prints log', mono: true },
            ],
            correctOption: 'd',
            explanation:
              "Embedding promotes the embedded type's methods, so Service gets Log for free: this is composition, not inheritance.",
          },
          {
            id: 'go-types:4',
            type: 'assist',
            question: 'What does embedding a struct in Go give you?',
            options: [
              { id: 'a', text: 'Inheritance, with virtual dispatch of the embedded fields' },
              { id: 'b', text: 'Promoted fields and methods on the outer type' },
              { id: 'c', text: "Private access to the inner type's package" },
              { id: 'd', text: 'An automatic implementation of every method it has' },
            ],
            correctOption: 'b',
            explanation:
              'Embedding is composition: the outer type gains the inner fields and methods and can still define its own.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-functional',
    title: 'Go functional programming',
    description: 'Functions as values, closures and small composable helpers.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'go-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'go-functional:1',
            type: 'assist',
            question: 'Which feature lets Go pass functions around as values?',
            options: [
              { id: 'a', text: 'Only interfaces can be passed' },
              { id: 'b', text: 'Function types are values, so functions can take and return functions' },
              { id: 'c', text: 'Lambdas require the `lambda` keyword' },
              { id: 'd', text: 'Functions must be declared at package level' },
            ],
            correctOption: 'b',
            explanation:
              'A func type is a first-class value; closures, callbacks and middleware all follow from that.',
          },
          {
            id: 'go-functional:2',
            type: 'select',
            question: 'What does this print?',
            code: `add := func(a int) func(int) int {
    return func(b int) int { return a + b }
}
inc := add(1)
fmt.Println(inc(10))`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '10', mono: true },
              { id: 'c', text: '11', mono: true },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'c',
            explanation:
              'The returned closure captures a, so inc adds the captured 1 to its argument.',
          },
          {
            id: 'go-functional:3',
            type: 'select',
            question: 'What does this print?',
            code: `double := func(n int) int { return n * 2 }
apply := func(f func(int) int, n int) int { return f(n) }
fmt.Println(apply(double, 5))`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '5', mono: true },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: '25', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'apply receives double as a value and calls it, which is exactly what makes it a higher-order function.',
          },
          {
            id: 'go-functional:4',
            type: 'assist',
            question: 'Go has no built-in map, filter or reduce. What is the idiomatic alternative?',
            options: [
              { id: 'a', text: 'Use reflection for every collection' },
              { id: 'b', text: 'Convert slices to maps first' },
              { id: 'c', text: 'Only use channels' },
              { id: 'd', text: 'Write small generic helpers or plain loops' },
            ],
            correctOption: 'd',
            explanation:
              'Plain loops are idiomatic, and generic helpers are easy to write; the standard library ships neither Map nor Filter.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-concurrency',
    title: 'Go concurrency',
    description: 'Goroutines, channels, locks and context in the real Go model.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'go-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'go-concurrency:1',
            type: 'assist',
            question: 'What does a send on an unbuffered channel do?',
            options: [
              { id: 'a', text: 'Blocks until a receiver is ready to take the value' },
              { id: 'b', text: 'Buffers the value until later' },
              { id: 'c', text: 'Drops the value if nobody listens' },
              { id: 'd', text: 'Starts a goroutine to receive it' },
            ],
            correctOption: 'a',
            explanation:
              'Unbuffered channels are rendezvous points: send and receive must meet, which also synchronizes the two goroutines.',
          },
          {
            id: 'go-concurrency:2',
            type: 'select',
            question: 'What does this print?',
            code: `ch := make(chan int, 2)
ch <- 1
ch <- 2
close(ch)
for v := range ch {
    fmt.Print(v)
}`,
            options: [
              { id: 'a', text: 'A deadlock' },
              { id: 'b', text: '12 forever', mono: true },
              { id: 'c', text: '21', mono: true },
              { id: 'd', text: '12', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'range drains the buffered values and stops once the closed channel is empty, so it prints 12 and exits.',
          },
          {
            id: 'go-concurrency:3',
            type: 'select',
            question: 'Why is the final counter unreliable?',
            code: `counter := 0
var wg sync.WaitGroup
for i := 0; i < 3; i++ {
    wg.Add(1)
    go func() { defer wg.Done(); counter++ }()
}
wg.Wait()
fmt.Println(counter)`,
            options: [
              { id: 'a', text: 'wg.Wait returns too early' },
              { id: 'b', text: 'The goroutines increment a shared int without synchronization' },
              { id: 'c', text: 'defer wg.Done runs twice' },
              { id: 'd', text: 'counter must be a channel' },
            ],
            correctOption: 'b',
            explanation:
              'counter++ is a read-modify-write on shared memory, so goroutines can lose updates; a mutex, atomic or channel fixes it.',
          },
          {
            id: 'go-concurrency:4',
            type: 'assist',
            question: 'Which tool cancels a request and its downstream work in Go?',
            options: [
              { id: 'a', text: 'A global boolean flag' },
              { id: 'b', text: 'sync.Once' },
              { id: 'c', text: 'context.Context, passed through the call chain' },
              { id: 'd', text: 'A closed channel checked at the end' },
            ],
            correctOption: 'c',
            explanation:
              'Context carries cancellation, deadlines and values; functions select on ctx.Done() to stop early.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-machine-coding',
    title: 'Go machine coding',
    description: 'Data structures and APIs for caches, brokers, retries and timers.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'go-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'go-machine-coding:1',
            type: 'assist',
            question: 'For an LRU cache in Go, which pairing is the standard approach?',
            options: [
              { id: 'a', text: 'A slice of keys plus binary search' },
              { id: 'b', text: 'A map from key to list element plus container/list' },
              { id: 'c', text: 'Two channels and a goroutine per key' },
              { id: 'd', text: 'A sync.Map alone' },
            ],
            correctOption: 'b',
            explanation:
              'The map gives O(1) lookup while the linked list moves an entry to the front in O(1); sync.Map alone has no ordering.',
          },
          {
            id: 'go-machine-coding:2',
            type: 'select',
            question: 'What happens on rapid repeated calls of the returned function?',
            code: `func debounce(d time.Duration, f func()) func() {
    var t *time.Timer
    return func() {
        if t != nil { t.Stop() }
        t = time.AfterFunc(d, f)
    }
}`,
            options: [
              { id: 'a', text: 'The delay restarts, so f runs once after the calls stop' },
              { id: 'b', text: 'f runs once per call' },
              { id: 'c', text: 'f runs immediately' },
              { id: 'd', text: 'Each call leaks a blocked goroutine forever' },
            ],
            correctOption: 'a',
            explanation:
              'Stopping the pending timer and starting a new one means only the last call survives the quiet period.',
          },
          {
            id: 'go-machine-coding:3',
            type: 'select',
            question: 'Why copy subs under the read lock instead of sending while holding it?',
            code: `func (b *Broker) Publish(topic, msg string) {
    b.mu.RLock()
    subs := b.subs[topic]
    b.mu.RUnlock()
    for _, ch := range subs {
        ch <- msg
    }
}`,
            options: [
              { id: 'a', text: 'To sort the subscribers before sending' },
              { id: 'b', text: 'Because RLock requires a copy of the map' },
              { id: 'c', text: 'To avoid retaining channel references' },
              { id: 'd', text: 'Because a send can block, and holding the lock would stall other publishers and subscribers' },
            ],
            correctOption: 'd',
            explanation:
              'A blocked send under the lock would freeze the broker; copying the slice lets the sends happen outside the lock.',
          },
          {
            id: 'go-machine-coding:4',
            type: 'assist',
            question: 'A retry loop with exponential backoff should stop early when:',
            options: [
              { id: 'a', text: 'The attempt count is odd' },
              { id: 'b', text: 'The backoff exceeds one second' },
              { id: 'c', text: "The caller's context is cancelled or the error is permanent" },
              { id: 'd', text: 'The first attempt fails' },
            ],
            correctOption: 'c',
            explanation:
              'Retrying a cancelled request or a non-retryable error wastes time and can hide bugs; check ctx.Done() and classify the error.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-strings',
    title: 'Go Strings & text',
    description: 'Go strings are immutable UTF-8 byte sequences, with runes decoded on iteration.',
    color: '#ffc800',
    lessons: [
      {
        id: 'go-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'go-strings:1',
            type: 'assist',
            question: 'What is a Go string, exactly?',
            options: [
              { id: 'a', text: 'A mutable slice of Unicode code points' },
              { id: 'b', text: 'An immutable, read-only slice of bytes, conventionally UTF-8' },
              { id: 'c', text: 'A linked list of characters ending in a NUL byte' },
              { id: 'd', text: 'A fixed array of UTF-16 code units' },
            ],
            correctOption: 'b',
            explanation:
              'A string header holds a pointer and a length over bytes: len and indexing see bytes, while range decodes UTF-8 into runes. Strings are immutable, so an edit allocates a new string.',
          },
          {
            id: 'go-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `package main

import (
    "fmt"
    "strings"
)

func main() {
    parts := strings.Split("a,b,c", ",")
    fmt.Println(strings.Join(parts, "-"), strings.ReplaceAll("banana", "a", "o"))
}`,
            options: [
              { id: 'a', text: 'a-b-c bonono', mono: true },
              { id: 'b', text: 'a,b,c banana', mono: true },
              { id: 'c', text: 'abc bonono', mono: true },
              { id: 'd', text: 'a-b-c banana', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Split cuts on the comma, Join glues the parts with -, and ReplaceAll swaps every a for o.',
          },
          {
            id: 'go-strings:3',
            type: 'assist',
            question: 'Which `fmt` verb prints a string quoted and escaped, so hidden characters are visible?',
            options: [
              { id: 'a', text: '%s', mono: true },
              { id: 'b', text: '%q', mono: true },
              { id: 'c', text: '%v', mono: true },
              { id: 'd', text: '%c', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`%q` wraps the string in quotes and escapes it like a Go literal, so a tab appears as an escape instead of whitespace; `%s` writes raw bytes and `%c` interprets an integer as a rune.',
          },
          {
            id: 'go-strings:4',
            type: 'select',
            question: 'What does this print?',
            code: `package main

import "fmt"

func main() {
    s := "héllo"
    fmt.Println(len(s), len([]rune(s)))
}`,
            options: [
              { id: 'a', text: '5 5', mono: true },
              { id: 'b', text: '6 6', mono: true },
              { id: 'c', text: '6 5', mono: true },
              { id: 'd', text: '5 6', mono: true },
            ],
            correctOption: 'c',
            explanation:
              '`len` counts bytes, and é is two UTF-8 bytes, so the string is 6 bytes but 5 runes. `utf8.RuneCountInString` or `range` gives the rune count, while grapheme clusters can be fewer still.',
          },
        ],
      },
    ],
  },
  {
    id: 'go-stdlib',
    title: 'Go Standard library',
    description: "Go's standard library ships the everyday tools: math, I/O, JSON, time and regexp.",
    color: '#ff86d0',
    lessons: [
      {
        id: 'go-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'go-collections-framework:1',
            type: 'assist',
            question: 'Go has no collections framework. Which types fill the roles of list, map and set?',
            options: [
              { id: 'a', text: '`[]T` for the list, `map[K]V` for the map, `map[K]struct{}` for the usual set' },
              { id: 'b', text: '`ArrayList`, `HashMap` and `HashSet`' },
              { id: 'c', text: '`container/list` for all three' },
              { id: 'd', text: 'Channels, since they can hold anything' },
            ],
            correctOption: 'a',
            explanation:
              'Slices are the dynamic list, maps provide hashing, and the zero-size empty struct makes a set value cost nothing per element. container/list and container/heap exist for special cases.',
          },
          {
            id: 'go-collections-framework:2',
            type: 'assist',
            question: "Which statement about Go's built-in collection costs is right?",
            options: [
              { id: 'a', text: 'Map lookup is O(1) worst case, exactly like a slice index' },
              { id: 'b', text: 'Appending to a slice is amortized O(1), and map lookup is O(1) on average but not guaranteed' },
              { id: 'c', text: 'Both slice append and map lookup are O(log n)' },
              { id: 'd', text: 'Map lookup is always O(n)' },
            ],
            correctOption: 'b',
            explanation:
              'Append occasionally grows the backing array, which averages to O(1), and map access hashes the key for average O(1); collisions and bucket overflows can still degrade it. Indexing a slice is O(1).',
          },
          {
            id: 'go-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `package main

import (
    "fmt"
    "sort"
)

func main() {
    xs := []int{10, 20, 30}
    i := sort.SearchInts(xs, 20)
    fmt.Println(i, xs[i])
}`,
            options: [
              { id: 'a', text: '1 20', mono: true },
              { id: 'b', text: '2 20', mono: true },
              { id: 'c', text: '1 10', mono: true },
              { id: 'd', text: '0 10', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'SearchInts binary-searches the sorted slice and returns the index where 20 is found, 1; indexing with it prints 20.',
          },
          {
            id: 'go-collections-framework:4',
            type: 'select',
            question: 'What does this print?',
            code: `package main

import "fmt"

func main() {
    m := map[[2]int]string{{1, 2}: "a"}
    fmt.Println(m[[2]int{1, 2}])
}`,
            options: [
              { id: 'a', text: 'a', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'A panic' },
              { id: 'd', text: 'A compile error' },
            ],
            correctOption: 'a',
            explanation:
              'Arrays are comparable, so an array type can be a map key; slices, maps and funcs are not comparable and would fail to compile as keys.',
          },
        ],
      },
      {
        id: 'go-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'go-stdlib-tour:1',
            type: 'assist',
            question: "Which statement about Go's `math` helpers is correct?",
            options: [
              { id: 'a', text: '`math.Round(-2.5)` is -3 and `math.Round(2.5)` is 3' },
              { id: 'b', text: '`math.Trunc` rounds to the nearest integer' },
              { id: 'c', text: '`math.Abs` rounds a float' },
              { id: 'd', text: '`math.Floor` rounds toward zero' },
            ],
            correctOption: 'a',
            explanation:
              'Round halves away from zero, so both ±2.5 become ±3. Trunc cuts the fraction toward zero and Floor goes toward negative infinity.',
          },
          {
            id: 'go-stdlib-tour:2',
            type: 'select',
            question: 'With stdin containing two lines, what does this print?',
            code: `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    sc := bufio.NewScanner(os.Stdin)
    n := 0
    for sc.Scan() {
        n++
    }
    fmt.Println(n)
}`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Scanner splits input into lines and Scan returns false at EOF, so the loop counts the two lines; check sc.Err() afterwards to tell EOF from a read error.',
          },
          {
            id: 'go-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `package main

import (
    "fmt"
    "time"
)

func main() {
    t := time.Date(2024, time.February, 29, 13, 5, 0, 0, time.UTC)
    fmt.Println(t.Format("2006-01-02"))
}`,
            options: [
              { id: 'a', text: '2024-02-29', mono: true },
              { id: 'b', text: '29-02-2024', mono: true },
              { id: 'c', text: '2024-29-02', mono: true },
              { id: 'd', text: '2006-01-02', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Go formats time with a reference layout, not pattern letters: the reference time is Mon Jan 2 15:04:05 MST 2006, so "2006-01-02" means year-month-day.',
          },
          {
            id: 'go-stdlib-tour:4',
            type: 'assist',
            question: 'What does `regexp.MustCompile("[0-9]+").FindAllString("a1b22", -1)` return?',
            options: [
              { id: 'a', text: '[]string{"1", "22"}', mono: true },
              { id: 'b', text: '[]string{"1", "2", "2"}', mono: true },
              { id: 'c', text: '[]string{"a1b22"}', mono: true },
              { id: 'd', text: '[]string{"22"}', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`[0-9]+` matches each run of digits and -1 asks for every match, so the result is a two-element slice with "1" and "22"; without -1 you would get only the first match.',
          },
        ],
      },
    ],
  },
];
