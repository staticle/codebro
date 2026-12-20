/**
 * Curated lesson guides for the C CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: each card explains one
 * concept in plain language, with at most a tiny sample, and the lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const C_GUIDES: Record<string, CodeLingoGuide> = {
  'c-overview': [
    {
      title: 'In this lesson',
      body: `A quick map of C: what kind of language it is, where it runs, and the ideas - explicit memory and pointers - that shape the rest of the track.`,
    },
    {
      title: 'Compiled to native code',
      body: `C is compiled ahead of time into machine code for one target, then linked into an executable that runs directly on the hardware. That is why it reaches operating systems, embedded firmware and the runtimes of higher-level languages. The same source can be rebuilt for very different machines.`,
      code: `#include <stdio.h>
int main(void) {
    printf("hello\\n");
    return 0;
}`,
    },
    {
      title: 'Types are fixed at compile time',
      body: `C is statically typed: every object and expression has a type the compiler checks before anything runs. It is not strict, though - arithmetic types convert into each other implicitly, which is convenient and a common source of bugs.`,
      code: `int n = 3.9;   // truncates to 3
double d = n;  // widens to 3.0`,
    },
    {
      title: 'The stack is automatic, the heap is manual',
      body: `Local variables live in a stack frame that is created on each call and destroyed on return. \`malloc\` and \`free\` manage heap memory instead: a block lasts until you release it, because C has no garbage collector.`,
      code: `int *p = malloc(10 * sizeof *p);
if (!p) return -1;
free(p); // the block ends here`,
    },
    {
      title: 'Pointers name a location',
      body: `A pointer holds the address of an object, and \`*p\` reads or writes that object. Arrays, strings and every nontrivial data structure are built on this one idea - and so are most crashes.`,
      code: `int x = 1;
int *p = &x;
*p += 1; // x is now 2`,
    },
    {
      title: 'From source to program',
      body: `The preprocessor expands \`#include\` and \`#define\`, the compiler turns each .c file into an object file, and the linker joins those with libraries into an executable. A name that exists nowhere is a link error, which is why the stage matters when you debug.`,
      code: `#include "foo.h"                  // preprocessor
int main(void) { return foo(); } // foo must link`,
    },
  ],
  'c-basics': [
    {
      title: 'In this lesson',
      body: `These cards cover the first surprises of C: what an array really is when passed to a function, how indexing works, and where const actually applies. Each exercise in the lesson checks one of them.`,
    },
    {
      title: 'An array parameter is a pointer',
      body: `An array passed to a function decays - turns into - a pointer to its first element, so the callee cannot see its length; pass it alongside. \`sizeof\` on that parameter is the size of a pointer, not of the array. That is why one function can accept arrays of any length.`,
      code: `void f(int a[]) {
    printf("%zu\\n", sizeof a); // 8 on a 64-bit machine
}`,
    },
    {
      title: 'a[i] is *(a + i)',
      body: `Indexing is pointer arithmetic: \`a[i]\` means "go i elements past a, then read". There is no bounds check, so a pointer is only safe while the object it points into still lives and the index is in range.`,
      code: `int xs[3] = {1, 2, 3};
int *p = xs;
printf("%d\\n", p[1]); // 2, same as *(p + 1)`,
    },
    {
      title: 'const applies to what it precedes',
      body: `In \`const char* s\`, the characters are read-only, but \`s\` itself can be reassigned to another address. Reading through it is always fine. The rule reads right to left: \`const\` binds to the thing just before it.`,
      code: `const char* s = "hello";
s = "world";   // fine: the pointer changes
// s[0] = 'H'; // error: the characters are const`,
    },
    {
      title: 'Integer division truncates',
      body: `Dividing two \`int\`s drops the fraction, and \`%\` gives the remainder. \`7 / 2\` is \`3\`, not \`3.5\`. Truncation goes toward zero, so the sign of a negative result follows the dividend.`,
      code: `int a = 7, b = 2;
printf("%d %d\\n", a / b, a % b); // 3 1`,
    },
    {
      title: 'Cast one operand for a real division',
      body: `If either operand of \`/\` is a \`double\`, the division is floating point. Casting just one side is enough because the other is converted to match. Watch the parentheses: \`(double)(a / b)\` divides as integers first.`,
      code: `int a = 7, b = 2;
double half = (double)a / b;    // 3.5
double wrong = (double)(a / b); // 3.0`,
    },
    {
      title: 'NULL points to nothing',
      body: `\`NULL\` is a valid pointer value that points at no object. Reading through it is undefined behavior - the program may crash or do anything - so check it first. An uninitialized pointer is different: it holds an indeterminate value, which may be a garbage address rather than NULL.`,
      code: `int *p = NULL;
if (p) printf("%d\\n", *p); // not reached: p is false`,
    },
  ],
  'c-fundamentals-conversions': [
    {
      title: 'In this lesson',
      body: `C converts between numeric types constantly, sometimes without asking. These cards show when a conversion is harmless, when it silently changes a value, and how to convert text on purpose.`,
    },
    {
      title: 'The usual arithmetic conversions',
      body: `When an operator mixes signed and unsigned operands of the same rank, the signed one is converted to unsigned. So \`i < u\` with \`i = -1\` compares \`UINT_MAX\` against \`u\`, not -1 against 1. Keeping a loop index signed when it meets \`size_t\` is the classic version of this bug.`,
      code: `int i = -1;
unsigned u = 1;
printf("%d\\n", i < u); // 0: i became UINT_MAX`,
    },
    {
      title: 'Narrowing conversions truncate',
      body: `Converting a floating-point value to an integer truncates toward zero: 3.9 becomes 3 and -3.9 becomes -3. Converting a wide integer to a narrower one keeps the low bits, which is implementation-defined when the value does not fit. Write an explicit cast when you mean it, and let \`-Wconversion\` catch the rest.`,
      code: `int n = 3.9;  // 3
int m = -3.9; // -3
char c = 300; // low byte, implementation-defined`,
    },
    {
      title: 'Integer promotions come first',
      body: `Before arithmetic, types smaller than \`int\` - \`char\`, \`short\`, \`unsigned char\` - are promoted to \`int\`. That is why two \`unsigned char\`s can sum past 255 without wrapping: the addition happens in \`int\`. The wrap only happens when you store the result back.`,
      code: `unsigned char a = 200, b = 100;
printf("%d\\n", a + b);   // 300
unsigned char c = a + b;  // 44`,
    },
    {
      title: 'Text to number is a conversion',
      body: `\`atoi\` converts a prefix but cannot tell "0" from "garbage" or report overflow. \`strtol\` takes an end pointer and sets \`errno\`, so you can reject bad input. Always check both when the text is untrusted.`,
      code: `char *end;
errno = 0;
long n = strtol("42x", &end, 10); // 42, end at 'x'
if (errno || *end) puts("not a number");`,
    },
  ],
  'c-fundamentals-scope': [
    {
      title: 'In this lesson',
      body: `A name is visible only inside its block, but the object behind it can outlive that block. These cards separate scope (where a name can be used) from lifetime (when the object exists), which is where most pointer bugs begin.`,
    },
    {
      title: 'Blocks create scope',
      body: `Every pair of braces opens a scope, and a declaration inside it hides any outer name with the same spelling - that is shadowing. The inner name disappears at the closing brace, and the outer one is visible again. Shadowing is legal, but it makes code harder to follow.`,
      code: `int x = 1;
{ int x = 2; printf("%d ", x); } // 2
printf("%d\\n", x);             // 1`,
    },
    {
      title: 'static locals keep their value',
      body: `A local declared \`static\` has block scope but static storage duration: it is created once, initialized once, and kept between calls. An ordinary local is recreated on every call. This is the C way to give a function private persistent state.`,
      code: `int counter(void) {
    static int n = 0;
    return ++n; // 1, then 2, then 3
}`,
    },
    {
      title: 'Automatic vs dynamic lifetime',
      body: `Locals and parameters have automatic storage: they die when the function returns. Heap blocks from \`malloc\` have dynamic storage: they live until \`free\`, no matter which function allocated them. Returning a pointer is safe only for the second kind.`,
      code: `int *make(void) {
    int n = 5;
    return &n; // WRONG: n dies at return
}`,
    },
    {
      title: 'Dangling pointers',
      body: `A pointer whose object has died is dangling: the address is still there, but using it is undefined behavior. It happens when you return the address of a local or keep a pointer after \`free\`. Setting the pointer to \`NULL\` after free makes the mistake visible instead of silent.`,
      code: `int *p = malloc(sizeof *p);
free(p);
// *p is undefined behavior now
p = NULL; // make the dangling state explicit`,
    },
  ],
  'c-primitive-types': [
    {
      title: 'In this lesson',
      body: `C's primitive types are few, but their sizes are not fixed by the language. These cards cover what the standard guarantees, what the platform decides, and where overflow stops being predictable.`,
    },
    {
      title: 'Sizes depend on the platform',
      body: `C only guarantees minimum widths and an ordering: \`char\` <= \`short\` <= \`int\` <= \`long\` <= \`long long\`. On 64-bit Linux (LP64) \`int\` is 4 bytes while \`long\` and pointers are 8; Windows (LLP64) keeps \`long\` at 4. Never assume a size - ask \`sizeof\` or use a fixed-width type.`,
      code: `printf("%zu %zu\\n", sizeof(int), sizeof(long)); // 4 8 on LP64`,
    },
    {
      title: 'Use <stdint.h> for exact widths',
      body: `When the width matters, fixed-width types name it: \`int32_t\`, \`uint64_t\`. They may not exist on every platform, but where they do they are exactly that wide. Plain \`int\` is for values that comfortably fit the platform's natural size.`,
      code: `#include <stdint.h>
int32_t a = 1;
uint64_t b = 2;`,
    },
    {
      title: '<limits.h> holds the numeric limits',
      body: `\`INT_MAX\`, \`CHAR_BIT\` and friends are macros from \`<limits.h>\`; \`<float.h>\` covers floating point and \`<stdint.h>\` the fixed-width limits. A limit describes the type, not a value at runtime.`,
      code: `#include <limits.h>
printf("%d %d\\n", INT_MAX, CHAR_BIT);`,
    },
    {
      title: 'Signed overflow is undefined behavior',
      body: `When a signed \`int\` overflows, C declares undefined behavior: the compiler may assume it never happens and optimize accordingly. \`INT_MAX\` is a limit on the type, not a runtime check. Unsigned arithmetic is the defined alternative when wrapping is what you want.`,
      code: `int n = INT_MAX;
// n + 1 is undefined behavior, not INT_MIN`,
    },
    {
      title: 'Unsigned arithmetic wraps',
      body: `Unsigned values are defined to wrap modulo 2^N, so \`UINT_MAX + 1\` is exactly \`0\`. That is why hashing and bit tricks rely on unsigned types. It also means \`u - 1\` at zero becomes the largest value, not -1.`,
      code: `unsigned u = UINT_MAX;
printf("%u\\n", u + 1); // 0`,
    },
    {
      title: 'Aggregates are not primitives',
      body: `\`int\`, \`char\` and \`double\` are basic types; \`struct\` and \`union\` are aggregates that group other values, and arrays and pointers are derived types. An aggregate is still one value: it can be assigned, passed and returned as a whole.`,
      code: `struct Point { int x, y; };
struct Point p = {1, 2}; // one aggregate value`,
    },
  ],
  'c-access-modifiers': [
    {
      title: 'In this lesson',
      body: `C has no private keyword, so hiding is done with declarations and linkage. These cards show how headers, \`static\` and \`extern\` decide what the rest of the program can see.`,
    },
    {
      title: 'C has no private',
      body: `Struct members have no access control: any code that sees the type can read and write them. What hides things in C is where a name is declared and which file can see it. Encapsulation is a convention plus a header boundary, not a language feature.`,
      code: `struct Account { int balance; };
struct Account a = {100};
a.balance = 0; // allowed: no access control`,
    },
    {
      title: 'A header is the public surface',
      body: `Anything declared in a header is available to every file that includes it. Anything left out of the header is effectively private to the files that define it. That is why the header is the real API of a C module.`,
      code: `// account.h - the public surface
typedef struct Account Account;
int account_balance(const Account *a);`,
    },
    {
      title: 'static gives internal linkage',
      body: `At file scope, \`static\` means the name is visible only inside its translation unit - one .c file plus its includes. Other files cannot call or link to it.`,
      code: `static int total; // only this file sees it`,
    },
    {
      title: 'File-scope names default to external linkage',
      body: `Without \`static\` or \`extern\`, a file-scope variable or function has external linkage: other translation units can refer to it by name. That is also why two files defining the same global name fail to link. Use \`static\` for anything meant to stay local.`,
      code: `int counter;       // external: every file can see it
static int hidden; // internal: this file only`,
    },
    {
      title: 'extern declares without defining',
      body: `\`extern int counter;\` promises that \`counter\` is defined elsewhere and allocates no storage. Linking fails if no file actually defines it.`,
      code: `extern int counter; // declaration only
int counter = 0;    // the one definition`,
    },
  ],
  'c-control': [
    {
      title: 'In this lesson',
      body: `Control flow decides which line runs next, and in C the small rules - fallthrough, short-circuiting, loop conditions - matter. These cards take one construct each and show the exact behavior that bites when you guess.`,
    },
    {
      title: 'continue skips to the next iteration',
      body: `\`continue\` jumps straight to the loop's next round, skipping the rest of the body. The loop keeps going - it does not exit.`,
      code: `for (int i = 1; i <= 5; i++) {
    if (i == 3) continue;
    sum += i; // 1 + 2 + 4 + 5 = 12
}`,
    },
    {
      title: 'switch cases fall through',
      body: `A \`case\` label is just a jump target: without \`break\` or \`return\`, execution continues into the next case. That can group labels on purpose, or run code by accident.`,
      code: `switch (n) {
  case 1: case 2: puts("small"); break;
  default: puts("other");
}`,
    },
    {
      title: 'do/while runs at least once',
      body: `A \`while\` checks its condition first; \`do { ... } while (cond);\` runs the body first and checks after, so it always runs once. The trailing semicolon is part of the syntax. Use it when the input must be read before it can be tested.`,
      code: `int n;
do {
    n = read_number();
} while (n < 0); // retries until valid`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive function calls itself with a smaller input and stops at a base case. Without one, the calls never end and the stack overflows.`,
      code: `int fact(int n) {
    if (n <= 1) return 1; // base case
    return n * fact(n - 1);
}`,
    },
    {
      title: '&& and || short-circuit',
      body: `\`&&\` and \`||\` stop as soon as the result is known: the right operand of \`&&\` is not evaluated when the left is false, and \`||\` skips it when the left is true. That is what makes \`if (p && p->next)\` a safe null check. Keep side effects out of the right side if you rely on them.`,
      code: `if (p && p->value > 0) {
    use(p); // p->value is read only if p is not NULL
}`,
    },
    {
      title: 'C reports errors with return codes',
      body: `C has no exceptions. A function returns a status (often 0 for success, negative for failure) and the caller must check it; \`errno\` can add detail.`,
      code: `FILE *f = fopen("in.txt", "r");
if (!f) perror("in.txt"); // check every call`,
    },
  ],
  'c-collections': [
    {
      title: 'In this lesson',
      body: `C arrays are raw memory: fixed, lengthless and easy to overflow. These cards cover growing them on the heap, sizing buffers correctly, and the library functions that work over them.`,
    },
    {
      title: 'A C array cannot grow',
      body: `A fixed-size array has the length it was declared with, forever. There is no push and no resize: if you need more elements, you need different storage. That is why real C programs reach for the heap.`,
      code: `int xs[10]; // length fixed at 10, forever`,
    },
    {
      title: 'The heap is manual',
      body: `\`malloc\` reserves a block, \`realloc\` resizes it and \`free\` releases it exactly once. Forgetting the free leaks; freeing twice is undefined behavior. Nothing reclaims the block for you.`,
      code: `int *xs = malloc(n * sizeof *xs);
if (!xs) return -1;
free(xs); // exactly once`,
    },
    {
      title: 'Track size and capacity separately',
      body: `Size is how many elements are used; capacity is how many fit. Doubling capacity when it runs out keeps appends O(1) on average.`,
      code: `if (size == capacity) {
    capacity *= 2;
    buf = realloc(buf, capacity * sizeof *buf);
}`,
    },
    {
      title: 'realloc failure keeps the old block',
      body: `On failure \`realloc\` returns \`NULL\` and leaves the original allocation untouched. Assign to a temporary first, or you leak the only pointer to it.`,
      code: `int *tmp = realloc(buf, n * sizeof *buf);
if (!tmp) { /* buf is still valid */ }
else buf = tmp;`,
    },
    {
      title: 'qsort comparators return three-way order',
      body: `The comparator gets two \`const void*\` elements and returns negative, zero or positive as the first is less, equal or greater. Subtracting two comparisons, \`(x > y) - (x < y)\`, gives exactly that without overflow.`,
      code: `int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}`,
    },
    {
      title: 'strcpy copies the terminator too',
      body: `\`strcpy\` writes the string plus its closing \`'\\0'\`, so the destination needs room for length + 1. There is no bound check: a short buffer is an overflow. Use \`snprintf\` or the \`strn*\` family.`,
      code: `char buf[8];
// strcpy(buf, "01234567"); // 9 bytes into 8: overflow
snprintf(buf, sizeof buf, "%s", "01234567");`,
    },
    {
      title: 'A hash map is built by hand',
      body: `C ships no map type, so you combine a hash function, a bucket array and a collision strategy such as chaining, plus key comparison and resizing. The load factor - entries per bucket - decides when to grow.`,
      code: `struct Entry { char *key; int value; struct Entry *next; };
struct Entry *buckets[1024]; // hash to an index, then walk`,
    },
  ],
  'c-structs': [
    {
      title: 'In this lesson',
      body: `A struct is C's way to group data, and a union is its way to overlap it. These cards cover the layout rules, the pointer syntax and the idioms - function pointers and opaque types - that turn structs into abstractions.`,
    },
    {
      title: 'A struct groups fields',
      body: `A \`struct\` lays its members out in order, with padding between them so each is aligned. It is one value carrying several named parts.`,
      code: `typedef struct { int x, y; } Point;
Point p = {1, 2};`,
    },
    {
      title: 'A union shares one storage',
      body: `A \`union\` holds one member at a time; all members start at the same address. A separate tag field records which member is currently valid, since reading another reinterprets the bytes.`,
      code: `struct Event {
    enum { CLICK, KEY } kind;
    union { int x; char key; } data;
};`,
    },
    {
      title: '-> reaches through a pointer',
      body: `\`p->field\` is shorthand for \`(*p).field\`: dereference the pointer, then read the member. A dot is for a struct value, an arrow for a pointer to one.`,
      code: `Point *q = &p;
printf("%d\\n", q->x); // same as (*q).x`,
    },
    {
      title: 'Function pointers need parentheses',
      body: `\`int (*cmp)(int, int)\` is a pointer to a function. Without the parentheses, \`int *cmp(int, int)\` declares a function returning \`int*\` instead.`,
      code: `int (*cmp)(const void *, const void *);
qsort(xs, n, sizeof xs[0], cmp);`,
    },
    {
      title: 'Opaque structs hide their layout',
      body: `A header can expose \`typedef struct Foo Foo;\` and a pointer while the full struct is defined only in the .c file. Users then only pass the pointer to library functions.`,
      code: `// foo.h
typedef struct Foo Foo;
Foo *foo_new(void);`,
    },
    {
      title: 'Composition models "has a"',
      body: `C has no inheritance keyword. A struct "has an" Engine by embedding an Engine field (or a pointer), and functions take the outer struct.`,
      code: `typedef struct { Engine engine; } Car;`,
    },
  ],
  'c-functional': [
    {
      title: 'In this lesson',
      body: `In C a function is not an object, but a pointer to one is a value you can pass and store. These cards cover callbacks, higher-order functions and the const promises that make them usable.`,
    },
    {
      title: 'Functions are values through pointers',
      body: `A function name decays to a pointer, so you can store it in a variable and call it through that. \`apply(add, 2, 3)\` passes \`add\` and calls it inside.`,
      code: `int apply(int (*op)(int, int), int a, int b) {
    return op(a, b);
}`,
    },
    {
      title: 'Higher-order functions take functions',
      body: `A function that receives a function pointer is higher-order: \`qsort\` fixes the sorting but lets the caller supply the comparison. The function pointer is the parameter, and the caller decides the behavior.`,
      code: `int cmp(const void *a, const void *b);
qsort(xs, n, sizeof xs[0], cmp);`,
    },
    {
      title: 'const promises no writes',
      body: `\`const char* s\` means the characters will not be written through \`s\`; the pointer itself can still advance. It lets callers pass both const and non-const data.`,
      code: `void print(const char *s) {
    while (*s) putchar(*s++); // reads, never writes
}`,
    },
    {
      title: 'No closures: pass state as void*',
      body: `A plain function pointer carries no environment. The usual pattern is a callback plus an opaque \`void*\` context that the callback casts back to the real type.`,
      code: `void each(int *xs, int n, void (*fn)(int, void *), void *ctx) {
    for (int i = 0; i < n; i++) fn(xs[i], ctx);
}`,
    },
  ],
  'c-concurrency': [
    {
      title: 'In this lesson',
      body: `Threads in C share one address space, so every unsynchronized access is a potential bug. These cards cover data races, mutexes, atomics and condition variables - the pieces a correct threaded program needs.`,
    },
    {
      title: 'Threads share one address space',
      body: `pthreads all see the same memory, so a variable written by one thread can be read by another. That sharing is powerful, and exactly why access must be coordinated. Each thread still has its own stack for locals.`,
      code: `pthread_t t;
pthread_create(&t, NULL, worker, &arg);
pthread_join(t, NULL);`,
    },
    {
      title: 'A data race is undefined behavior',
      body: `Two threads touching the same location without synchronization, at least one writing, is a data race - undefined behavior in C11. \`total++\` is a load, add and store, so interleavings lose updates.`,
      code: `// int total; total++; from two threads: a race
// _Atomic int total; atomic_fetch_add(&total, 1);`,
    },
    {
      title: 'Every lock path must unlock',
      body: `Returning from inside a critical section leaves the mutex locked and every other thread blocked forever. Unlock before every return, or use a single cleanup path.`,
      code: `pthread_mutex_lock(&lock);
if (bad) { pthread_mutex_unlock(&lock); return; }`,
    },
    {
      title: 'volatile is not atomic',
      body: `\`volatile\` stops the compiler from caching a value, but it does not make a read-modify-write atomic. Use \`_Atomic\` operations or hold a mutex. It is for memory-mapped I/O and signal flags, not for sharing between threads.`,
      code: `_Atomic int total;
atomic_fetch_add(&total, 1); // no lost updates`,
    },
    {
      title: 'Wait in a loop around cond_wait',
      body: `A condition variable can wake without a signal, so re-check the predicate in a \`while\` loop while holding the mutex. That is also why the wait takes the mutex.`,
      code: `pthread_mutex_lock(&lock);
while (!ready) pthread_cond_wait(&cond, &lock);`,
    },
  ],
  'c-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small systems built from ordinary C pieces: a map, a ring, a timer, a callback table. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'An LRU cache is a map plus a list',
      body: `A hash table finds an entry in O(1), and a doubly linked list tracks recency: move a node to the front on use and evict the tail when full. Both operations stay O(1). The hard part is keeping the map and the list pointing at the same nodes.`,
      code: `struct Node { int key, value; struct Node *prev, *next; };
// map: key -> Node*, list: most recent at the front`,
    },
    {
      title: 'Ring buffers keep one slot free',
      body: `If \`write == read\` means empty, reserving one slot lets \`write + 1 == read\` mean full. The two states stay distinguishable without a separate count.`,
      code: `size_t next = (write + 1) % capacity;
if (next == read) { /* full */ }`,
    },
    {
      title: 'Exponential backoff doubles with a cap',
      body: `After each failure, wait longer - typically double - up to a maximum, so a struggling service is not hammered. The attempt count bounds the total tries.`,
      code: `delay = delay < MAX_DELAY / 2 ? delay * 2 : MAX_DELAY;`,
    },
    {
      title: 'Handlers are callback plus context',
      body: `A subscriber is a function pointer and a \`void*\` context it receives. A per-topic array of them, guarded by a mutex, is a small pub/sub broker. The context is how the callback gets its state without globals.`,
      code: `struct Sub { void (*fn)(void *, const char *); void *ctx; };
// publish: for each sub, sub.fn(sub.ctx, message);`,
    },
    {
      title: 'Write the failure path first',
      body: `Every allocation and I/O call can fail, and C has no exceptions to unwind for you. Check each result, undo what you already did, and keep one cleanup path.`,
      code: `FILE *f = fopen(path, "rb");
if (!f) return -1;
char *buf = malloc(4096);
if (!buf) { fclose(f); return -1; }`,
    },
  ],
  'c-strings': [
    {
      title: 'In this lesson',
      body: `A C string is not an object: it is bytes in memory ending in a zero. These cards cover what that means for length, copying, formatting and comparison.`,
    },
    {
      title: 'A C string is NUL-terminated bytes',
      body: `A \`char*\` points at bytes ending in \`'\\0'\`; the length is not stored, so \`strlen\` scans for the terminator. An embedded zero ends the string early, and UTF-8 is only a convention - one character can span several bytes.`,
      code: `char s[] = "hi"; // 3 bytes: 'h', 'i', '\\0'`,
    },
    {
      title: 'strcpy has no bound',
      body: `\`strcpy\` copies until the terminator, including it, so the destination must hold length + 1 bytes. It has no idea how large the destination is. Prefer \`snprintf\` or the \`strn*\` functions that take a size.`,
      code: `char buf[8];
// strcpy(buf, "01234567"); // 9 bytes: overflow
snprintf(buf, sizeof buf, "%s", "01234567");`,
    },
    {
      title: 'strrchr finds the last match',
      body: `\`strrchr(s, '/')\` returns a pointer to the last slash, or \`NULL\` if there is none. Add 1 to skip the delimiter, and always check for \`NULL\`.`,
      code: `char *base = strrchr(path, '/');
printf("%s\\n", base ? base + 1 : path);`,
    },
    {
      title: 'snprintf formats with a bound',
      body: `\`%04d\` zero-pads to width 4, \`%-3s\` left-justifies in 3 columns, and \`%.1f\` rounds to one decimal. \`snprintf\` never writes past the size you give it and always terminates.`,
      code: `char buf[16];
snprintf(buf, sizeof buf, "%04d|%-3s|%.1f", 42, "ab", 3.14159);`,
    },
    {
      title: '== compares pointers, not text',
      body: `Array names decay to addresses, so \`a == b\` asks whether both point at the same memory. \`strcmp(a, b) == 0\` compares the characters.`,
      code: `if (strcmp(a, b) == 0) puts("same text");`,
    },
  ],
  'c-collections-framework': [
    {
      title: 'In this lesson',
      body: `C has arrays and little else, so common collections are patterns rather than types. These cards cover the growable array pattern and the cost model behind it.`,
    },
    {
      title: 'A growable array is pointer + length + capacity',
      body: `The only built-in aggregate is the raw array, which carries no length. An idiomatic sequence keeps the pointer, the used length and the allocated capacity together and grows with \`realloc\`. Doubling the capacity keeps appends amortized O(1).`,
      code: `struct Vec { int *data; size_t len, cap; };
// push: if (len == cap) grow(cap * 2);`,
    },
    {
      title: 'Indexing is O(1), search is O(n)',
      body: `\`v[i]\` jumps straight to an address, so it is constant time. Finding a value means checking elements one by one: linear search is O(n). Sorting first buys O(log n) lookups with \`bsearch\`, at the cost of the sort.`,
      code: `int x = v[i];             // O(1)
for (int j = 0; j < n; j++) // O(n) search
    if (v[j] == x) break;`,
    },
    {
      title: 'bsearch needs sorted input',
      body: `\`bsearch\` halves the array and is O(log n), but only on data sorted by the same comparator. It returns a pointer to a match, or \`NULL\`.`,
      code: `int *hit = bsearch(&key, v, n, sizeof v[0], cmp);
if (hit) printf("%d\\n", *hit);`,
    },
    {
      title: 'Inserting in the middle shifts elements',
      body: `Elements are contiguous, so inserting at index i must move everything after it right - O(n). \`memmove\` is the overlap-safe tool for that shift.`,
      code: `memmove(&v[i + 1], &v[i], (n - i) * sizeof v[0]);`,
    },
  ],
  'c-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The C standard library is small but full of sharp edges. These cards cover a few functions you will use constantly and the exact behavior that surprises people.`,
    },
    {
      title: 'floor and ceil are not a cast',
      body: `\`floor\` rounds toward negative infinity and \`ceil\` toward positive infinity. A cast to \`int\` instead truncates toward zero, which differs for negative values.`,
      code: `floor(-2.5);  // -3
ceil(-2.5);   // -2
(int)-2.5;    // -2: truncation`,
    },
    {
      title: "Check scanf's return count",
      body: `\`scanf\` returns how many items it assigned: 1 means one int was read, 0 a matching failure, \`EOF\` end of input. Looping while it equals 1 stops correctly.`,
      code: `int n;
while (scanf("%d", &n) == 1) { /* n is valid */ }`,
    },
    {
      title: 'struct tm fields are offset',
      body: `\`tm_year\` counts years since 1900 and \`tm_mon\` starts at 0, so March 2024 is year 124 and month 2. \`strftime\` adds them back when formatting.`,
      code: `t.tm_year = 2024 - 1900;
t.tm_mon = 2; // March`,
    },
    {
      title: 'rand() % n is biased',
      body: `\`rand()\` spreads over a range that usually does not divide evenly by n, so some results are slightly more likely. The sequence is also implementation-defined, so the same seed gives different numbers on different libraries. Seed once with \`srand\`, and use a proper random source for anything security-related.`,
      code: `srand((unsigned)time(NULL));
int roll = rand() % 6 + 1; // biased, but fine for a game`,
    },
    {
      title: 'atoi cannot report errors',
      body: `\`atoi\` returns 0 for both "0" and "garbage". Use \`strtol\` with \`errno\` and an end pointer when the input might be invalid.`,
      code: `char *end;
errno = 0;
long n = strtol("42x", &end, 10);
if (errno || *end) puts("not a number");`,
    },
  ],
};
