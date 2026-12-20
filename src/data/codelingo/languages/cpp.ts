/**
 * CodeLingo: the C++ playground course.
 *
 * Eleven units follow the shared language roadmap: fundamentals, control flow,
 * collections, OOP, functional style, concurrency, machine coding, strings and
 * the standard library. Each lesson is four multiple-choice challenges in the
 * Duolingo format.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const CPP_UNITS: CodeLingoUnit[] = [
  {
    id: 'cpp-overview',
    title: 'C++ Overview',
    description: 'What the language is, where it runs and how it treats types and memory.',
    color: '#58cc02',
    lessons: [
      {
        id: 'cpp-overview',
        title: 'What C++ is',
        challenges: [
          {
            id: 'cpp-overview:1',
            type: 'assist',
            question: 'Where can C++ code run?',
            options: [
              { id: 'a', text: 'Only inside web browsers, like JavaScript' },
              {
                id: 'b',
                text: 'On almost any platform - operating systems, browsers, games, embedded chips - compiled to native code',
              },
              { id: 'c', text: 'Only on the Java virtual machine' },
              { id: 'd', text: 'Only on servers, never on small devices' },
            ],
            correctOption: 'b',
            explanation:
              'C++ compiles ahead of time to machine code for the target, so it reaches microcontrollers, desktops and data centers; the platform supplies system APIs, not a language runtime.',
          },
          {
            id: 'cpp-overview:2',
            type: 'select',
            question: 'What does "statically typed" mean in C++?',
            options: [
              { id: 'a', text: 'Types are attached to values and checked while the program runs' },
              {
                id: 'b',
                text: 'Every expression has a type known at compile time, and the compiler checks it before the program runs',
              },
              { id: 'c', text: 'Variables can hold any type and change type freely' },
              { id: 'd', text: 'The programmer writes types only in comments' },
            ],
            correctOption: 'b',
            explanation:
              'Declarations give each name a type, and the compiler rejects code that does not fit; a few implicit conversions still happen, which is why warnings matter.',
          },
          {
            id: 'cpp-overview:3',
            type: 'assist',
            question: 'Which statement about C++ memory and execution is true?',
            options: [
              { id: 'a', text: 'A garbage collector frees objects that are no longer used' },
              {
                id: 'b',
                text: 'Local objects are destroyed at the end of their scope, while heap objects are freed by whatever owns them - often an RAII type',
              },
              { id: 'c', text: 'Every object lives on the heap until the program exits' },
              { id: 'd', text: 'C++ runs on a virtual machine that manages memory for it' },
            ],
            correctOption: 'b',
            explanation:
              'Lifetimes are deterministic: stack objects die at scope exit and heap objects are released by their owner (a smart pointer, container or destructor). There is no garbage collector.',
          },
          {
            id: 'cpp-overview:4',
            type: 'select',
            question: 'What do templates let you write?',
            options: [
              { id: 'a', text: 'Code that is interpreted at runtime instead of compiled' },
              {
                id: 'b',
                text: 'A function or class parameterized by type, instantiated by the compiler for each type you use',
              },
              { id: 'c', text: 'Code that only works with one fixed type' },
              { id: 'd', text: 'A way to skip type checking entirely' },
            ],
            correctOption: 'b',
            explanation:
              'The compiler stamps out a concrete version per type argument, so generic code keeps static typing and usually costs nothing at runtime - the "zero-cost abstraction" idea.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-basics',
    title: 'C++ Basics',
    description: 'References, strings, const and the type system you use every day.',
    color: '#58cc02',
    lessons: [
      {
        id: 'cpp-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'cpp-basics:1',
            type: 'select',
            question: 'What is `a` at the end of this program?',
            code: `void byValue(int x) { x = 10; }
void byRef(int& x)  { x = 10; }

int main() {
  int a = 0;
  byValue(a);
  byRef(a);
}`,
            options: [
              { id: 'a', text: '0' },
              { id: 'b', text: '10' },
              { id: 'c', text: '20' },
              { id: 'd', text: 'Undefined behavior' },
            ],
            correctOption: 'b',
            explanation:
              'byValue receives a copy, so its assignment is lost; byRef aliases a, so writing through the reference updates the original.',
          },
          {
            id: 'cpp-basics:2',
            type: 'assist',
            question:
              'Which declaration promises callers that a member function will not modify the object?',
            options: [
              { id: 'a', text: 'void size();', mono: true },
              { id: 'b', text: 'const int size();', mono: true },
              { id: 'c', text: 'void size() const;', mono: true },
              { id: 'd', text: 'static void size();', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'The trailing const qualifies this, so the function is callable on const objects and may not change them; a const return type says nothing about the object.',
          },
          {
            id: 'cpp-basics:3',
            type: 'select',
            question: 'What makes modifying `s` safe while writing through `p` is not?',
            code: `std::string s = "hi";
s += '!';              // s is now "hi!"

const char* p = "hi";  // literal, not writable
// p[0] = 'H';         // undefined behavior`,
            options: [
              { id: 'a', text: 'String literals are allocated on the heap.' },
              { id: 'b', text: 'char pointers are always read-only.' },
              { id: 'c', text: 'std::string is a reference type.' },
              {
                id: 'd',
                text: 'std::string owns a resizable buffer; the literal has static storage that must not be written.',
              },
            ],
            correctOption: 'd',
            explanation:
              'std::string manages its own heap buffer and can grow it, while a string literal lives in static storage and writing to it is undefined behavior.',
          },
          {
            id: 'cpp-basics:4',
            type: 'assist',
            question: 'What does `std::optional<T>` add over a plain `T`?',
            options: [
              {
                id: 'a',
                text: 'It can represent a missing value explicitly, without a sentinel or heap allocation.',
              },
              { id: 'b', text: 'It makes T immutable after construction.' },
              { id: 'c', text: 'It stores T on the heap and shares it.' },
              { id: 'd', text: 'It throws when the value is read twice.' },
            ],
            correctOption: 'a',
            explanation:
              'optional holds the value inline plus an engaged flag, so absence becomes part of the type instead of a magic value like -1.',
          },
        ],
      },
      {
        id: 'cpp-fundamentals-values',
        title: 'Values & equality',
        challenges: [
          {
            id: 'cpp-fundamentals-values:1',
            type: 'select',
            question: 'What does this print?',
            code: `std::cout << (0.1 + 0.2 == 0.3);`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'true, because the math is exact' },
              { id: 'd', text: 'undefined behavior' },
            ],
            correctOption: 'b',
            explanation:
              'Binary floating point cannot represent 0.1, 0.2 or 0.3 exactly, so the sum is 0.30000000000000004 and the comparison is false, printed as 0. Compare with a tolerance instead.',
          },
          {
            id: 'cpp-fundamentals-values:2',
            type: 'select',
            question: 'What does this print?',
            code: `std::cout << 7 / 2 << ' ' << 7 % 2 << ' ' << 7 / 2.0;`,
            options: [
              { id: 'a', text: '3 1 3.5', mono: true },
              { id: 'b', text: '3.5 1 3.5', mono: true },
              { id: 'c', text: '4 1 3.5', mono: true },
              { id: 'd', text: '3 1 3', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Both operands of 7 / 2 are int, so integer division truncates toward zero; mixing in 2.0 makes the last division floating point, and % is the remainder.',
          },
          {
            id: 'cpp-fundamentals-values:3',
            type: 'assist',
            question: 'What does this print?',
            code: `int a = -1;
unsigned b = 1;
std::cout << (a < b);`,
            options: [
              { id: 'a', text: '1, because -1 is less than 1' },
              { id: 'b', text: '0, because -1 is converted to a huge unsigned value' },
              { id: 'c', text: 'It does not compile.' },
              { id: 'd', text: 'Undefined behavior' },
            ],
            correctOption: 'b',
            explanation:
              'In a mixed comparison the int is converted to unsigned, and -1 becomes the largest unsigned value, so a < b is false. Compilers warn about this with -Wsign-compare.',
          },
          {
            id: 'cpp-fundamentals-values:4',
            type: 'assist',
            question: 'Two vectors with the same elements: what does `a == b` yield?',
            code: `std::vector<int> a{1, 2};
std::vector<int> b{1, 2};
bool same = (a == b);`,
            options: [
              { id: 'a', text: 'The addresses of the two vectors are compared.' },
              { id: 'b', text: 'It compares element by element and yields true.' },
              { id: 'c', text: 'It does not compile: vectors cannot be compared.' },
              { id: 'd', text: 'It compares only their sizes.' },
            ],
            correctOption: 'b',
            explanation:
              'Each type defines what == means: std::vector compares sizes then elements, std::string compares text, and pointers compare addresses. Equality is an operation of the type, not a universal bit comparison.',
          },
        ],
      },
      {
        id: 'cpp-fundamentals-raii',
        title: 'RAII & resources',
        challenges: [
          {
            id: 'cpp-fundamentals-raii:1',
            type: 'assist',
            question: 'What is the core idea of RAII?',
            options: [
              { id: 'a', text: 'Allocate everything at program start and never free it' },
              {
                id: 'b',
                text: 'Tie a resource to an object: the constructor acquires it and the destructor releases it',
              },
              { id: 'c', text: 'Use a garbage collector for every allocation' },
              { id: 'd', text: 'Only use stack memory, never the heap' },
            ],
            correctOption: 'b',
            explanation:
              'RAII (Resource Acquisition Is Initialization) makes lifetime automatic: when the object leaves scope, its destructor releases the file, lock, socket or memory it owns.',
          },
          {
            id: 'cpp-fundamentals-raii:2',
            type: 'select',
            question: 'What does this print?',
            code: `struct Guard {
  Guard()  { std::cout << "acquire "; }
  ~Guard() { std::cout << "release "; }
};

int main() {
  Guard g;
  std::cout << "use ";
}`,
            options: [
              { id: 'a', text: 'acquire use release', mono: true },
              { id: 'b', text: 'acquire release use', mono: true },
              { id: 'c', text: 'use acquire release', mono: true },
              { id: 'd', text: 'release acquire use', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The constructor runs when g is created, the body prints "use", and the destructor runs automatically when main returns - no explicit cleanup call.',
          },
          {
            id: 'cpp-fundamentals-raii:3',
            type: 'select',
            question: 'What happens to the mutex here?',
            code: `void update() {
  std::lock_guard lock(m);
  throw std::runtime_error("boom");
}`,
            options: [
              { id: 'a', text: 'It stays locked forever.' },
              { id: 'b', text: 'It is unlocked when the stack unwinds and the guard is destroyed.' },
              { id: 'c', text: 'The program aborts before unlocking.' },
              { id: 'd', text: 'The mutex is destroyed together with the guard.' },
            ],
            correctOption: 'b',
            explanation:
              'Throwing unwinds the stack, destroying local objects on the way out. The destructor of lock_guard unlocks, which is why RAII beats a manual lock/unlock pair around code that can throw.',
          },
          {
            id: 'cpp-fundamentals-raii:4',
            type: 'assist',
            question: 'Why prefer `std::unique_ptr<T>` over raw `new` and `delete`?',
            options: [
              { id: 'a', text: 'It runs faster than a raw pointer' },
              {
                id: 'b',
                text: 'Its destructor deletes the owned object on every exit path, including early returns and exceptions',
              },
              { id: 'c', text: 'It allows two owners to delete the same object safely' },
              { id: 'd', text: 'It stores the object on the stack' },
            ],
            correctOption: 'b',
            explanation:
              'A unique_ptr owns exactly one object and deletes it exactly once at scope exit; copying is disabled, so a double delete cannot happen, and get() still lends the raw address.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-types',
    title: 'C++ Types & Access',
    description: 'Fundamental versus compound types, overflow and the three access levels.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'cpp-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'cpp-primitive-types:1',
            type: 'assist',
            question: 'Which of these is a fundamental type in C++?',
            options: [
              { id: 'a', text: 'std::string', mono: true },
              { id: 'b', text: 'int', mono: true },
              { id: 'c', text: 'std::vector<int>', mono: true },
              { id: 'd', text: 'std::array<int, 3>', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Fundamental types are the arithmetic types (bool, char variants, integers, floating), void and nullptr_t. The others are library class types.',
          },
          {
            id: 'cpp-primitive-types:2',
            type: 'select',
            question: 'What does the standard guarantee about sizeof(int)?',
            options: [
              { id: 'a', text: 'Exactly 4 bytes' },
              { id: 'b', text: 'At least 16 bits' },
              { id: 'c', text: 'Exactly 32 bits' },
              { id: 'd', text: 'Nothing at all' },
            ],
            correctOption: 'b',
            explanation:
              'Only minimums and relative sizes are guaranteed. <cstdint> offers int32_t only when the platform has a 32-bit type.',
          },
          {
            id: 'cpp-primitive-types:3',
            type: 'select',
            question: 'What happens on unsigned int overflow in C++?',
            options: [
              { id: 'a', text: 'Undefined behavior' },
              { id: 'b', text: 'It wraps modulo 2^N' },
              { id: 'c', text: 'It throws std::overflow_error' },
              { id: 'd', text: 'It saturates' },
            ],
            correctOption: 'b',
            explanation:
              'Unsigned arithmetic is defined modulo 2^N, which is why hashing relies on it. Signed overflow is undefined behavior.',
          },
          {
            id: 'cpp-primitive-types:4',
            type: 'assist',
            question: 'Which of these is a compound type?',
            options: [
              { id: 'a', text: 'bool', mono: true },
              { id: 'b', text: 'double', mono: true },
              { id: 'c', text: 'int&', mono: true },
              { id: 'd', text: 'char', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Compound types are built from other types: references, pointers, arrays, functions, classes and enums.',
          },
        ],
      },
      {
        id: 'cpp-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'cpp-access-modifiers:1',
            type: 'select',
            question: 'What is the default member access in a class versus a struct?',
            options: [
              { id: 'a', text: 'Both private' },
              { id: 'b', text: 'class private, struct public' },
              { id: 'c', text: 'class public, struct private' },
              { id: 'd', text: 'Both public' },
            ],
            correctOption: 'b',
            explanation:
              'The only difference between class and struct is the default access (and default inheritance): private for class, public for struct.',
          },
          {
            id: 'cpp-access-modifiers:2',
            type: 'assist',
            question: 'Which is NOT an inheritance access specifier in C++?',
            options: [
              { id: 'a', text: 'public' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'private' },
              { id: 'd', text: 'internal' },
            ],
            correctOption: 'd',
            explanation:
              'C++ has public, protected and private inheritance; the specifier caps the visibility of inherited members.',
          },
          {
            id: 'cpp-access-modifiers:3',
            type: 'select',
            question: 'Who can read a protected member of Base?',
            options: [
              { id: 'a', text: 'Any code' },
              { id: 'b', text: 'Only Base itself' },
              { id: 'c', text: 'Base, its friends and derived classes' },
              { id: 'd', text: 'Only the same namespace' },
            ],
            correctOption: 'c',
            explanation:
              'protected sits between private and public: the class, its friends and its derived classes can access it.',
          },
          {
            id: 'cpp-access-modifiers:4',
            type: 'assist',
            question: 'What does a friend declaration do?',
            options: [
              { id: 'a', text: 'Makes a class final' },
              { id: 'b', text: 'Grants a function or class access to private and protected members' },
              { id: 'c', text: 'Exports a class from the module' },
              { id: 'd', text: 'Makes members public to subclasses only' },
            ],
            correctOption: 'b',
            explanation:
              'friend is not inherited: it is a one-way grant of access from the class that names it.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-control',
    title: 'C++ Control flow',
    description: 'Loops, branches, functions and exceptions.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'cpp-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'cpp-control:1',
            type: 'select',
            question: 'How many lines does this loop print before it stops?',
            code: `for (unsigned i = 3; i >= 0; --i) {
  std::cout << i << ' ';
}`,
            options: [
              { id: 'a', text: '4' },
              { id: 'b', text: '3' },
              { id: 'c', text: 'It never stops: unsigned wraps around.' },
              { id: 'd', text: 'It does not compile.' },
            ],
            correctOption: 'c',
            explanation:
              'An unsigned value is never negative, so i >= 0 stays true; after 0 it wraps to the maximum value and keeps going.',
          },
          {
            id: 'cpp-control:2',
            type: 'assist',
            question:
              'Which catch clause catches the exception by reference, preserving its dynamic type and message?',
            options: [
              { id: 'a', text: 'catch (std::runtime_error e)', mono: true },
              { id: 'b', text: 'catch (const std::runtime_error& e)', mono: true },
              { id: 'c', text: 'catch (std::runtime_error* e)', mono: true },
              { id: 'd', text: 'catch (...)', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'A reference binds to the thrown object without copying or slicing; by value copies it, a pointer clause does not match a thrown object, and ... discards the message.',
          },
          {
            id: 'cpp-control:3',
            type: 'select',
            question: 'What is `v[0]` after this loop?',
            code: `std::vector<int> v{1, 2, 3};
for (int x : v) {
  x *= 2;
}`,
            options: [
              { id: 'a', text: '1' },
              { id: 'b', text: '2' },
              { id: 'c', text: '6' },
              { id: 'd', text: 'It does not compile.' },
            ],
            correctOption: 'a',
            explanation:
              'The range-for variable is a copy of each element; declaring it as int& x would modify the vector in place.',
          },
          {
            id: 'cpp-control:4',
            type: 'assist',
            question:
              'What is the key difference between passing a large `std::vector` by value and by const reference?',
            options: [
              { id: 'a', text: 'A const reference copies the vector but forbids changes.' },
              { id: 'b', text: 'Passing by value is always faster.' },
              { id: 'c', text: 'A const reference transfers ownership to the callee.' },
              {
                id: 'd',
                text: 'Passing by value copies every element; a const reference borrows them without copying.',
              },
            ],
            correctOption: 'd',
            explanation:
              'The by-value parameter runs the copy constructor, while const std::vector<int>& binds to the caller object and promises not to modify it.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-collections',
    title: 'C++ Collections',
    description: 'The STL containers you reach for every day.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'cpp-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'cpp-collections:1',
            type: 'select',
            question: 'Which statement about these containers is true?',
            code: `std::map<std::string, int> ordered;
std::unordered_map<std::string, int> hashed;`,
            options: [
              {
                id: 'a',
                text: 'ordered keeps keys sorted with O(log n) operations; hashed gives average O(1) with no key order.',
              },
              { id: 'b', text: 'hashed keeps keys sorted.' },
              { id: 'c', text: 'ordered has average O(1) lookup.' },
              { id: 'd', text: 'Both store unique values but allow duplicate keys.' },
            ],
            correctOption: 'a',
            explanation:
              'std::map is a balanced tree, so iteration is ordered and operations are logarithmic; unordered_map is a hash table, fast on average but unordered.',
          },
          {
            id: 'cpp-collections:2',
            type: 'assist',
            question: 'You need fast push and pop at both ends of a sequence. Which container fits best?',
            options: [
              { id: 'a', text: 'std::vector', mono: true },
              { id: 'b', text: 'std::deque', mono: true },
              { id: 'c', text: 'std::forward_list', mono: true },
              { id: 'd', text: 'std::set', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'std::deque uses segmented storage with O(1) insert and erase at both ends; std::vector pays O(n) when pushing or popping at the front.',
          },
          {
            id: 'cpp-collections:3',
            type: 'select',
            question: 'What order does `v` end in?',
            code: `std::vector<int> v{3, 1, 4, 1, 5};
std::sort(v.begin(), v.end(), [](int a, int b) {
  return a > b;
});`,
            options: [
              { id: 'a', text: '1 1 3 4 5' },
              { id: 'b', text: '3 1 4 1 5 (unchanged)' },
              { id: 'c', text: 'It does not compile.' },
              { id: 'd', text: '5 4 3 1 1' },
            ],
            correctOption: 'd',
            explanation:
              'The comparator answers whether a should come before b; a > b puts larger values first, so the result is descending.',
          },
          {
            id: 'cpp-collections:4',
            type: 'assist',
            question:
              'A `std::vector` reallocates as it grows. What happens to iterators and references taken before a push_back that reallocates?',
            options: [
              { id: 'a', text: 'They are updated automatically to the new storage.' },
              { id: 'b', text: 'Only iterators are invalidated; references to elements stay valid.' },
              { id: 'c', text: 'They are invalidated, and using them is undefined behavior.' },
              { id: 'd', text: 'Nothing happens: vector never reallocates.' },
            ],
            correctOption: 'c',
            explanation:
              'Reallocation moves the elements to a new buffer, so every pointer, reference and iterator into the old storage dangles.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-oop',
    title: 'C++ OOP',
    description: 'Classes, inheritance, virtual dispatch and ownership.',
    color: '#ff9600',
    lessons: [
      {
        id: 'cpp-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'cpp-oop:1',
            type: 'select',
            question: 'What does this program print?',
            code: `struct Base { virtual void hi() { std::cout << "base"; } };
struct Derived : Base { void hi() override { std::cout << "derived"; } };

int main() {
  Base b; Derived d;
  Base& ref = d;
  ref.hi();
}`,
            options: [
              { id: 'a', text: 'base' },
              { id: 'b', text: 'derived' },
              { id: 'c', text: 'derivedbase' },
              { id: 'd', text: 'It does not compile.' },
            ],
            correctOption: 'b',
            explanation:
              'hi is virtual, so a call through a reference dispatches on the dynamic type, which is Derived.',
          },
          {
            id: 'cpp-oop:2',
            type: 'assist',
            question: 'Why should a polymorphic base class declare a virtual destructor?',
            options: [
              { id: 'a', text: 'So deleting a derived object through a base pointer runs the derived destructor.' },
              { id: 'b', text: 'So the base destructor runs before the derived one.' },
              { id: 'c', text: 'So the class cannot be copied.' },
              { id: 'd', text: 'So the compiler generates a default constructor.' },
            ],
            correctOption: 'a',
            explanation:
              'With a non-virtual destructor, delete basePtr is undefined behavior and skips the derived destructor, leaking whatever it owns.',
          },
          {
            id: 'cpp-oop:3',
            type: 'select',
            question: 'What happens to the int when `f` returns?',
            code: `void f() {
  auto owner = std::make_unique<int>(42);
  int* raw = owner.get();
  (void)raw;
}`,
            options: [
              { id: 'a', text: 'It leaks, because raw also points to it.' },
              { id: 'b', text: 'Both owner and raw delete it.' },
              { id: 'c', text: 'It is moved to a fresh heap block.' },
              { id: 'd', text: 'owner deletes it, leaving raw dangling.' },
            ],
            correctOption: 'd',
            explanation:
              'unique_ptr owns the allocation and deletes it at scope exit; get() only borrows the address and does not extend the lifetime.',
          },
          {
            id: 'cpp-oop:4',
            type: 'assist',
            question:
              'You want a base type that cannot be instantiated and forces derived types to implement `area()`. What do you write?',
            options: [
              { id: 'a', text: 'double area() { return 0; }', mono: true },
              { id: 'b', text: 'virtual double area() { return 0; }', mono: true },
              { id: 'c', text: 'virtual double area() = 0;', mono: true },
              { id: 'd', text: 'final double area();', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'A pure virtual function (= 0) makes the class abstract; a derived class must override it before it can be instantiated.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-functional',
    title: 'C++ Functional',
    description: 'Lambdas, algorithms and value semantics.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'cpp-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'cpp-functional:1',
            type: 'select',
            question: 'What does the last line print?',
            code: `int n = 1;
auto byValue = [n]() mutable { return ++n; };
auto byRef = [&n]() { return ++n; };

std::cout << byValue() << byValue();
std::cout << byRef();`,
            options: [
              { id: 'a', text: '232' },
              { id: 'b', text: '222' },
              { id: 'c', text: '233' },
              { id: 'd', text: '111' },
            ],
            correctOption: 'a',
            explanation:
              'The by-value capture is a persistent copy (mutable allows changing it), so it returns 2 then 3; the by-reference capture bumps n from 1 to 2.',
          },
          {
            id: 'cpp-functional:2',
            type: 'assist',
            question:
              'Which standard algorithm applies a function to every element and writes the results into another range?',
            options: [
              { id: 'a', text: 'std::accumulate', mono: true },
              { id: 'b', text: 'std::find_if', mono: true },
              { id: 'c', text: 'std::transform', mono: true },
              { id: 'd', text: 'std::sort', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'transform maps input to output; accumulate reduces to one value, find_if searches, and sort reorders.',
          },
          {
            id: 'cpp-functional:3',
            type: 'select',
            question: 'What is `total`?',
            code: `std::vector<int> v{1, 2, 3, 4};
int total = std::accumulate(v.begin(), v.end(), 0,
  [](int sum, int x) { return sum + x * 2; });`,
            options: [
              { id: 'a', text: '10' },
              { id: 'b', text: '20' },
              { id: 'c', text: '8' },
              { id: 'd', text: '24' },
            ],
            correctOption: 'b',
            explanation:
              'accumulate threads the running sum through the lambda, adding twice each element: 2 + 4 + 6 + 8 = 20.',
          },
          {
            id: 'cpp-functional:4',
            type: 'assist',
            question: 'What is the benefit of marking a member function `const`?',
            options: [
              { id: 'a', text: 'It runs at compile time.' },
              { id: 'b', text: 'It makes every member immutable.' },
              { id: 'c', text: 'It makes the function virtual.' },
              { id: 'd', text: 'It can be called on const objects and signals that it does not modify state.' },
            ],
            correctOption: 'd',
            explanation:
              'A const member treats this as const, so it is callable on const objects and documents that the observable state is unchanged.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-concurrency',
    title: 'C++ Concurrency',
    description: 'Threads, mutexes and sharing state safely.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'cpp-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'cpp-concurrency:1',
            type: 'select',
            question: 'What is wrong with this counter?',
            code: `int counter = 0;
void worker() {
  for (int i = 0; i < 1000; ++i) ++counter;
}
int main() {
  std::thread a(worker), b(worker);
  a.join(); b.join();
}`,
            options: [
              { id: 'a', text: '++counter from two threads is a data race; the result is undefined.' },
              { id: 'b', text: 'Threads cannot call the same function.' },
              { id: 'c', text: 'join must be called before starting the threads.' },
              { id: 'd', text: 'The loop must be a while loop.' },
            ],
            correctOption: 'a',
            explanation:
              '++counter is an unsynchronized read-modify-write on shared data; use std::atomic<int> or guard it with a mutex.',
          },
          {
            id: 'cpp-concurrency:2',
            type: 'assist',
            question:
              'Why prefer `std::lock_guard` or `std::scoped_lock` over calling `lock()` and `unlock()` by hand?',
            options: [
              { id: 'a', text: 'It makes the mutex recursive.' },
              { id: 'b', text: 'It is faster because it skips locking.' },
              { id: 'c', text: 'It lets several threads into the critical section at once.' },
              { id: 'd', text: 'It unlocks automatically on scope exit, even when an exception is thrown.' },
            ],
            correctOption: 'd',
            explanation:
              'RAII ties the unlock to the guard destructor, so early returns and exceptions cannot leave the mutex locked.',
          },
          {
            id: 'cpp-concurrency:3',
            type: 'select',
            question: 'Why does `cv.wait` take a predicate here?',
            code: `std::unique_lock lock(m);
cv.wait(lock, [&] { return !queue.empty(); });
auto item = queue.front();
queue.pop();`,
            options: [
              { id: 'a', text: 'To sort the queue.' },
              { id: 'b', text: 'To unlock the mutex permanently.' },
              { id: 'c', text: 'To re-check the condition after spurious wakeups before consuming an item.' },
              { id: 'd', text: 'To make the wait non-blocking.' },
            ],
            correctOption: 'c',
            explanation:
              'Condition variables may wake without a notification; the predicate re-tests the shared state while the lock is held.',
          },
          {
            id: 'cpp-concurrency:4',
            type: 'assist',
            question: 'Two threads lock mutex A then B, but in opposite orders. What can happen?',
            options: [
              { id: 'a', text: 'One thread automatically backs off.' },
              { id: 'b', text: 'A deadlock; lock in a consistent order or use std::scoped_lock.' },
              { id: 'c', text: 'The two mutexes are merged into one.' },
              { id: 'd', text: 'Nothing: mutexes are recursive.' },
            ],
            correctOption: 'b',
            explanation:
              'Each thread holds one mutex and waits for the other, forming a cycle that never resolves; a global lock order breaks it.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-machine-coding',
    title: 'C++ Machine coding',
    description: 'Designing small systems with the STL.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'cpp-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'cpp-machine-coding:1',
            type: 'assist',
            question: 'Which combination gives an LRU cache O(1) get and put in C++?',
            options: [
              { id: 'a', text: 'A sorted std::vector of keys with binary search.' },
              { id: 'b', text: 'std::list for recency plus std::unordered_map<Key, list::iterator>.', mono: true },
              { id: 'c', text: 'A single std::map keyed by insertion time.' },
              { id: 'd', text: 'std::stack plus a std::queue.' },
            ],
            correctOption: 'b',
            explanation:
              'The hash map finds an entry in O(1), and the list moves it to the front on use and drops the tail on eviction.',
          },
          {
            id: 'cpp-machine-coding:2',
            type: 'select',
            question: 'What does the while loop do in this sliding-window rate limiter?',
            code: `bool allow(std::deque<Time>& hits, Time now, int limit, Duration window) {
  while (!hits.empty() && now - hits.front() >= window) hits.pop_front();
  if (hits.size() >= limit) return false;
  hits.push_back(now);
  return true;
}`,
            options: [
              { id: 'a', text: 'It sorts the timestamps.' },
              { id: 'b', text: 'It blocks until a slot frees up.' },
              { id: 'c', text: 'It drops timestamps older than the window before the limit check.' },
              { id: 'd', text: 'It counts every request forever.' },
            ],
            correctOption: 'c',
            explanation:
              'Expiring old hits keeps the deque equal to the requests inside the last window, so the size check is exact.',
          },
          {
            id: 'cpp-machine-coding:3',
            type: 'select',
            question: 'What retry policy does this loop implement?',
            code: `auto delay = base;
for (int attempt = 0; attempt < maxAttempts; ++attempt) {
  if (tryRequest()) return true;
  std::this_thread::sleep_for(delay);
  delay = std::min(delay * 2, cap);
}
return false;`,
            options: [
              { id: 'a', text: 'Linear backoff.' },
              { id: 'b', text: 'A constant delay.' },
              { id: 'c', text: 'Random jitter with no growth.' },
              { id: 'd', text: 'Exponential backoff capped at cap.' },
            ],
            correctOption: 'd',
            explanation:
              'Each failure doubles the delay until min clamps it to cap, and the loop stops after maxAttempts tries.',
          },
          {
            id: 'cpp-machine-coding:4',
            type: 'assist',
            question: 'For a thread-safe in-process pub/sub broker in C++, which design is most direct?',
            options: [
              {
                id: 'a',
                text: 'A mutex-protected map from topic to callbacks, copying the callback list before invoking it outside the lock.',
              },
              { id: 'b', text: 'A global vector of callbacks with no lock.' },
              { id: 'c', text: 'One thread per subscriber that busy-waits on the map.' },
              { id: 'd', text: 'A stack of topics where subscribers pop messages.' },
            ],
            correctOption: 'a',
            explanation:
              'The mutex protects the registry, and invoking handlers after releasing it avoids deadlocks and long critical sections.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-strings',
    title: 'C++ Strings & text',
    description: 'std::string bytes, views and the text utilities in the STL.',
    color: '#ffc800',
    lessons: [
      {
        id: 'cpp-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'cpp-strings:1',
            type: 'assist',
            question: 'What best describes `std::string`?',
            options: [
              { id: 'a', text: 'An owning, mutable byte sequence: size() counts char bytes, not characters.' },
              { id: 'b', text: 'An immutable UTF-16 string.' },
              { id: 'c', text: 'A non-owning view over a string literal.' },
              { id: 'd', text: 'A sequence of grapheme clusters with Unicode indexing.' },
            ],
            correctOption: 'a',
            explanation:
              'It stores bytes and does not interpret the encoding, so UTF-8 text can have more bytes than characters; std::string_view is the non-owning alternative.',
          },
          {
            id: 'cpp-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `std::string s = "  hello world  ";
s.erase(0, s.find_first_not_of(' '));
s.erase(s.find_last_not_of(' ') + 1);
std::cout << '[' << s << ']' << '\\n';`,
            options: [
              { id: 'a', text: '[hello world]', mono: true },
              { id: 'b', text: '[  hello world  ]', mono: true },
              { id: 'c', text: '[hello world  ]', mono: true },
              { id: 'd', text: '[  hello world]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'find_first_not_of locates the first non-space and erase drops the prefix; the second erase cuts from just past the last non-space to the end.',
          },
          {
            id: 'cpp-strings:3',
            type: 'select',
            question: 'What does this print?',
            code: `std::cout << std::hex << 255 << ' '
          << std::setw(5) << std::setfill('0') << 42 << '\\n';`,
            options: [
              { id: 'a', text: 'ff 0002a', mono: true },
              { id: 'b', text: '255 0002a', mono: true },
              { id: 'c', text: 'ff 2a', mono: true },
              { id: 'd', text: 'ff 00002a', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'std::hex is sticky, so 42 also prints in hex as 2a, and setw(5) pads that to five columns with zeros; setw resets after one output but setfill does not.',
          },
          {
            id: 'cpp-strings:4',
            type: 'assist',
            question: 'What is wrong with `if (s.find("x") > 0)` as a presence check?',
            options: [
              {
                id: 'a',
                text: 'find returns npos (the maximum size_type) when absent, and npos > 0 is true; compare with std::string::npos.',
              },
              { id: 'b', text: 'find returns -1 as an int, so the comparison is fine.' },
              { id: 'c', text: 'find only searches the first character.' },
              { id: 'd', text: 'It throws when the substring is missing.' },
            ],
            correctOption: 'a',
            explanation:
              'npos is size_type(-1), the largest possible index, so a missing match passes a > 0 test; a match at index 0 also fails it, so compare with npos.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp-stdlib',
    title: 'C++ Standard library',
    description: 'The STL containers, algorithms and everyday headers.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'cpp-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'cpp-collections-framework:1',
            type: 'assist',
            question: 'Which standard container guarantees contiguous element storage?',
            options: [
              { id: 'a', text: 'std::vector', mono: true },
              { id: 'b', text: 'std::list', mono: true },
              { id: 'c', text: 'std::deque', mono: true },
              { id: 'd', text: 'std::map', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'vector (like std::array and std::string) is one contiguous block, which is why iterators invalidate on reallocation; deque is segmented and list/map are node-based.',
          },
          {
            id: 'cpp-collections-framework:2',
            type: 'assist',
            question: 'Which complexity statement is correct for the STL?',
            options: [
              {
                id: 'a',
                text: 'vector::push_back is amortized O(1); list::insert at a known iterator is O(1); map::find is O(log n); unordered_map::find is average O(1).',
              },
              { id: 'b', text: 'vector::push_back is always O(n).' },
              { id: 'c', text: 'map::find is O(1).' },
              { id: 'd', text: 'unordered_map::find is O(log n).' },
            ],
            correctOption: 'a',
            explanation:
              'vector grows geometrically so appends average constant time; the tree containers are logarithmic and hash containers are constant on average, linear in the worst case.',
          },
          {
            id: 'cpp-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `std::set<int> s{3, 1, 2, 3};
s.insert(0);
std::cout << s.size() << ' ' << *s.begin() << '\\n';`,
            options: [
              { id: 'a', text: '4 0', mono: true },
              { id: 'b', text: '4 1', mono: true },
              { id: 'c', text: '3 0', mono: true },
              { id: 'd', text: '3 1', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'set keeps unique keys in sorted order, so the repeated 3 is ignored and begin() is the smallest element, 0.',
          },
          {
            id: 'cpp-collections-framework:4',
            type: 'assist',
            question: 'Why is `int n = m[key];` risky when you only want to look up a key in a std::map?',
            options: [
              { id: 'a', text: 'operator[] default-constructs and inserts the key when it is missing; use find or at.' },
              { id: 'b', text: 'It is O(n) because it scans the map.' },
              { id: 'c', text: 'It returns an iterator, not a value.' },
              { id: 'd', text: 'It only works for unordered_map.' },
            ],
            correctOption: 'a',
            explanation:
              'A lookup silently mutates the map, which can change its size and break expectations; find returns an iterator and at throws when absent.',
          },
        ],
      },
      {
        id: 'cpp-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'cpp-stdlib-tour:1',
            type: 'select',
            question: 'What does this print?',
            code: `std::cout << std::lround(2.5) << ' '
          << std::lround(-2.5) << ' '
          << static_cast<int>(-2.5) << '\\n';`,
            options: [
              { id: 'a', text: '3 -3 -2', mono: true },
              { id: 'b', text: '2 -2 -2', mono: true },
              { id: 'c', text: '3 -2 -2', mono: true },
              { id: 'd', text: '2 2 -2', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'lround rounds halfway cases away from zero, while a cast truncates toward zero, which is why -2.5 becomes -2 there.',
          },
          {
            id: 'cpp-stdlib-tour:2',
            type: 'assist',
            question: 'Why does `while (in >> n)` work as a read loop over an ifstream?',
            options: [
              { id: 'a', text: 'operator>> returns the stream, and its bool conversion is false after a failed extraction or EOF.' },
              { id: 'b', text: 'operator>> returns the number of items read.' },
              { id: 'c', text: 'It throws an exception at end of file.' },
              { id: 'd', text: 'It requires getline to detect EOF.' },
            ],
            correctOption: 'a',
            explanation:
              'The stream state carries success: extraction sets failbit or eofbit when no value can be read, so the condition ends the loop.',
          },
          {
            id: 'cpp-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `using namespace std::chrono;
auto d = milliseconds(90'061'000);
std::cout << duration_cast<minutes>(d).count() << ' '
          << duration_cast<seconds>(d % minutes(1)).count() << '\\n';`,
            options: [
              { id: 'a', text: '1501 1', mono: true },
              { id: 'b', text: '1500 1', mono: true },
              { id: 'c', text: '1501 61', mono: true },
              { id: 'd', text: '25 1', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '90,061,000 ms is 1501 whole minutes plus 1 second; duration_cast truncates and % keeps the remainder before converting it.',
          },
          {
            id: 'cpp-stdlib-tour:4',
            type: 'assist',
            question: 'Which call tests that a string consists only of digits?',
            options: [
              { id: 'a', text: 'std::regex_match(s, std::regex("\\\\d+"))', mono: true },
              { id: 'b', text: 'std::regex_search(s, std::regex("\\\\d+"))', mono: true },
              { id: 'c', text: 'std::regex_replace(s, std::regex("\\\\d+"), "")', mono: true },
              { id: 'd', text: 's.find_first_of("0123456789")', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'regex_match must consume the whole string, while regex_search succeeds if digits appear anywhere; the other two do not test the shape of the input.',
          },
        ],
      },
    ],
  },
];
