/**
 * CodeLingo: the C# course.
 *
 * Eleven units follow the shared language roadmap, each holding one or more
 * lessons of four multiple-choice challenges. Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const CSHARP_UNITS: CodeLingoUnit[] = [
  {
    id: 'csharp-overview',
    title: 'C# Overview',
    description: 'Where C# runs, how it is typed and executed, and what makes it C#.',
    color: '#58cc02',
    lessons: [
      {
        id: 'csharp-overview',
        title: 'What C# is',
        challenges: [
          {
            id: 'csharp-overview:1',
            type: 'select',
            question: 'Where can C# code run?',
            options: [
              { id: 'a', text: 'Only on Windows' },
              { id: 'b', text: 'On any operating system that has a .NET runtime' },
              { id: 'c', text: 'Only inside web browsers' },
              { id: 'd', text: 'Only on the Java virtual machine' },
            ],
            correctOption: 'b',
            explanation:
              'C# compiles to IL, and the .NET runtime runs it on Windows, Linux and macOS: servers with ASP.NET, desktop and mobile apps with MAUI, Unity games, and browsers via WebAssembly.',
          },
          {
            id: 'csharp-overview:2',
            type: 'assist',
            question: 'What does it mean that C# is statically typed?',
            options: [
              { id: 'a', text: 'Variables can hold any value and change type at runtime' },
              { id: 'b', text: 'Every variable has a type the compiler checks before the program runs' },
              { id: 'c', text: 'Types exist only in the editor, not in the compiler' },
              { id: 'd', text: 'Only numbers have types' },
            ],
            correctOption: 'b',
            explanation:
              'The compiler knows the type of every expression, so a string cannot be assigned to an int. var is still static - it only infers the type - while dynamic is the explicit opt-out.',
          },
          {
            id: 'csharp-overview:3',
            type: 'select',
            question: 'How does C# code become machine code?',
            options: [
              { id: 'a', text: 'The C# compiler emits IL, and the CLR JIT-compiles it at runtime' },
              { id: 'b', text: 'The C# compiler emits machine code directly, with no runtime' },
              { id: 'c', text: 'The CLR interprets every line without compiling' },
              { id: 'd', text: 'It is transpiled to JavaScript and run in a browser' },
            ],
            correctOption: 'a',
            explanation:
              'The compiler produces Intermediate Language (IL). At runtime the Common Language Runtime (CLR) JIT-compiles each method to machine code, and the garbage collector reclaims unused objects.',
          },
          {
            id: 'csharp-overview:4',
            type: 'assist',
            question: 'Which feature is part of the C# language itself?',
            options: [
              { id: 'a', text: 'Properties with get and set accessors' },
              { id: 'b', text: 'Manual malloc and free' },
              { id: 'c', text: 'Multiple class inheritance' },
              { id: 'd', text: 'Prototype-based objects instead of classes' },
            ],
            correctOption: 'a',
            explanation:
              'A property looks like a field but runs accessor code, as in public int Age { get; set; }. C# has single class inheritance, uses a garbage collector rather than manual free, and is class-based.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-basics',
    title: 'C# Syntax & fundamentals',
    description: 'Value and reference types, variables, strings, nullability and operators.',
    color: '#58cc02',
    lessons: [
      {
        id: 'csharp-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'csharp-basics:1',
            type: 'select',
            question: 'What does this program print?',
            code: `int a = 10;
int b = a;
b = 20;
Console.WriteLine(a);`,
            options: [
              { id: 'a', text: '20', mono: true },
              { id: 'b', text: '10', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: '30', mono: true },
            ],
            correctOption: 'b',
            explanation: 'int is a value type, so b = a copies the value; reassigning b leaves a at 10.',
          },
          {
            id: 'csharp-basics:2',
            type: 'assist',
            question: 'Which of these C# types is a reference type?',
            options: [
              { id: 'a', text: 'int', mono: true },
              { id: 'b', text: 'double', mono: true },
              { id: 'c', text: 'string', mono: true },
              { id: 'd', text: 'char', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'string is a class (a reference type), while int, double and char are value types stored inline.',
          },
          {
            id: 'csharp-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `string? name = null;
int length = name?.Length ?? 0;
Console.WriteLine(length);`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: '5', mono: true },
              { id: 'd', text: 'NullReferenceException', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The null-conditional operator ?. yields null for a null receiver, and ?? replaces that null with 0.',
          },
          {
            id: 'csharp-basics:4',
            type: 'assist',
            question: 'What does the `var` keyword declare in C#?',
            options: [
              {
                id: 'a',
                text: 'A dynamically typed variable whose type can change at runtime',
              },
              { id: 'b', text: 'A boxed object on the heap' },
              { id: 'c', text: 'A variable that can hold any interface' },
              {
                id: 'd',
                text: 'A statically typed variable whose type is inferred from the initializer',
              },
            ],
            correctOption: 'd',
            explanation:
              'var is compile-time type inference: the compiler fixes the type from the initializer, so it is still statically typed.',
          },
        ],
      },
      {
        id: 'csharp-fundamentals-equality',
        title: 'Values & equality',
        challenges: [
          {
            id: 'csharp-fundamentals-equality:1',
            type: 'select',
            question: 'What does this print?',
            code: `string a = "hello";
string b = "HELLO".ToLower();
Console.WriteLine(a == b);`,
            options: [
              { id: 'a', text: 'True', mono: true },
              { id: 'b', text: 'False', mono: true },
              { id: 'c', text: 'hello', mono: true },
              { id: 'd', text: 'Compile error', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'string overloads == to compare the characters, so the two objects are equal even though they are different instances. ReferenceEquals(a, b) would be False.',
          },
          {
            id: 'csharp-fundamentals-equality:2',
            type: 'assist',
            question: 'For a class that does not overload ==, what does x == y compare?',
            options: [
              { id: 'a', text: 'The fields of the two objects' },
              { id: 'b', text: 'Whether x and y refer to the same object' },
              { id: 'c', text: 'The hash codes of the objects' },
              { id: 'd', text: 'The ToString output of each object' },
            ],
            correctOption: 'b',
            explanation:
              'The default operator for reference types is reference equality: same object. Equals is the virtual method you can override to compare contents instead.',
          },
          {
            id: 'csharp-fundamentals-equality:3',
            type: 'select',
            question: 'What does this print?',
            code: `int[] x = { 1, 2 };
int[] y = { 1, 2 };
Console.WriteLine(x == y);`,
            options: [
              { id: 'a', text: 'True', mono: true },
              { id: 'b', text: 'False', mono: true },
              { id: 'c', text: 'Compile error', mono: true },
              { id: 'd', text: 'InvalidOperationException', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Arrays do not overload ==, so it compares references, and x and y are two different arrays. x.SequenceEqual(y) compares the elements and returns True.',
          },
          {
            id: 'csharp-fundamentals-equality:4',
            type: 'assist',
            question: 'Why should you override GetHashCode whenever you override Equals?',
            options: [
              { id: 'a', text: 'So the == operator starts calling Equals' },
              {
                id: 'b',
                text: 'So equal objects have equal hashes and hash-based collections can find them',
              },
              { id: 'c', text: 'Because the program will not compile otherwise' },
              { id: 'd', text: 'To make the objects immutable' },
            ],
            correctOption: 'b',
            explanation:
              'Dictionary and HashSet compare the hash first, then Equals. If two equal objects hash differently, the second becomes unreachable in a set or dictionary.',
          },
        ],
      },
      {
        id: 'csharp-fundamentals-conversions',
        title: 'Type conversion',
        challenges: [
          {
            id: 'csharp-fundamentals-conversions:1',
            type: 'select',
            question: 'What does this print?',
            code: `double d = 3.9;
int i = (int)d;
Console.WriteLine(i);`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: '3.9', mono: true },
              { id: 'd', text: 'OverflowException', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The explicit cast from double to int truncates toward zero. Math.Round(d) would give 4 instead.',
          },
          {
            id: 'csharp-fundamentals-conversions:2',
            type: 'assist',
            question: 'Which conversion is implicit, needing no cast?',
            options: [
              { id: 'a', text: 'int to long', mono: true },
              { id: 'b', text: 'long to int', mono: true },
              { id: 'c', text: 'double to int', mono: true },
              { id: 'd', text: 'string to int', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Widening - a smaller type into a bigger one - is implicit and lossless. Narrowing, like long to int or double to int, needs an explicit cast because it can lose data.',
          },
          {
            id: 'csharp-fundamentals-conversions:3',
            type: 'select',
            question: 'What does this print?',
            code: `string s = "4x";
bool ok = int.TryParse(s, out int n);
Console.WriteLine($"{ok} {n}");`,
            options: [
              { id: 'a', text: 'True 4', mono: true },
              { id: 'b', text: 'False 0', mono: true },
              { id: 'c', text: 'False 4', mono: true },
              { id: 'd', text: 'FormatException', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'TryParse returns false for unparsable text instead of throwing, and n keeps its default 0. int.Parse(s) would throw FormatException.',
          },
          {
            id: 'csharp-fundamentals-conversions:4',
            type: 'assist',
            question: 'What happens when an int is assigned to an object variable?',
            options: [
              { id: 'a', text: 'The value is boxed: copied into a heap object' },
              { id: 'b', text: 'The object variable points at the original int' },
              { id: 'c', text: 'The int is converted to a string' },
              { id: 'd', text: 'It is a compile error' },
            ],
            correctOption: 'a',
            explanation:
              'Boxing wraps a copy of the value in an object; unboxing with (int)o copies it back out. Changing o afterwards does not change the original int.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-types',
    title: 'C# Types & Access',
    description: 'Value versus reference types, numeric limits and the six access levels.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'csharp-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'csharp-primitive-types:1',
            type: 'assist',
            question: 'Which of these is NOT a value type in C#?',
            options: [
              { id: 'a', text: 'int', mono: true },
              { id: 'b', text: 'char', mono: true },
              { id: 'c', text: 'bool', mono: true },
              { id: 'd', text: 'string', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'string is a reference type. Value types (int, char, bool, structs, enums) derive from System.ValueType; int is System.Int32.',
          },
          {
            id: 'csharp-primitive-types:2',
            type: 'select',
            question: 'How wide is a C# int?',
            options: [
              { id: 'a', text: '16 bits' },
              { id: 'b', text: '32 bits' },
              { id: 'c', text: '64 bits' },
              { id: 'd', text: 'Platform word size' },
            ],
            correctOption: 'b',
            explanation:
              'int is System.Int32. short is 16, long is 64, and nint is the pointer-sized integer.',
          },
          {
            id: 'csharp-primitive-types:3',
            type: 'assist',
            question: 'What is decimal for?',
            options: [
              { id: 'a', text: 'A 128-bit decimal floating point for money' },
              { id: 'b', text: 'The same as double' },
              { id: 'c', text: 'An arbitrary-precision integer' },
              { id: 'd', text: 'A 32-bit float' },
            ],
            correctOption: 'a',
            explanation:
              'decimal keeps ~28-29 significant decimal digits, so 0.1 is exact; double is 64-bit IEEE binary and faster.',
          },
          {
            id: 'csharp-primitive-types:4',
            type: 'select',
            question: 'What does this print?',
            code: `int x = int.MaxValue;
Console.WriteLine(unchecked(x + 1));`,
            options: [
              { id: 'a', text: '2147483648', mono: true },
              { id: 'b', text: '-2147483648', mono: true },
              { id: 'c', text: 'OverflowException', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Arithmetic is unchecked by default and wraps to int.MinValue; checked(x + 1) throws OverflowException instead.',
          },
        ],
      },
      {
        id: 'csharp-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'csharp-access-modifiers:1',
            type: 'select',
            question: 'What is the default access for a class member with no modifier?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'private' },
              { id: 'c', text: 'internal' },
              { id: 'd', text: 'protected' },
            ],
            correctOption: 'b',
            explanation:
              'Members default to private. Top-level types default to internal, which surprises people coming from Java.',
          },
          {
            id: 'csharp-access-modifiers:2',
            type: 'assist',
            question: 'What does internal mean?',
            options: [
              { id: 'a', text: 'Same class only' },
              { id: 'b', text: 'Same assembly' },
              { id: 'c', text: 'Derived classes only' },
              { id: 'd', text: 'Same namespace' },
            ],
            correctOption: 'b',
            explanation:
              'internal is assembly-wide (one .dll or .exe), not namespace-wide - the assembly boundary is what counts.',
          },
          {
            id: 'csharp-access-modifiers:3',
            type: 'select',
            question: 'Which modifier is the union of internal and protected?',
            options: [
              { id: 'a', text: 'protected internal' },
              { id: 'b', text: 'private protected' },
              { id: 'c', text: 'internal' },
              { id: 'd', text: 'public' },
            ],
            correctOption: 'a',
            explanation:
              'protected internal means assembly OR subclasses; private protected is the intersection, assembly AND subclasses.',
          },
          {
            id: 'csharp-access-modifiers:4',
            type: 'assist',
            question: 'What is the default access for a top-level class with no modifier?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'internal' },
              { id: 'c', text: 'private' },
              { id: 'd', text: 'protected' },
            ],
            correctOption: 'b',
            explanation:
              'Top-level types are internal by default; public must be written explicitly.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-control',
    title: 'C# Control flow & functions',
    description: 'Conditionals, loops, methods, recursion and exception handling.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'csharp-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'csharp-control:1',
            type: 'select',
            question: 'What does this print?',
            code: `foreach (int n in new[] { 1, 2, 3, 4 })
{
    if (n % 2 == 0) continue;
    Console.Write(n);
}`,
            options: [
              { id: 'a', text: '1234', mono: true },
              { id: 'b', text: '24', mono: true },
              { id: 'c', text: '13', mono: true },
              { id: 'd', text: '1', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'continue skips the rest of the loop body for even values, so only 1 and 3 reach Console.Write.',
          },
          {
            id: 'csharp-control:2',
            type: 'assist',
            question: 'What does the `out` modifier on a C# parameter require?',
            options: [
              { id: 'a', text: 'The caller must assign the variable before the call' },
              { id: 'b', text: 'The method can read but not write the argument' },
              { id: 'c', text: 'The argument is copied so the caller is unaffected' },
              { id: 'd', text: 'The method must assign the parameter before returning' },
            ],
            correctOption: 'd',
            explanation:
              'out is for values flowing back to the caller: the callee must assign it on every path, while the caller may declare it inline.',
          },
          {
            id: 'csharp-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `static int Fact(int n) => n <= 1 ? 1 : n * Fact(n - 1);
Console.WriteLine(Fact(4));`,
            options: [
              { id: 'a', text: '24', mono: true },
              { id: 'b', text: '4', mono: true },
              { id: 'c', text: '12', mono: true },
              { id: 'd', text: '120', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The recursion multiplies 4 x 3 x 2 x 1, so Fact(4) is 24.',
          },
          {
            id: 'csharp-control:4',
            type: 'assist',
            question: 'Which statement about C# exceptions is correct?',
            options: [
              { id: 'a', text: 'A finally block runs only when no exception is thrown' },
              { id: 'b', text: 'Anything thrown must derive from System.Exception' },
              { id: 'c', text: 'throw is only allowed inside a catch block' },
              { id: 'd', text: 'A try block may omit both catch and finally' },
            ],
            correctOption: 'b',
            explanation:
              'The runtime only throws Exception-derived objects; finally runs on both the success and failure paths.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-collections',
    title: 'C# Collections & data',
    description: 'Lists, dictionaries, sets, iteration, sorting and string handling.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'csharp-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'csharp-collections:1',
            type: 'select',
            question: 'What does this print?',
            code: `var list = new List<int> { 3, 1, 2 };
list.Sort();
Console.WriteLine(string.Join(",", list));`,
            options: [
              { id: 'a', text: '3,1,2', mono: true },
              { id: 'b', text: '1,2,3', mono: true },
              { id: 'c', text: '2,1,3', mono: true },
              { id: 'd', text: '1,3,2', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Sort orders the list ascending in place, and Join separates the items with commas.',
          },
          {
            id: 'csharp-collections:2',
            type: 'assist',
            question: 'Which C# collection gives average O(1) lookup by key?',
            options: [
              { id: 'a', text: 'List<T>', mono: true },
              { id: 'b', text: 'SortedList<TKey, TValue>', mono: true },
              { id: 'c', text: 'LinkedList<T>', mono: true },
              { id: 'd', text: 'Dictionary<TKey, TValue>', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Dictionary hashes keys straight to a bucket; List and LinkedList search by scanning, and SortedList does a binary search.',
          },
          {
            id: 'csharp-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `var counts = new Dictionary<string, int>();
foreach (var w in new[] { "a", "b", "a" })
{
    counts[w] = counts.GetValueOrDefault(w) + 1;
}
Console.WriteLine(counts["a"]);`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'KeyNotFoundException', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'GetValueOrDefault supplies 0 for missing keys, so "a" is counted twice and prints 2.',
          },
          {
            id: 'csharp-collections:4',
            type: 'assist',
            question: 'You want no duplicate values and fast membership tests. Which C# type fits?',
            options: [
              { id: 'a', text: 'HashSet<T>', mono: true },
              { id: 'b', text: 'List<T>', mono: true },
              { id: 'c', text: 'Queue<T>', mono: true },
              { id: 'd', text: 'SortedDictionary<TKey, TValue>', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'HashSet rejects duplicates and answers Contains by hashing; a List allows duplicates and scans linearly.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-oop',
    title: 'C# OOP & paradigms',
    description: 'Structs, records, classes, interfaces, inheritance and polymorphism.',
    color: '#ff9600',
    lessons: [
      {
        id: 'csharp-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'csharp-oop:1',
            type: 'assist',
            question:
              'Which C# construct is a value type that groups data and methods but cannot inherit from a class?',
            options: [
              { id: 'a', text: 'class', mono: true },
              { id: 'b', text: 'struct', mono: true },
              { id: 'c', text: 'interface', mono: true },
              { id: 'd', text: 'record class', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'A struct derives implicitly from ValueType and copies by value; a record class is a reference type with value equality.',
          },
          {
            id: 'csharp-oop:2',
            type: 'select',
            question: 'What does Circle demonstrate here?',
            code: `interface IShape { double Area(); }
record Circle(double Radius) : IShape
{
    public double Area() => Math.PI * Radius * Radius;
}`,
            options: [
              { id: 'a', text: 'Inheriting from an abstract base class' },
              { id: 'b', text: 'Operator overloading' },
              { id: 'c', text: 'A sealed value type' },
              { id: 'd', text: 'A record that implements an interface' },
            ],
            correctOption: 'd',
            explanation: 'Circle is a positional record that implements IShape and supplies its Area method.',
          },
          {
            id: 'csharp-oop:3',
            type: 'assist',
            question: 'What is the main difference between an interface and an abstract class in C#?',
            options: [
              { id: 'a', text: 'Interfaces can declare fields; abstract classes cannot' },
              { id: 'b', text: 'Abstract classes cannot declare methods' },
              {
                id: 'c',
                text: 'A class can implement many interfaces but inherit from only one class',
              },
              { id: 'd', text: 'Interfaces must be sealed' },
            ],
            correctOption: 'c',
            explanation:
              'C# has single class inheritance but unlimited interface implementation, which is why interfaces model capabilities.',
          },
          {
            id: 'csharp-oop:4',
            type: 'select',
            question: 'What does this print?',
            code: `class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public override string Speak() => "Woof"; }
Animal pet = new Dog();
Console.WriteLine(pet.Speak());`,
            options: [
              { id: 'a', text: 'Woof', mono: true },
              { id: 'b', text: '...', mono: true },
              { id: 'c', text: 'Compile error', mono: true },
              { id: 'd', text: 'Dog', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'virtual and override give runtime dispatch, so the Dog implementation runs even through an Animal-typed reference.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-functional',
    title: 'C# Functional programming',
    description: 'Lambdas, closures, LINQ, immutability and composition.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'csharp-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'csharp-functional:1',
            type: 'select',
            question: 'What does this print?',
            code: `var nums = new[] { 1, 2, 3, 4 };
var evens = nums.Where(n => n % 2 == 0).Select(n => n * 10);
Console.WriteLine(string.Join(",", evens));`,
            options: [
              { id: 'a', text: '2,4', mono: true },
              { id: 'b', text: '20,40', mono: true },
              { id: 'c', text: '10,20,30,40', mono: true },
              { id: 'd', text: '1,2,3,4', mono: true },
            ],
            correctOption: 'b',
            explanation: 'Where keeps 2 and 4, then Select multiplies each by 10, giving 20 and 40.',
          },
          {
            id: 'csharp-functional:2',
            type: 'assist',
            question: 'What is a closure in C#?',
            options: [
              { id: 'a', text: 'A class that cannot be inherited' },
              { id: 'b', text: 'A method that returns void' },
              { id: 'c', text: 'An iterator built with yield' },
              {
                id: 'd',
                text: 'A lambda or local function that captures variables from its enclosing scope',
              },
            ],
            correctOption: 'd',
            explanation:
              'The compiler lifts captured variables into a generated class, so the delegate keeps them alive after the outer method returns.',
          },
          {
            id: 'csharp-functional:3',
            type: 'select',
            question: 'What does this print?',
            code: `Func<int, int> square = x => x * x;
int result = new[] { 1, 2, 3 }.Select(square).Sum();
Console.WriteLine(result);`,
            options: [
              { id: 'a', text: '6', mono: true },
              { id: 'b', text: '9', mono: true },
              { id: 'c', text: '14', mono: true },
              { id: 'd', text: '36', mono: true },
            ],
            correctOption: 'c',
            explanation: 'Select squares 1, 4 and 9, and Sum adds them to 14.',
          },
          {
            id: 'csharp-functional:4',
            type: 'assist',
            question: 'Which LINQ operator folds a sequence into a single accumulator value?',
            options: [
              { id: 'a', text: 'Aggregate', mono: true },
              { id: 'b', text: 'Select', mono: true },
              { id: 'c', text: 'Where', mono: true },
              { id: 'd', text: 'Distinct', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Aggregate applies a combining function pairwise; Select maps, Where filters and Distinct deduplicates.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-concurrency',
    title: 'C# Concurrency & pub/sub',
    description: 'Async/await, tasks, races, events and channels.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'csharp-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'csharp-concurrency:1',
            type: 'assist',
            question: 'What does `await` do inside an async C# method?',
            options: [
              { id: 'a', text: 'Blocks the current thread until the task completes' },
              { id: 'b', text: 'Starts a new thread for the continuation' },
              { id: 'c', text: 'Suspends the method and resumes it when the awaited task finishes' },
              { id: 'd', text: 'Cancels the awaited task' },
            ],
            correctOption: 'c',
            explanation:
              'await returns control to the caller while the task runs, then continues after it completes; it does not create a thread.',
          },
          {
            id: 'csharp-concurrency:2',
            type: 'select',
            question: 'Why can this print a value below 100?',
            code: `var counter = 0;
var tasks = Enumerable.Range(0, 100).Select(_ => Task.Run(() => counter++));
await Task.WhenAll(tasks);
Console.WriteLine(counter);`,
            options: [
              { id: 'a', text: 'Task.Run swallows exceptions' },
              { id: 'b', text: 'counter++ is not atomic, so concurrent updates race' },
              { id: 'c', text: 'Enumerable.Range stops early' },
              { id: 'd', text: 'WhenAll cancels the tasks' },
            ],
            correctOption: 'b',
            explanation:
              'A read-modify-write on an int is not atomic; Interlocked.Increment or a lock prevents lost updates.',
          },
          {
            id: 'csharp-concurrency:3',
            type: 'assist',
            question: 'How does a C# event differ from a plain delegate field?',
            options: [
              {
                id: 'a',
                text: 'An event restricts outside code to subscribing and unsubscribing, while a delegate field lets anyone invoke or overwrite it',
              },
              { id: 'b', text: 'Events are value types' },
              { id: 'c', text: 'Delegates can only reference static methods' },
              { id: 'd', text: 'Events always run on a background thread' },
            ],
            correctOption: 'a',
            explanation:
              'The event keyword wraps the delegate invocation list, so only the declaring type can raise it.',
          },
          {
            id: 'csharp-concurrency:4',
            type: 'select',
            question: 'What role does Channel play in this snippet?',
            code: `var channel = Channel.CreateUnbounded<int>();
await channel.Writer.WriteAsync(42);
int value = await channel.Reader.ReadAsync();`,
            options: [
              { id: 'a', text: 'A lock that serializes threads' },
              { id: 'b', text: 'A network socket for HTTP' },
              { id: 'c', text: 'An event that fires once' },
              { id: 'd', text: 'A thread-safe producer/consumer queue' },
            ],
            correctOption: 'd',
            explanation: 'Channels pass values between async producers and consumers without manual locking.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-machine-coding',
    title: 'C# Machine coding',
    description: 'Picking data structures and APIs for caches, retries, debouncing and parsing.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'csharp-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'csharp-machine-coding:1',
            type: 'assist',
            question: 'You need an LRU cache in C#. Which pair of structures gives O(1) get and put?',
            options: [
              { id: 'a', text: 'List<T> plus Dictionary<K, V>', mono: true },
              {
                id: 'b',
                text: 'LinkedList<T> plus Dictionary<K, LinkedListNode<T>>',
                mono: true,
              },
              { id: 'c', text: 'SortedDictionary<K, V> alone', mono: true },
              { id: 'd', text: 'Queue<T> plus HashSet<T>', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The dictionary finds a node in O(1); the linked list moves it to the front and evicts the tail.',
          },
          {
            id: 'csharp-machine-coding:2',
            type: 'select',
            question: 'What delay does this retry loop use between attempts?',
            code: `public async Task<T> Retry<T>(Func<Task<T>> op)
{
    for (var attempt = 0; ; attempt++)
    {
        try { return await op(); }
        catch when (attempt < 2) { await Task.Delay(100 << attempt); }
    }
}`,
            options: [
              { id: 'a', text: 'A fixed 100 ms' },
              { id: 'b', text: 'Linear: 100 ms, then 200 ms, then 300 ms' },
              { id: 'c', text: 'No delay at all' },
              { id: 'd', text: 'Exponential: 100 ms, then 200 ms, with at most 3 attempts' },
            ],
            correctOption: 'd',
            explanation:
              '100 << attempt doubles the wait each time, and the exception filter stops catching after the third attempt.',
          },
          {
            id: 'csharp-machine-coding:3',
            type: 'assist',
            question: 'You want to debounce search requests as the user types. Which approach is simplest?',
            options: [
              {
                id: 'a',
                text: 'Start a Task.Delay per keystroke and cancel the previous one with a CancellationTokenSource',
              },
              { id: 'b', text: 'Wrap the request in a lock' },
              { id: 'c', text: 'Sort the keystrokes before sending' },
              { id: 'd', text: 'Use Interlocked.Increment on a counter' },
            ],
            correctOption: 'a',
            explanation:
              'Cancelling the pending delay on every keystroke means only the last pause triggers a request.',
          },
          {
            id: 'csharp-machine-coding:4',
            type: 'select',
            question: 'What does this query produce?',
            code: `var errors = File.ReadLines("app.log")
    .Where(l => l.Contains("ERROR"))
    .GroupBy(l => l.Split(' ')[0])
    .Select(g => (Host: g.Key, Count: g.Count()));`,
            options: [
              { id: 'a', text: 'All log lines sorted by host' },
              { id: 'b', text: 'The first ERROR line only' },
              { id: 'c', text: 'One count per leading token of each ERROR line' },
              { id: 'd', text: 'A dictionary of every line' },
            ],
            correctOption: 'c',
            explanation:
              'Where filters, GroupBy buckets by the first token, and Select projects each bucket to a host and its count.',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-strings',
    title: 'C# Strings & text',
    description: 'Immutable UTF-16 strings, ranges, interpolation and escaping.',
    color: '#ffc800',
    lessons: [
      {
        id: 'csharp-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'csharp-strings:1',
            type: 'assist',
            question: 'Which statement about .NET strings is correct?',
            options: [
              { id: 'a', text: 'string is an immutable sealed reference type, and Length counts UTF-16 code units.' },
              { id: 'b', text: 'string is a mutable array of chars.' },
              { id: 'c', text: 'Length counts Unicode code points.' },
              { id: 'd', text: 'string is a value type stored on the stack.' },
            ],
            correctOption: 'a',
            explanation:
              'Every operation returns a new string, and non-BMP characters take two UTF-16 code units (a surrogate pair); literals are interned.',
          },
          {
            id: 'csharp-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `string s = "John Smith";
int i = s.IndexOf(' ');
Console.WriteLine(s[..i] + "|" + s[(i + 1)..]);`,
            options: [
              { id: 'a', text: 'John|Smith', mono: true },
              { id: 'b', text: 'John Smith|', mono: true },
              { id: 'c', text: '|Smith', mono: true },
              { id: 'd', text: 'Smith|John', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'IndexOf finds the space at index 4; s[..i] is the part before it, s[(i + 1)..] the part after, and + concatenates them with a bar.',
          },
          {
            id: 'csharp-strings:3',
            type: 'assist',
            question: 'With `double price = 3.14159;`, which interpolation right-aligns it in 8 columns with two decimals?',
            options: [
              { id: 'a', text: '$"{price,8:F2}"', mono: true },
              { id: 'b', text: '$"{price:F2,8}"', mono: true },
              { id: 'c', text: '$"{price:8F2}"', mono: true },
              { id: 'd', text: '$"{price:0.00}"', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The alignment (8) comes before the colon and the format (F2) after it; the other orders format the number differently, and no alignment just formats it.',
          },
          {
            id: 'csharp-strings:4',
            type: 'select',
            question: 'What does this print?',
            code: `string s = "hello";
s.Replace("l", "L");
Console.WriteLine(s);`,
            options: [
              { id: 'a', text: 'hello', mono: true },
              { id: 'b', text: 'heLLo', mono: true },
              { id: 'c', text: 'HeLLo', mono: true },
              { id: 'd', text: 'hellohello', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Strings are immutable: Replace returns a new string and s is unchanged unless you assign it, as in s = s.Replace("l", "L").',
          },
        ],
      },
    ],
  },
  {
    id: 'csharp-stdlib',
    title: 'C# Standard library',
    description: 'The BCL collections, file I/O, JSON and regular expressions.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'csharp-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'csharp-collections-framework:1',
            type: 'assist',
            question: 'You need unique items kept sorted, with fast membership and range queries. Which type fits?',
            options: [
              { id: 'a', text: 'SortedSet<T>', mono: true },
              { id: 'b', text: 'HashSet<T>', mono: true },
              { id: 'c', text: 'List<T>', mono: true },
              { id: 'd', text: 'Queue<T>', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'SortedSet is a red-black tree: ordered enumeration, O(log n) add and contains, and range views; HashSet is unordered and List allows duplicates.',
          },
          {
            id: 'csharp-collections-framework:2',
            type: 'assist',
            question: 'Which statement about Dictionary<TKey, TValue> lookup is correct?',
            options: [
              {
                id: 'a',
                text: 'Average O(1), worst-case O(n) when keys collide, and keys must not change their hash while stored.',
              },
              { id: 'b', text: 'Always O(1) with no worst case.' },
              { id: 'c', text: 'O(log n) because keys are sorted.' },
              { id: 'd', text: 'Duplicate keys are silently merged by Add.' },
            ],
            correctOption: 'a',
            explanation:
              'It is a hash table: the hash picks a bucket, collisions put several entries in one bucket, and mutating a key after insertion makes it unreachable. Add throws on a duplicate key; the indexer overwrites.',
          },
          {
            id: 'csharp-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `var q = new Queue<int>();
q.Enqueue(1);
q.Enqueue(2);
q.Enqueue(3);
q.Dequeue();
q.Enqueue(4);
Console.WriteLine($"{q.Peek()} {q.Count}");`,
            options: [
              { id: 'a', text: '2 3', mono: true },
              { id: 'b', text: '1 3', mono: true },
              { id: 'c', text: '2 4', mono: true },
              { id: 'd', text: '4 3', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Dequeue removes the oldest item (1) and Peek shows the new front (2); after enqueuing 4 the queue holds 2, 3 and 4.',
          },
          {
            id: 'csharp-collections-framework:4',
            type: 'select',
            question: 'What happens when this loop runs?',
            code: `var list = new List<int> { 1, 2, 3 };
foreach (var n in list)
{
    if (n == 2) list.Remove(n);
}`,
            options: [
              { id: 'a', text: 'InvalidOperationException: the collection was modified during enumeration' },
              { id: 'b', text: 'It ends with 1 and 3 in the list.' },
              { id: 'c', text: 'It removes 2 and finishes normally.' },
              { id: 'd', text: 'It loops forever.' },
            ],
            correctOption: 'a',
            explanation:
              'List enumerators are fail-fast: Remove bumps the version and the next MoveNext throws; iterate over a copy or use RemoveAll outside the loop.',
          },
        ],
      },
      {
        id: 'csharp-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'csharp-stdlib-tour:1',
            type: 'select',
            question: 'What does this print?',
            code: `Console.WriteLine($"{Math.Round(2.5)} {Math.Round(3.5)} {Math.Round(2.5, MidpointRounding.AwayFromZero)}");`,
            options: [
              { id: 'a', text: '2 4 3', mono: true },
              { id: 'b', text: '3 4 3', mono: true },
              { id: 'c', text: '2 3 3', mono: true },
              { id: 'd', text: '3 3 2', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The default midpoint rule is ToEven, so 2.5 goes to 2 and 3.5 to 4; AwayFromZero gives the schoolbook 3.',
          },
          {
            id: 'csharp-stdlib-tour:2',
            type: 'assist',
            question: 'How does File.ReadLines differ from File.ReadAllLines?',
            options: [
              { id: 'a', text: 'ReadLines is lazy and streams the file; ReadAllLines loads every line into an array first.' },
              { id: 'b', text: 'They are identical; only the name differs.' },
              { id: 'c', text: 'ReadLines reads binary data.' },
              { id: 'd', text: 'ReadAllLines is lazy and ReadLines is eager.' },
            ],
            correctOption: 'a',
            explanation:
              'The lazy version keeps the file open until the sequence is fully enumerated, which is better for large logs but means it must be consumed or disposed promptly.',
          },
          {
            id: 'csharp-stdlib-tour:3',
            type: 'assist',
            question: 'You need one property from a JSON string without defining a class. Which API is the direct fit?',
            options: [
              { id: 'a', text: 'JsonDocument.Parse(json) then RootElement.GetProperty("name").GetString()', mono: true },
              { id: 'b', text: 'JsonSerializer.Deserialize<object>(json)', mono: true },
              { id: 'c', text: 'XmlDocument.LoadXml(json)', mono: true },
              { id: 'd', text: 'Regex.Match(json, "name")', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The document model gives a read-only DOM to navigate, while Deserialize<T> is for mapping the whole payload to a type; remember to dispose the document.',
          },
          {
            id: 'csharp-stdlib-tour:4',
            type: 'select',
            question: 'What does this print?',
            code: `var m = Regex.Match("order-42", @"(\\w+)-(\\d+)");
Console.WriteLine($"{m.Groups[1].Value}:{m.Groups[2].Value}");`,
            options: [
              { id: 'a', text: 'order:42', mono: true },
              { id: 'b', text: '42:order', mono: true },
              { id: 'c', text: 'order-42:', mono: true },
              { id: 'd', text: ':42', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Group 1 captures the word before the hyphen and group 2 the digits after it; the hyphen is not a word character, so \\w+ stops exactly there.',
          },
        ],
      },
    ],
  },
];
