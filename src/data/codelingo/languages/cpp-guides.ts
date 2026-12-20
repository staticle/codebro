/**
 * Curated lesson guides for the C++ CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: each card explains one
 * concept in plain language, with at most a tiny sample, and the lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const CPP_GUIDES: Record<string, CodeLingoGuide> = {
  'cpp-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: what kind of language C++ is, where it runs, and how it treats types and memory. Those ideas explain almost every rule that follows.`,
    },
    {
      title: 'Compiled to native code',
      body: `C++ is compiled ahead of time into machine code for the target platform, so the result runs directly on the operating system instead of inside a virtual machine (a runtime that executes code for you). The same language reaches microcontrollers, browsers, game engines and servers. What changes across platforms is the toolchain and the system APIs, not the core language.`,
      code: `#include <iostream>
int main() {
  std::cout << "hello\\n";
}`,
    },
    {
      title: 'Types are checked at compile time',
      body: `C++ is statically typed: every expression has a type the compiler knows before the program runs, and mismatches are rejected at compile time. That is different from Python or JavaScript, where a value's type is checked as code executes. C++ still performs some implicit conversions, so compiler warnings are worth listening to.`,
      code: `int n = 42;
double d = n;    // implicit, fine
// int& r = d;   // error: wrong type`,
    },
    {
      title: 'Objects have lifetimes',
      body: `Every object has a lifetime. Local variables live on the stack until their scope ends, while objects created with \`new\` live on the heap until something deletes them. C++ has no garbage collector: deterministic destructors - the RAII idiom - release resources at a known point, which is both a responsibility and a performance win.`,
      code: `{
  std::string local = "stack";          // destroyed at }
  auto heap = std::make_unique<int>(7); // freed at }
}`,
    },
    {
      title: 'Templates generate code per type',
      body: `A template is a recipe parameterized by type. When you use \`std::vector<int>\`, the compiler instantiates the vector code for \`int\`; the work happens at compile time, so there is no runtime dispatch cost. This is what "zero-cost abstraction" means in C++: generic code that compiles down to the same machine code you would write by hand.`,
      code: `template <class T>
T twice(T x) { return x + x; }

twice(2);   // T is int
twice(1.5); // T is double`,
    },
    {
      title: 'Many styles, one language',
      body: `C++ is multi-paradigm: you can write procedural code, classes and inheritance, generic template code, or functional-style lambdas in the same program. Idiomatic modern C++ mixes them - value types and algorithms first, inheritance when you need runtime polymorphism.`,
      code: `std::vector<int> xs{3, 1, 2};
std::sort(xs.begin(), xs.end());
for (int x : xs) std::cout << x;`,
    },
  ],
  'cpp-basics': [
    {
      title: 'In this lesson',
      body: `This lesson is about the ownership and mutability rules behind everyday C++ syntax. They decide whether a change is visible elsewhere, and getting them wrong is the source of most beginner bugs.`,
    },
    {
      title: 'By value copies, by reference aliases',
      body: `A plain parameter is a copy: the function gets its own object, and writing to it changes nothing outside. A reference parameter (\`int&\`) binds to the caller's object, so writes go through to it. Use a reference when you want to modify the original or avoid copying something large.`,
      code: `void byValue(int x) { x = 10; }
void byRef(int& x)  { x = 10; }
int a = 0;
byValue(a); // a stays 0
byRef(a);   // a becomes 10`,
    },
    {
      title: 'Trailing const promises no change',
      body: `A \`const\` after a member function's parameter list means the function treats the object as read-only: it cannot modify members, and it can be called on const objects. A leading \`const\` return type says something different - it constrains the returned value, nothing about the object. Put the const where you mean it.`,
      code: `struct Box {
  int n = 0;
  int size() const { return n; } // cannot change n
};`,
    },
    {
      title: 'std::string owns its buffer',
      body: `\`std::string\` owns its characters in a resizable heap buffer, so modifying it is safe and normal. It tracks size and capacity much like \`std::vector<char>\`. That ownership is why you can append, erase and return a string by value without worrying about who frees what.`,
      code: `std::string s = "hi";
s += '!'; // the buffer grows as needed`,
    },
    {
      title: 'String literals are read-only',
      body: `A string literal lives in static storage for the whole program and must never be written. A \`const char*\` may point at it, but writing through the pointer is undefined behavior - the standard does not say what happens. Constructing a \`std::string\` from the literal copies it into a writable buffer.`,
      code: `const char* p = "hi";
// p[0] = 'H';      // undefined behavior
std::string s = p; // a writable copy
s[0] = 'H';        // fine`,
    },
    {
      title: 'std::optional models "maybe"',
      body: `\`std::optional<T>\` holds a \`T\` or nothing, inline and explicit. That replaces magic sentinels like \`-1\` or a separate \`bool\` flag, with no heap allocation. Check it with \`has_value()\` or a plain \`if\`, and read the value with \`*\` or \`value_or\`.`,
      code: `std::optional<int> find(bool ok) {
  if (!ok) return std::nullopt;
  return 42;
}
int n = find(false).value_or(0); // 0`,
    },
  ],
  'cpp-fundamentals-values': [
    {
      title: 'In this lesson',
      body: `This lesson is about what equality and arithmetic actually mean in C++. Types define \`==\`, and implicit conversions can quietly change what you compare, so the rules matter more than they look.`,
    },
    {
      title: 'Floating-point equality is fragile',
      body: `Binary floating point cannot represent most decimal fractions exactly, so \`0.1 + 0.2\` is not bit-for-bit equal to \`0.3\`. Comparing doubles with \`==\` therefore fails in surprising places. Compare with a tolerance, or use integers (for example cents) when exactness matters.`,
      code: `0.1 + 0.2 == 0.3;                  // false
std::abs((0.1 + 0.2) - 0.3) < 1e-9; // true`,
    },
    {
      title: 'Integer division truncates',
      body: `When both operands are integers, \`/\` performs integer division and throws away the fraction, truncating toward zero; \`%\` gives the remainder. Mix in a floating-point operand to get a fractional result. This one rule explains most "why is my average 0?" bugs.`,
      code: `7 / 2;   // 3
7 % 2;   // 1
7 / 2.0; // 3.5
static_cast<double>(7) / 2; // 3.5`,
    },
    {
      title: 'Signed and unsigned mix badly',
      body: `When a signed and an unsigned integer meet, the signed one is converted to unsigned - so \`-1\` becomes the largest unsigned value. Comparisons and arithmetic can then do the opposite of what the math says. Keep a value signed if it can be negative, and enable \`-Wsign-compare\`.`,
      code: `int a = -1;
unsigned b = 1;
a < b; // false: a converts to a huge unsigned`,
    },
    {
      title: 'Equality is defined by the type',
      body: `\`==\` is an operator each type defines: numbers compare values, \`std::string\` compares text, containers compare element by element, and raw pointers compare addresses. Two objects with identical contents can still compare unequal if their type compares identity. Read \`==\` as "equal according to this type".`,
      code: `std::vector<int> a{1, 2}, b{1, 2};
a == b; // true: element-wise
int x = 1, y = 1;
&x == &y; // false: different addresses`,
    },
  ],
  'cpp-fundamentals-raii': [
    {
      title: 'In this lesson',
      body: `This lesson is about RAII, C++'s answer to "who frees this?": every resource is tied to an object's lifetime. It is the idiom behind smart pointers, locks and file handles, so it pays off everywhere.`,
    },
    {
      title: 'A resource needs an owner',
      body: `A resource is anything you acquire and must give back: heap memory, a file handle, a mutex lock, a socket. Every resource has an acquire step and a release step, and forgetting the release on one early return leaks it. RAII makes ownership explicit by putting both steps in one object.`,
      code: `auto* p = new int[100]; // acquire
// ... an early return here leaks it
delete[] p;             // release`,
    },
    {
      title: 'Constructors acquire, destructors release',
      body: `An RAII class acquires the resource in its constructor and releases it in its destructor. The language guarantees the destructor runs when the object leaves scope - normally, via a return, or during exception unwinding. Cleanup therefore happens exactly once, at a point the compiler tracks, not at a point you remember.`,
      code: `struct File {
  std::FILE* f;
  explicit File(const char* path) : f(std::fopen(path, "r")) {}
  ~File() { if (f) std::fclose(f); }
  File(const File&) = delete; // no double close
};`,
    },
    {
      title: 'Cleanup runs during unwinding',
      body: `When an exception propagates, the stack unwinds and every fully constructed local object is destroyed on the way out. That is why a \`std::lock_guard\` unlocks even if the critical section throws, and why RAII replaces try/finally blocks. Only objects whose constructors completed are destroyed.`,
      code: `void update() {
  std::lock_guard lock(m);
  throw std::runtime_error("boom");
} // lock released here`,
    },
    {
      title: 'The standard library has RAII types',
      body: `You rarely write the wrapper yourself: \`std::unique_ptr\` owns heap memory, \`std::lock_guard\` and \`std::scoped_lock\` own locks, \`std::fstream\` owns files, and containers own their elements. Prefer these to raw \`new\`/\`delete\`: ownership is in the type, so the destructor runs on every path. Use \`get()\` only to borrow.`,
      code: `{
  auto p = std::make_unique<int>(42); // owns
  int* raw = p.get();                // borrows
} // p deletes it; raw dangles`,
    },
  ],
  'cpp-primitive-types': [
    {
      title: 'In this lesson',
      body: `This lesson is about the type system at its base: what the language provides, what is only guaranteed, and what happens when a number overflows. The guarantees are narrower than most code assumes.`,
    },
    {
      title: 'Fundamental types are the built-ins',
      body: `The fundamental types are the arithmetic types (\`int\`, \`double\`, \`char\`, \`bool\` and friends), \`void\` and \`nullptr_t\`. Everything else - \`std::string\`, \`std::vector\` - is a library class type built from them. Knowing which is which tells you whether a type comes for free or needs a header.`,
      code: `int n;         // fundamental
double d;      // fundamental
std::string s; // library class type`,
    },
    {
      title: 'The standard guarantees minimums',
      body: `\`sizeof(int)\` is at least 16 bits, not exactly 32, and the standard only fixes minimums and relative sizes. When an exact width matters, use \`<cstdint>\` (\`int32_t\`, \`uint64_t\`) and ask the real range with \`std::numeric_limits<T>\`. Assuming a 32-bit int is a portability bug waiting for a different platform.`,
      code: `std::numeric_limits<int>::max(); // platform-dependent
int32_t n; // exactly 32 bits, if available`,
    },
    {
      title: 'Unsigned arithmetic wraps',
      body: `Unsigned overflow is defined to wrap modulo 2^N, so \`UINT_MAX + 1\` is 0. Hash functions and counters rely on that. Signed overflow is a different story - see the next card.`,
      code: `unsigned u = 0;
u--; // the maximum unsigned value`,
    },
    {
      title: 'Signed overflow is undefined',
      body: `Signed overflow has no defined result: the compiler may assume it never happens and optimize accordingly. A check like \`i + 1 > i\` can therefore be compiled away. Check before adding, or use unsigned or a wider type when a value can exceed the range.`,
      code: `int i = std::numeric_limits<int>::max();
// i + 1; // undefined behavior
if (i < std::numeric_limits<int>::max()) ++i;`,
    },
    {
      title: 'Compound types are built from others',
      body: `References, pointers, arrays, functions, classes and enums are compound types, made out of a base type. \`int&\` is a reference to \`int\`, \`int*\` a pointer, and \`int[4]\` an array. The base type can itself be compound, which is how \`int*&\` (a reference to a pointer) exists.`,
      code: `int n = 1;
int& r = n;  // reference
int* p = &n; // pointer
int a[3]{};  // array`,
    },
  ],
  'cpp-access-modifiers': [
    {
      title: 'In this lesson',
      body: `This lesson is about who can see a class member, and how inheritance changes that. Access control is a compile-time promise that shapes every API you design.`,
    },
    {
      title: 'class hides by default, struct shows',
      body: `The only difference between \`class\` and \`struct\` is the default access (and default inheritance): private for \`class\`, public for \`struct\`. Neither keyword forces anything - you can write \`public:\` inside a class. Teams choose one for style, not capability.`,
      code: `class A { int x; };  // private
struct B { int y; }; // public`,
    },
    {
      title: 'There are three access levels',
      body: `\`public\` members are visible to everyone, \`private\` only to the class itself and its friends, and \`protected\` sits between them. Access control is checked at compile time and applies to names, not to the bytes in memory. Encapsulation is therefore a promise the compiler enforces, not a runtime lock.`,
      code: `class Account {
public:
  int balance() const { return cents_; }
private:
  int cents_ = 0;
protected:
  void audit();
};`,
    },
    {
      title: 'Inheritance specifiers cap visibility',
      body: `When deriving, you also choose \`public\`, \`protected\` or \`private\` inheritance. The specifier caps how visible inherited members stay: public inheritance keeps them as they were, protected makes public members protected, and private makes them private to the derived class. \`internal\` is not a C++ keyword - it comes from C#.`,
      code: `struct Base { int x; };
struct Pub : public Base {};   // x is public
struct Priv : private Base {}; // x is private here`,
    },
    {
      title: 'protected reaches derived classes',
      body: `A \`protected\` member is readable by the class itself, its friends and its derived classes - but not by arbitrary outside code. That is useful for state subclasses need to extend, while still hiding it from callers. Prefer private plus a protected interface when you can.`,
    },
    {
      title: 'friend grants one-way access',
      body: `A \`friend\` declaration lets one function or class touch the private and protected members of the class that names it. It is not inherited and not mutual: if A declares B a friend, B can see A, but A cannot see B's privates. Use it sparingly - operators (\`==\`, \`<<\`) are the common case.`,
      code: `class Vec {
  int x_ = 0;
  friend bool operator==(const Vec&, const Vec&);
};`,
    },
  ],
  'cpp-control': [
    {
      title: 'In this lesson',
      body: `This lesson is about the shape of a C++ program - loops, functions and exceptions - and the one trap each of them hides. Small mistakes here compile fine and fail at runtime.`,
    },
    {
      title: 'An unsigned loop never goes below zero',
      body: `Unsigned values are never negative, so \`i >= 0\` stays true forever; after 0, \`--i\` wraps to the maximum value. Loop with a signed type, or test \`i > 0\` before decrementing. The compiler often warns, but the loop still compiles.`,
      code: `for (unsigned i = 3; i >= 0; --i) { } // never stops
for (int i = 3; i >= 0; --i) { }      // stops`,
    },
    {
      title: 'range-for copies unless you take a reference',
      body: `\`for (int x : v)\` copies each element, so changing \`x\` leaves \`v\` alone. Use \`int& x\` to modify in place, or \`const int&\` to read without copying. For cheap types the copy is harmless; for strings or big structs it is the whole cost.`,
      code: `for (int& x : v) x *= 2;      // v changes
for (const auto& s : names) { /* read only */ }`,
    },
    {
      title: 'Passing by value copies the whole object',
      body: `A \`std::vector\` parameter by value copies every element; \`const std::vector<int>&\` borrows the caller's vector without copying and promises not to modify it. Pass by value only when you need your own copy anyway. Small types like \`int\` are cheaper by value than through a reference.`,
      code: `void read(const std::vector<int>& v); // no copy
void own(std::vector<int> v);          // one copy`,
    },
    {
      title: 'Catch by const reference',
      body: `\`catch (const std::runtime_error& e)\` binds to the thrown object without copying. Catching by value slices it to the static type, a pointer clause does not match a thrown object at all, and \`catch (...)\` discards the message. Order catch clauses from most derived to most general.`,
      code: `try { throw std::runtime_error("bad"); }
catch (const std::exception& e) { std::cout << e.what(); }`,
    },
  ],
  'cpp-collections': [
    {
      title: 'In this lesson',
      body: `This lesson is about choosing STL containers by their shape and cost. The right container makes code simpler and faster; the wrong one hides O(n) work inside a familiar name.`,
    },
    {
      title: 'map is sorted, unordered_map is hashed',
      body: `\`std::map\` is a balanced tree: keys stay sorted and operations are O(log n) - logarithmic, so a million keys still take about twenty steps. \`std::unordered_map\` is a hash table: average O(1), but no key order. Choose the tree when you need ordered iteration or range queries, the hash when you only look up by key.`,
      code: `std::map<std::string, int> ordered;         // sorted keys
std::unordered_map<std::string, int> hashed; // hash table`,
    },
    {
      title: 'deque is O(1) at both ends',
      body: `\`std::deque\` uses segmented storage, so push and pop at the front or back are constant time. \`std::vector\` is contiguous and pays O(n) at the front because it shifts every element. Pick deque for a queue or a sliding window, vector for iteration and random access.`,
      code: `std::deque<int> q;
q.push_back(1); q.push_front(0); // both O(1)`,
    },
    {
      title: 'A comparator defines the order',
      body: `\`sort\` asks the comparator "should a come before b?". Returning \`a > b\` therefore puts larger values first - descending order. The comparator must be a strict weak ordering, a consistent less-than rule; returning \`a >= b\` breaks it and can crash the sort.`,
      code: `std::sort(v.begin(), v.end(), [](int a, int b) {
  return a > b; // 5 4 3 1 1
});`,
    },
    {
      title: 'Reallocation invalidates iterators',
      body: `A \`vector\` that outgrows its buffer moves every element to new storage, so pointers, references and iterators into the old buffer dangle - using them is undefined behavior. \`reserve\` avoids the reallocation when you know the final size. Insertions that do not reallocate still invalidate everything after the insertion point.`,
      code: `v.reserve(1000); // no reallocation while size <= capacity`,
    },
  ],
  'cpp-oop': [
    {
      title: 'In this lesson',
      body: `This lesson is about C++ object orientation: runtime dispatch, safe overrides, and ownership that decides when objects die. These rules keep polymorphic code from leaking or lying about types.`,
    },
    {
      title: 'virtual dispatches on the dynamic type',
      body: `Calling a \`virtual\` method through a reference or pointer runs the version for the object's actual type, not the type of the reference. That is runtime polymorphism, usually implemented with a vtable (a per-class table of function pointers). A non-virtual call is resolved statically at compile time.`,
      code: `Base& ref = d; // d is a Derived
ref.hi();      // "derived"`,
    },
    {
      title: 'override marks and checks',
      body: `Writing \`override\` on a member function states that it overrides a base virtual. The compiler then catches signature mistakes instead of silently creating an overload. It is documentation and a compile-time check at once, so use it on every override.`,
      code: `struct D : B {
  void hi() override; // error if B::hi differs
};`,
    },
    {
      title: 'A polymorphic base needs a virtual destructor',
      body: `Deleting a derived object through a base pointer with a non-virtual destructor is undefined behavior and skips the derived destructor, leaking what it owns. Give any base with virtual functions a virtual destructor. \`virtual ~Shape() = default;\` is enough when nothing custom is needed.`,
      code: `struct Shape {
  virtual ~Shape() = default;
};`,
    },
    {
      title: 'A pure virtual makes a class abstract',
      body: `\`virtual double area() = 0;\` has no implementation in the base and makes the class abstract: you cannot instantiate it, and derived classes must implement the function. A class with at least one pure virtual member is abstract; it can still have data and concrete methods.`,
      code: `struct Shape {
  virtual double area() const = 0;
};
// Shape s; // error: abstract`,
    },
    {
      title: 'unique_ptr owns, get() borrows',
      body: `\`std::unique_ptr\` owns its object and deletes it at scope exit. \`get()\` only hands out the raw address - it does not extend the lifetime, so the raw pointer dangles afterwards. Pass the unique_ptr by reference when transferring ownership, or dereference it to use the object.`,
      code: `{
  auto owner = std::make_unique<int>(42);
  int* raw = owner.get();
} // owner deletes it; raw now dangles`,
    },
  ],
  'cpp-functional': [
    {
      title: 'In this lesson',
      body: `This lesson is about functions as values in C++: lambdas that capture state and algorithms that take them. This style replaces loops with named intent and is the backbone of modern C++ code.`,
    },
    {
      title: 'Captures decide what a lambda sees',
      body: `A lambda's capture list names the outside variables it uses: \`[n]\` copies n, \`[&n]\` refers to it, and \`[=]\`/\`[&]\` capture everything by copy or reference. A by-reference capture is only valid while the original lives. Captured copies are stored inside the closure object.`,
      code: `int n = 1;
auto copy = [n]() { return n; }; // a copy
auto ref  = [&n]() { return n; }; // the original`,
    },
    {
      title: 'mutable lets a captured copy change',
      body: `A lambda's call operator is const by default, so a by-value capture cannot be modified. Marking the lambda \`mutable\` lets it change its own persistent copy between calls. Each call sees the state left by the previous one, but the original variable never changes.`,
      code: `auto f = [n]() mutable { return ++n; };
f(); f(); // 2, 3: the copy persists`,
    },
    {
      title: 'transform maps a range',
      body: `\`std::transform\` applies a function to each element and writes the results into another range - the STL's map. The output can be the same range for an in-place change, and a back_inserter grows a destination container. It returns an iterator past the last written element.`,
      code: `std::transform(v.begin(), v.end(), out.begin(),
               [](int x) { return x * 2; });`,
    },
    {
      title: 'accumulate folds to one value',
      body: `\`std::accumulate\` threads an accumulator through the range with a binary function and returns the final value - a sum, a product, anything. The initial value sets both the start and the accumulator type, which is why \`0\` and \`0.0\` can give different results.`,
      code: `int total = std::accumulate(v.begin(), v.end(), 0,
  [](int sum, int x) { return sum + x * 2; });`,
    },
    {
      title: 'Algorithms take predicates',
      body: `Many algorithms accept a callable that decides something: \`count_if\`, \`find_if\`, \`any_of\`, \`remove_if\`. That replaces the loop and keeps the intent in the name. A predicate should be pure - no side effects - because the algorithm decides how often it is called.`,
      code: `std::count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
std::any_of(v.begin(), v.end(), [](int x) { return x < 0; });`,
    },
  ],
  'cpp-concurrency': [
    {
      title: 'In this lesson',
      body: `This lesson is about keeping shared state safe when several threads touch it. C++ gives you tools, not a runtime that fixes races for you, so the rules have to be explicit.`,
    },
    {
      title: 'Unsynchronized sharing is a data race',
      body: `\`++counter\` from two threads is a read-modify-write with no synchronization, and that is undefined behavior in C++ - not just a wrong number. Use \`std::atomic<int>\` for single values or a mutex around larger invariants. The compiler and CPU may also reorder unsynchronized accesses.`,
      code: `std::atomic<int> counter{0};
void worker() { for (int i = 0; i < 1000; ++i) ++counter; }`,
    },
    {
      title: 'lock_guard unlocks on scope exit',
      body: `\`std::lock_guard\` (or \`scoped_lock\`) ties the unlock to a destructor, so early returns and exceptions cannot leave the mutex locked. Lock as late and as briefly as possible, and never call unknown code while holding it. \`scoped_lock\` can also take several mutexes without deadlock.`,
      code: `{
  std::lock_guard<std::mutex> lock(m);
  ++counter;
} // unlocked here, even on an exception`,
    },
    {
      title: 'Join every thread',
      body: `A \`std::thread\` must be joined (or detached) before it is destroyed, or the program terminates by calling \`std::terminate\`. \`join\` also waits for the work to finish, so it is how you get results back. Join on every path - an exception between start and join is a classic crash. C++20's \`std::jthread\` joins in its destructor.`,
      code: `std::thread t(worker);
// ...
t.join(); // wait and clean up`,
    },
    {
      title: 'Condition waits can wake spuriously',
      body: `\`cv.wait\` (a condition variable wait) may return without a notification, so re-check the predicate in a loop while holding the lock before consuming an item. The predicate overload does that loop for you. Change the shared state under the lock, then notify.`,
      code: `cv.wait(lock, [&] { return !queue.empty(); });
auto item = queue.front();
queue.pop();`,
    },
    {
      title: 'Consistent lock order avoids deadlock',
      body: `If thread A holds mutex 1 and waits for 2 while B holds 2 and waits for 1, neither can proceed - a deadlock. Always lock in the same global order, or take both at once with \`std::scoped_lock\`. Timeouts and \`try_lock\` are escape hatches, not a design.`,
      code: `std::scoped_lock lock(m1, m2); // both, deadlock-free`,
    },
  ],
  'cpp-machine-coding': [
    {
      title: 'In this lesson',
      body: `This lesson is about building small systems from ordinary STL pieces. The point is the design reasoning - why a list, a map or a lock belongs where it does - so you can rebuild each one from first principles.`,
    },
    {
      title: 'An LRU cache is a map plus a list',
      body: `The hash map finds a node in O(1) - constant time, independent of size - and the list tracks recency: splice the node to the front on use and drop the tail when full. The map stores iterators into the list, so both operations stay constant time. A \`std::list\` is used because splicing does not invalidate iterators.`,
      code: `std::list<Entry> order;
std::unordered_map<Key, std::list<Entry>::iterator> index;`,
    },
    {
      title: 'A sliding window expires old entries',
      body: `Keep timestamps in a deque and pop the front while it is older than the window. The size then equals the requests inside the window, so the limit check is exact. Every request enters and leaves once, which makes the whole loop O(1) amortized - constant time on average.`,
      code: `while (!hits.empty() && now - hits.front() >= window) hits.pop_front();`,
    },
    {
      title: 'Backoff doubles up to a cap',
      body: `After each failure, wait twice as long - \`min(delay * 2, cap)\` - and stop after a fixed number of attempts. This avoids hammering a failing service. Jitter (a random offset) keeps many clients from retrying in lockstep.`,
      code: `delay = std::min(delay * 2, cap);`,
    },
    {
      title: 'Protect a registry, invoke outside the lock',
      body: `A mutex guards the topic-to-callbacks map, but handlers should run after releasing it: fewer deadlocks and a much shorter critical section. Copy the callback list first, then invoke it. If a handler subscribes or unsubscribes, the copy keeps the iteration stable.`,
      code: `std::vector<Callback> toRun;
{
  std::lock_guard lock(m);
  toRun = handlers[topic];
}
for (auto& cb : toRun) cb(msg);`,
    },
    {
      title: 'Smart pointers express ownership',
      body: `Use \`unique_ptr\` for one owner and \`shared_ptr\` only when ownership is genuinely shared. RAII means a class releases what it owns in its destructor, not in a caller's catch block. \`make_unique\` and \`make_shared\` allocate once and are exception-safe.`,
      code: `auto cache = std::make_unique<Lru>(128);
std::shared_ptr<Config> cfg = std::make_shared<Config>();`,
    },
  ],
  'cpp-strings': [
    {
      title: 'In this lesson',
      body: `This lesson is about text as bytes: what a string owns, when a view is safe, and how formatting state behaves. Encoding and lifetime mistakes here are silent until they are not.`,
    },
    {
      title: 'std::string owns bytes',
      body: `\`size()\` counts \`char\` bytes, not characters, because \`std::string\` does not interpret the encoding. UTF-8 text can have many more bytes than visible characters. It owns a resizable buffer, so it is safe to modify and to return by value.`,
      code: `std::string s = "hé";
s.size(); // 3 bytes in UTF-8, 2 characters`,
    },
    {
      title: 'string_view borrows without owning',
      body: `\`std::string_view\` is a pointer plus length into someone else's buffer: cheap to pass, but it dangles if the source string dies. It is ideal for read-only parameters. Never return a view into a local string.`,
      code: `void print(std::string_view s); // no copy
std::string name = "hi";
print(name); // view into name, valid while name lives`,
    },
    {
      title: 'find returns npos when missing',
      body: `\`npos\` is the largest \`size_type\`, so a missing match is not \`-1\` and \`> 0\` is true for it. Compare with \`std::string::npos\`, and remember a match at index 0 also fails \`> 0\`. Use \`!= npos\` for presence.`,
      code: `if (s.find("x") != std::string::npos) { /* present */ }`,
    },
    {
      title: 'erase trims from both ends',
      body: `\`find_first_not_of(' ')\` gives the first non-space, and erasing up to it drops the prefix. For the suffix, erase from just past the last non-space to the end. Guard against an all-space string, where both positions are npos.`,
      code: `s.erase(0, s.find_first_not_of(' '));
s.erase(s.find_last_not_of(' ') + 1);`,
    },
    {
      title: 'Stream manipulators are stateful',
      body: `\`std::hex\` sticks until changed, so later numbers print in hex too. \`setw\` applies to just the next output, while \`setfill\` persists. That asymmetry explains most surprising formatting.`,
      code: `std::cout << std::hex << 255 << ' ' << 42;
// ff 2a`,
    },
  ],
  'cpp-collections-framework': [
    {
      title: 'In this lesson',
      body: `This lesson is about the cost model behind STL containers. Picking by the operations you actually use is most of the performance work in C++.`,
    },
    {
      title: 'vector is one contiguous block',
      body: `\`std::vector\` (like \`std::array\` and \`std::string\`) stores elements contiguously, which is cache-friendly and why reallocation invalidates iterators. \`deque\` is segmented and \`list\`/\`map\` are node-based. Contiguity also means you can pass \`v.data()\` to C APIs.`,
      code: `std::vector<int> v{1, 2, 3};
int* raw = v.data(); // contiguous`,
    },
    {
      title: "Know each container's cost",
      body: `\`vector::push_back\` is amortized O(1) - constant time averaged over many calls - \`list::insert\` at a known iterator O(1), \`map::find\` O(log n) and \`unordered_map::find\` average O(1). Choose by the operations you actually use. The wrong container shows up as a profile, not a compile error.`,
      code: `v.push_back(x); // amortized O(1)
l.insert(it, x); // O(1), already at it
m.find(k);       // O(log n)
h.find(k);       // O(1) average`,
    },
    {
      title: 'set keeps unique keys sorted',
      body: `A \`std::set\` ignores duplicates and iterates in sorted order, so \`*s.begin()\` is the smallest element. Insert and find are O(log n) on a tree. \`std::unordered_set\` trades the order for average O(1).`,
      code: `std::set<int> s{3, 1, 2, 3}; // {1, 2, 3}`,
    },
    {
      title: 'map[] inserts missing keys',
      body: `\`m[key]\` default-constructs and inserts when the key is absent, silently changing the map. Use \`find\` for a lookup, or \`at\` if a miss should throw. \`contains\` (C++20) is the clearest presence test.`,
      code: `if (auto it = m.find(k); it != m.end()) use(it->second);
m.at(k); // throws if missing`,
    },
  ],
  'cpp-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `This lesson is a tour of everyday standard-library corners and their sharp edges. Knowing them saves you from silent formatting, rounding and parsing bugs.`,
    },
    {
      title: 'lround rounds halves away from zero',
      body: `\`std::lround(2.5)\` is 3 and \`lround(-2.5)\` is -3, while a cast to \`int\` truncates toward zero and gives -2 for the negative case. Both differ from \`std::round\`, which returns a double; lround returns a long. Choose by whether you need an integer or a double.
`,
      code: `std::lround(2.5);       // 3
static_cast<int>(-2.5); // -2`,
    },
    {
      title: 'A stream is true while it is good',
      body: `\`in >> n\` returns the stream, and its bool conversion is false after a failed extraction or end of file. That is what ends \`while (in >> n)\`. Check \`in.eof()\` and \`in.fail()\` afterwards if you need to tell "ended" from "bad input".`,
      code: `while (in >> n) { use(n); }
if (in.fail() && !in.eof()) { /* malformed */ }`,
    },
    {
      title: 'duration_cast truncates, % keeps remainder',
      body: `Converting 90,061,000 ms to minutes truncates to 1501, and \`d % minutes(1)\` leaves the 1 second over. Duration arithmetic is type-safe: the unit is part of the type. Truncation is toward zero, not rounding.`,
      code: `duration_cast<minutes>(d).count(); // 1501
duration_cast<seconds>(d % minutes(1)).count(); // 1`,
    },
    {
      title: 'regex_match must consume everything',
      body: `\`regex_match\` succeeds only if the whole string fits the pattern; \`regex_search\` succeeds if a match appears anywhere. To test "all digits", use \`match\` with \`\\d+\`. A leading or trailing character makes \`match\` fail even though \`search\` would find digits.`,
      code: `regex_match("123", regex("\\\\d+"));  // true
regex_match("12a", regex("\\\\d+"));  // false
regex_search("12a", regex("\\\\d+")); // true`,
    },
    {
      title: 'Prefer named algorithms',
      body: `\`<algorithm>\` has \`sort\`, \`find\`, \`any_of\`, \`lower_bound\`; \`<numeric>\` has \`accumulate\`; \`<chrono>\` measures time. A named algorithm documents intent and is tested far more than a hand-written loop. Reach for one before writing the loop.`,
      code: `std::sort(v.begin(), v.end());
auto it = std::lower_bound(v.begin(), v.end(), 42);
int sum = std::accumulate(v.begin(), v.end(), 0);`,
    },
  ],
};
