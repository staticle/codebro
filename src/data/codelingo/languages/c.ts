/**
 * CodeLingo: the C playground course.
 *
 * Eleven units follow the shared language roadmap. C has no classes, so the
 * structs unit models abstraction with structs, unions, function pointers and
 * opaque types, and the functional unit leans on callbacks and const.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const C_UNITS: CodeLingoUnit[] = [
  {
    id: 'c-overview',
    title: 'C Overview',
    description: 'What C is, where it runs, and how it manages memory.',
    color: '#58cc02',
    lessons: [
      {
        id: 'c-overview',
        title: 'What C is',
        challenges: [
          {
            id: 'c-overview:1',
            type: 'assist',
            question: 'Where does C code run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              {
                id: 'b',
                text: 'It is compiled to native code for operating systems, embedded chips and almost everything between',
              },
              { id: 'c', text: 'Only on the Java virtual machine' },
              { id: 'd', text: 'Only as an interpreted script' },
            ],
            correctOption: 'b',
            explanation:
              'A C compiler targets a machine directly, so the same language covers kernels, microcontrollers and applications; the runtimes of Python or JavaScript are themselves largely written in C.',
          },
          {
            id: 'c-overview:2',
            type: 'select',
            question: 'C is statically typed. What does that mean?',
            options: [
              {
                id: 'a',
                text: 'Every expression has a type the compiler checks before the program runs',
              },
              { id: 'b', text: 'Values carry their type at runtime and can change it freely' },
              { id: 'c', text: 'There are no types, only bytes' },
              { id: 'd', text: 'Types are checked only when a pointer is dereferenced' },
            ],
            correctOption: 'a',
            explanation:
              'Declarations fix the type of each object at compile time; C still converts arithmetic types implicitly, so "static" does not mean strict.',
          },
          {
            id: 'c-overview:3',
            type: 'assist',
            question: 'Which description matches how a C program uses memory?',
            options: [
              { id: 'a', text: 'A garbage collector reclaims everything automatically' },
              { id: 'b', text: 'All variables live on the heap until the process exits' },
              {
                id: 'c',
                text: 'Locals live on the stack and die with their function, while malloc/free manage heap blocks you own',
              },
              { id: 'd', text: 'The operating system manages memory per line of code' },
            ],
            correctOption: 'c',
            explanation:
              'Automatic (stack) storage is tied to the function call; dynamic storage from malloc lasts until free, so the programmer decides when it ends.',
          },
          {
            id: 'c-overview:4',
            type: 'select',
            question: 'What does this program print?',
            code: `int x = 42;
int *p = &x;
*p = 7;
printf("%d\\n", x);`,
            options: [
              { id: 'a', text: '42' },
              { id: 'b', text: '7' },
              { id: 'c', text: 'The address of x' },
              { id: 'd', text: 'It does not compile.' },
            ],
            correctOption: 'b',
            explanation:
              'p stores the address of x, so *p names the same object; writing 7 through the pointer is visible as x.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-basics',
    title: 'C Basics',
    description: 'Pointers, arrays, strings and the C type system.',
    color: '#58cc02',
    lessons: [
      {
        id: 'c-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'c-basics:1',
            type: 'select',
            question: 'On a 64-bit machine, what does this program print?',
            code: `void f(int a[]) {
    printf("%zu\\n", sizeof a);
}
int main(void) {
    int v[10];
    f(v);
}`,
            options: [
              { id: 'a', text: '40' },
              { id: 'b', text: '8, the size of a pointer' },
              { id: 'c', text: '10' },
              { id: 'd', text: 'It does not compile.' },
            ],
            correctOption: 'b',
            explanation:
              'An array parameter decays to a pointer, so sizeof sees int* rather than the 10-element array.',
          },
          {
            id: 'c-basics:2',
            type: 'assist',
            question: 'What does `const char* s = "hello";` forbid?',
            options: [
              { id: 'a', text: 'Writing through s, because the literal must not be modified.' },
              { id: 'b', text: 'Reassigning s to point elsewhere.' },
              { id: 'c', text: 'Reading s[0].' },
              { id: 'd', text: 'Passing s to printf.' },
            ],
            correctOption: 'a',
            explanation:
              'const applies to the pointed-to characters; the pointer itself can still be reassigned, and reading through it is fine.',
          },
          {
            id: 'c-basics:3',
            type: 'select',
            question: 'What does this program print?',
            code: `int a = 7, b = 2;
printf("%d %d\\n", a / b, a % b);
printf("%.1f\\n", (double)a / b);`,
            options: [
              { id: 'a', text: '3.5 1 then 3.5' },
              { id: 'b', text: '3 1 then 3.0' },
              { id: 'c', text: '3 1 then 3.5' },
              { id: 'd', text: '4 1 then 3.5' },
            ],
            correctOption: 'c',
            explanation:
              'Integer division truncates and % gives the remainder; casting one operand to double makes the second division floating point.',
          },
          {
            id: 'c-basics:4',
            type: 'assist',
            question: 'Which statement about a null pointer in C is correct?',
            options: [
              { id: 'a', text: 'Dereferencing NULL yields 0.' },
              { id: 'b', text: 'NULL is the same as an uninitialized pointer.' },
              { id: 'c', text: 'free(NULL) is an error.' },
              { id: 'd', text: 'Dereferencing NULL is undefined behavior, so it must be checked first.' },
            ],
            correctOption: 'd',
            explanation:
              'NULL is a valid pointer value meaning it points to nothing; reading through it is undefined behavior, while an uninitialized pointer holds an indeterminate value.',
          },
        ],
      },
      {
        id: 'c-fundamentals-conversions',
        title: 'Type conversion & casts',
        challenges: [
          {
            id: 'c-fundamentals-conversions:1',
            type: 'select',
            question: 'On a typical 64-bit machine, what does this print?',
            code: `int i = -1;
unsigned u = 1;
printf("%d\\n", i < u);`,
            options: [
              { id: 'a', text: '1' },
              { id: 'b', text: '0' },
              { id: 'c', text: '-1' },
              { id: 'd', text: 'It is undefined behavior.' },
            ],
            correctOption: 'b',
            explanation:
              'Mixing int and unsigned converts i to unsigned, so -1 becomes UINT_MAX, which is not less than 1; the comparison is false and prints 0.',
          },
          {
            id: 'c-fundamentals-conversions:2',
            type: 'assist',
            question: 'What does `int n = 3.9;` store?',
            options: [
              { id: 'a', text: '3, because the fraction is dropped' },
              { id: 'b', text: '4, because it rounds' },
              { id: 'c', text: 'A compile error' },
              { id: 'd', text: 'An unspecified value' },
            ],
            correctOption: 'a',
            explanation:
              'Converting a floating-point value to an integer truncates toward zero, so -3.9 would become -3; write a cast when the narrowing is intentional.',
          },
          {
            id: 'c-fundamentals-conversions:3',
            type: 'select',
            question: 'What does this print?',
            code: `unsigned char a = 200, b = 100;
printf("%d\\n", a + b);`,
            options: [
              { id: 'a', text: '300' },
              { id: 'b', text: '44' },
              { id: 'c', text: '255' },
              { id: 'd', text: 'It overflows.' },
            ],
            correctOption: 'a',
            explanation:
              'Integer promotion converts both unsigned char operands to int before adding, so the sum is 300; storing it back into an unsigned char would keep only 44.',
          },
          {
            id: 'c-fundamentals-conversions:4',
            type: 'assist',
            question: 'Why prefer `strtol` over `atoi` when reading a number from text?',
            options: [
              {
                id: 'a',
                text: 'strtol reports where parsing stopped and sets errno on overflow, while atoi returns 0 for both "0" and garbage',
              },
              { id: 'b', text: 'atoi is not part of the standard library' },
              { id: 'c', text: 'strtol only accepts positive numbers' },
              { id: 'd', text: 'atoi returns a double' },
            ],
            correctOption: 'a',
            explanation:
              'strtol gives an end pointer and an error flag, so invalid input and out-of-range values are distinguishable; atoi silently gives up.',
          },
        ],
      },
      {
        id: 'c-fundamentals-scope',
        title: 'Scope & lifetime',
        challenges: [
          {
            id: 'c-fundamentals-scope:1',
            type: 'select',
            question: 'What does this print?',
            code: `int x = 1;
int main(void) {
    int x = 2;
    { int x = 3; printf("%d ", x); }
    printf("%d\\n", x);
}`,
            options: [
              { id: 'a', text: '3 2' },
              { id: 'b', text: '2 2' },
              { id: 'c', text: '3 3' },
              { id: 'd', text: '1 2' },
            ],
            correctOption: 'a',
            explanation:
              'Each declaration hides the previous x until its block ends, so the inner block prints 3 and then the function scope sees 2 again.',
          },
          {
            id: 'c-fundamentals-scope:2',
            type: 'assist',
            question: 'What does `static` do to a local variable?',
            code: `int counter(void) {
    static int n = 0;
    return ++n;
}`,
            options: [
              {
                id: 'a',
                text: 'It gives n static storage duration: initialized once and kept between calls',
              },
              { id: 'b', text: 'It makes n read-only' },
              { id: 'c', text: 'It moves n to the heap' },
              { id: 'd', text: 'It makes each call get a fresh n' },
            ],
            correctOption: 'a',
            explanation:
              'An automatic local is recreated per call; static storage lives for the whole program, so counter() returns 1, 2, 3... and the initializer runs only once.',
          },
          {
            id: 'c-fundamentals-scope:3',
            type: 'select',
            question: 'What is wrong with this function?',
            code: `int *make(void) {
    int n = 5;
    return &n;
}`,
            options: [
              { id: 'a', text: 'Nothing: the caller gets 5' },
              {
                id: 'b',
                text: 'n has automatic storage and dies at return, so the pointer dangles',
              },
              { id: 'c', text: 'It should return n instead of &n' },
              { id: 'd', text: 'int cannot be returned by address' },
            ],
            correctOption: 'b',
            explanation:
              'The stack frame is gone once make returns; dereferencing the returned pointer is undefined behavior. Return a value, or allocate the int with malloc.',
          },
          {
            id: 'c-fundamentals-scope:4',
            type: 'select',
            question: 'What is true of the last line?',
            code: `int *p = malloc(sizeof *p);
*p = 7;
free(p);
printf("%d\\n", *p);`,
            options: [
              { id: 'a', text: 'It prints 7, since the memory is still there' },
              { id: 'b', text: 'It is undefined behavior: p dangles after free' },
              { id: 'c', text: 'It prints 0, because free zeroes the block' },
              { id: 'd', text: 'It is a compile error' },
            ],
            correctOption: 'b',
            explanation:
              'free ends the lifetime of the block but leaves the address in p; reading through it is use-after-free. Setting p = NULL afterwards makes the mistake easier to catch.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-types',
    title: 'C Types & Linkage',
    description: 'Basic types, implementation-defined sizes and what static really does.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'c-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'c-primitive-types:1',
            type: 'select',
            question: 'On a typical 64-bit Linux system (LP64), what is sizeof(long)?',
            options: [
              { id: 'a', text: '4' },
              { id: 'b', text: '8' },
              { id: 'c', text: '16' },
              { id: 'd', text: 'Depends on the optimizer' },
            ],
            correctOption: 'b',
            explanation:
              'LP64 means long and pointers are 8 bytes while int stays 4. Windows is LLP64, where long is still 4 bytes.',
          },
          {
            id: 'c-primitive-types:2',
            type: 'assist',
            question: 'Which header defines INT_MAX and CHAR_BIT?',
            options: [
              { id: 'a', text: '<stdint.h>', mono: true },
              { id: 'b', text: '<limits.h>', mono: true },
              { id: 'c', text: '<stdlib.h>', mono: true },
              { id: 'd', text: '<float.h>', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '<limits.h> holds integer limits; <float.h> holds DBL_MAX and friends; <stdint.h> provides fixed-width types like int32_t.',
          },
          {
            id: 'c-primitive-types:3',
            type: 'select',
            question: 'What happens on signed int overflow in C?',
            options: [
              { id: 'a', text: 'It wraps to the minimum value' },
              { id: 'b', text: 'It is undefined behavior' },
              { id: 'c', text: 'It saturates at INT_MAX' },
              { id: 'd', text: 'It raises SIGFPE' },
            ],
            correctOption: 'b',
            explanation:
              'Unsigned arithmetic wraps modulo 2^N, but signed overflow is undefined behavior: optimizers may assume it never happens.',
          },
          {
            id: 'c-primitive-types:4',
            type: 'assist',
            question: 'Which of these is an aggregate (non-primitive) type?',
            options: [
              { id: 'a', text: 'int', mono: true },
              { id: 'b', text: 'char', mono: true },
              { id: 'c', text: 'struct', mono: true },
              { id: 'd', text: 'double', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'struct and union are aggregates, arrays and pointers are derived types; int, char and double are basic types.',
          },
        ],
      },
      {
        id: 'c-access-modifiers',
        title: 'Linkage & visibility',
        challenges: [
          {
            id: 'c-access-modifiers:1',
            type: 'assist',
            question: 'What does static do to a file-scope function?',
            options: [
              { id: 'a', text: 'Gives it internal linkage' },
              { id: 'b', text: 'Makes it thread-safe' },
              { id: 'c', text: 'Forces it inline' },
              { id: 'd', text: 'Gives it external linkage' },
            ],
            correctOption: 'a',
            explanation:
              'static limits the name to the translation unit. Without it the function has external linkage and other files can call it.',
          },
          {
            id: 'c-access-modifiers:2',
            type: 'select',
            question: 'What does this declaration do?',
            code: 'extern int counter;',
            options: [
              { id: 'a', text: 'Defines counter and zeroes it' },
              { id: 'b', text: 'Declares counter without allocating storage' },
              { id: 'c', text: 'Makes counter static' },
              { id: 'd', text: 'Creates a pointer to counter' },
            ],
            correctOption: 'b',
            explanation:
              'extern promises a definition elsewhere; a definition without extern allocates the object. Linking fails if no file defines it.',
          },
          {
            id: 'c-access-modifiers:3',
            type: 'assist',
            question: 'Can code in another translation unit read a struct member?',
            options: [
              { id: 'a', text: 'No, members are private' },
              { id: 'b', text: 'Only through getters' },
              { id: 'c', text: 'Yes, struct members have no access control' },
              { id: 'd', text: 'Only if the struct is static' },
            ],
            correctOption: 'c',
            explanation:
              'C has no access modifiers inside structs. Visibility comes from where the type and object are declared, plus linkage.',
          },
          {
            id: 'c-access-modifiers:4',
            type: 'select',
            question: 'What is the default linkage of a file-scope variable with no static or extern?',
            options: [
              { id: 'a', text: 'external' },
              { id: 'b', text: 'internal' },
              { id: 'c', text: 'none' },
              { id: 'd', text: 'automatic' },
            ],
            correctOption: 'a',
            explanation:
              'File-scope objects default to external linkage; static makes them internal, and extern refers to an existing definition.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-control',
    title: 'C Control flow',
    description: 'Loops, functions, recursion and error codes.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'c-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'c-control:1',
            type: 'select',
            question: 'What does this program print?',
            code: `int i = 0, sum = 0;
while (i < 5) {
    i++;
    if (i == 3) continue;
    sum += i;
}
printf("%d\\n", sum);`,
            options: [
              { id: 'a', text: '15' },
              { id: 'b', text: '12' },
              { id: 'c', text: '9' },
              { id: 'd', text: '10' },
            ],
            correctOption: 'b',
            explanation:
              'continue skips adding 3 but the loop keeps going, so the total is 1 + 2 + 4 + 5 = 12.',
          },
          {
            id: 'c-control:2',
            type: 'assist',
            question:
              'A C function can fail. Which convention lets the caller tell success from failure without exceptions?',
            options: [
              { id: 'a', text: 'Ignore the return value, since errno is always set.' },
              { id: 'b', text: 'Use try/catch around the call.' },
              { id: 'c', text: 'Return an error code and document it; the caller checks it (errno may add detail).' },
              { id: 'd', text: 'Abort the process on every failure.' },
            ],
            correctOption: 'c',
            explanation:
              'C has no exceptions, so return values (often 0 for success, negative for errors) plus errno are the standard error channel.',
          },
          {
            id: 'c-control:3',
            type: 'select',
            question: 'What does `f(4)` return?',
            code: `int f(int n) {
    if (n <= 1) return 1;
    return n * f(n - 1);
}`,
            options: [
              { id: 'a', text: '10' },
              { id: 'b', text: '6' },
              { id: 'c', text: '4' },
              { id: 'd', text: '24' },
            ],
            correctOption: 'd',
            explanation:
              'The base case returns 1 and each frame multiplies by n, giving 4 * 3 * 2 * 1 = 24.',
          },
          {
            id: 'c-control:4',
            type: 'assist',
            question: 'What happens when a `case` in a C `switch` has no `break`?',
            options: [
              { id: 'a', text: 'Execution falls through into the next case.' },
              { id: 'b', text: 'The switch exits immediately.' },
              { id: 'c', text: 'It is a compile error.' },
              { id: 'd', text: 'The default case runs first.' },
            ],
            correctOption: 'a',
            explanation:
              'A switch is a jump target, not a set of exclusive branches; break (or return) is what leaves it.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-collections',
    title: 'C Collections',
    description: 'Arrays, strings and hand-built data structures.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'c-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'c-collections:1',
            type: 'select',
            question: 'What contract does this `qsort` comparator follow?',
            code: `int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}
qsort(v, n, sizeof v[0], cmp);`,
            options: [
              { id: 'a', text: 'It returns positive, zero or negative as x is greater, equal or less than y.' },
              { id: 'b', text: 'It returns the address difference as a pointer.' },
              { id: 'c', text: 'It swaps the elements itself.' },
              { id: 'd', text: 'It must return a bool.' },
            ],
            correctOption: 'a',
            explanation:
              'qsort expects a three-way comparison; the subtraction of the two comparisons yields 1, 0 or -1 without integer overflow.',
          },
          {
            id: 'c-collections:2',
            type: 'assist',
            question: 'You grow a heap array with `realloc`. Why assign the result to a temporary first?',
            options: [
              { id: 'a', text: 'realloc requires a temporary for alignment.' },
              { id: 'b', text: 'The old block is always freed on failure.' },
              { id: 'c', text: 'On failure realloc returns NULL, and overwriting the original pointer would leak the old block.' },
              { id: 'd', text: 'It makes realloc O(1).' },
            ],
            correctOption: 'c',
            explanation:
              'When realloc fails the original block is still valid; keeping its pointer lets you free it or retry.',
          },
          {
            id: 'c-collections:3',
            type: 'select',
            question: 'What is wrong with this code?',
            code: `char buf[8];
strcpy(buf, "01234567");`,
            options: [
              { id: 'a', text: 'strcpy cannot copy digits.' },
              { id: 'b', text: 'It writes 9 bytes into an 8-byte buffer, including the terminator: a buffer overflow.' },
              { id: 'c', text: 'buf should be a pointer.' },
              { id: 'd', text: 'It leaks memory.' },
            ],
            correctOption: 'b',
            explanation:
              'strcpy also copies the terminating NUL, one byte past the array; use snprintf or a larger buffer.',
          },
          {
            id: 'c-collections:4',
            type: 'assist',
            question: 'You need a hash map in plain C. Which building blocks are typical?',
            options: [
              { id: 'a', text: 'A sorted array and binary search.' },
              { id: 'b', text: 'A function pointer and a union.' },
              { id: 'c', text: 'malloc alone.' },
              { id: 'd', text: 'A hash function, a bucket array, and a collision strategy such as chaining.' },
            ],
            correctOption: 'd',
            explanation:
              'C ships no map type, so you combine hashing, storage and collision handling, plus key comparison and resizing.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-structs',
    title: 'C Structs & abstraction',
    description: 'Structs, unions, function pointers and opaque types.',
    color: '#ff9600',
    lessons: [
      {
        id: 'c-structs',
        title: 'Structs, unions & callbacks',
        challenges: [
          {
            id: 'c-structs:1',
            type: 'select',
            question: 'Why are the parentheses required in this declaration?',
            code: `int (*cmp)(const void*, const void*);
qsort(values, n, sizeof values[0], cmp);`,
            options: [
              {
                id: 'a',
                text: 'Without them, int* cmp(...) declares a function returning int*, not a pointer to function.',
              },
              { id: 'b', text: 'They make cmp a const pointer.' },
              { id: 'c', text: 'They are optional: both forms declare the same type.' },
              { id: 'd', text: 'They declare an array of function pointers.' },
            ],
            correctOption: 'a',
            explanation:
              'The declarator reads like an expression: (*cmp)(...) is a pointer to a function, while *cmp(...) is a function returning a pointer.',
          },
          {
            id: 'c-structs:2',
            type: 'assist',
            question: 'How does a C library hide a struct layout from its users while still letting them hold it?',
            options: [
              { id: 'a', text: 'Put the full struct in the header but mark it private.' },
              { id: 'b', text: 'Use void* with no library functions.' },
              { id: 'c', text: 'Use a union of every field.' },
              {
                id: 'd',
                text: 'Expose typedef struct Foo Foo; and a pointer, defining the struct only in the .c file.',
              },
            ],
            correctOption: 'd',
            explanation:
              'Users can only pass the opaque pointer to library functions such as constructors and accessors, which preserves encapsulation without classes.',
          },
          {
            id: 'c-structs:3',
            type: 'select',
            question: 'How do you safely read `data.key`?',
            code: `struct Event {
    enum { CLICK, KEY } kind;
    union {
        int x;
        char key;
    } data;
};`,
            options: [
              { id: 'a', text: 'Always read it; unions are safe.' },
              { id: 'b', text: 'Zero the struct first.' },
              { id: 'c', text: 'Check that kind == KEY first.' },
              { id: 'd', text: 'Cast data to char*.' },
            ],
            correctOption: 'c',
            explanation:
              'A union holds one member at a time, and the tag records which one is live; reading the wrong member reinterprets the stored bytes instead of giving the value you wrote.',
          },
          {
            id: 'c-structs:4',
            type: 'assist',
            question: 'In C, how do you usually model "a Car has an Engine"?',
            options: [
              { id: 'a', text: 'Copy the Engine functions into Car.' },
              { id: 'b', text: 'Embed an Engine field (or a pointer) in Car and pass Car to functions.' },
              { id: 'c', text: 'Use the : inheritance operator.' },
              { id: 'd', text: 'Make Engine a global variable.' },
            ],
            correctOption: 'b',
            explanation:
              'Composition in C is a member or pointer plus functions taking the outer struct; the language has no inheritance keyword.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-functional',
    title: 'C Functional',
    description: 'Callbacks, const and function pointers as values.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'c-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'c-functional:1',
            type: 'select',
            question: 'What does the final expression evaluate to?',
            code: `int apply(int (*op)(int, int), int a, int b) {
    return op(a, b);
}
int add(int x, int y) { return x + y; }
apply(add, 2, 3);`,
            options: [
              { id: 'a', text: '5' },
              { id: 'b', text: '23' },
              { id: 'c', text: '2' },
              { id: 'd', text: 'It does not compile.' },
            ],
            correctOption: 'a',
            explanation:
              'add is passed as a function pointer and called inside apply with the arguments 2 and 3.',
          },
          {
            id: 'c-functional:2',
            type: 'assist',
            question: 'C has function pointers but no closures. How do you pass extra state to a callback?',
            options: [
              { id: 'a', text: 'A global variable is the only option.' },
              { id: 'b', text: 'A void* context parameter that the callback casts back to the real type.' },
              { id: 'c', text: 'Lambdas capture it automatically.' },
              { id: 'd', text: 'The function pointer stores the state itself.' },
            ],
            correctOption: 'b',
            explanation:
              'A plain function pointer carries no environment, so the usual pattern is a callback plus an opaque context argument.',
          },
          {
            id: 'c-functional:3',
            type: 'select',
            question: 'Why does this parameter use `const`?',
            code: `void print(const char* s) {
    while (*s) putchar(*s++);
}`,
            options: [
              { id: 'a', text: 'It makes the pointer s immutable.' },
              { id: 'b', text: 'It copies the string.' },
              { id: 'c', text: 'putchar requires a const argument.' },
              { id: 'd', text: 'print only reads the characters, and const accepts both const and non-const strings.' },
            ],
            correctOption: 'd',
            explanation:
              'const promises no writes through s while the pointer itself still advances; it also lets callers pass const data.',
          },
          {
            id: 'c-functional:4',
            type: 'assist',
            question: '`qsort` from the C standard library is a higher-order function because:',
            options: [
              { id: 'a', text: 'It only sorts numbers.' },
              { id: 'b', text: 'It returns a function.' },
              { id: 'c', text: 'It takes a function pointer that it calls to compare elements.' },
              { id: 'd', text: 'It uses recursion internally.' },
            ],
            correctOption: 'c',
            explanation:
              'The sorting algorithm is fixed but the comparison is supplied by the caller, which is what makes it higher-order.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-concurrency',
    title: 'C Concurrency',
    description: 'pthreads, atomics and shared memory.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'c-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'c-concurrency:1',
            type: 'select',
            question: 'What is the bug in this function?',
            code: `void push(Node* n) {
    pthread_mutex_lock(&lock);
    n->next = head;
    head = n;
    if (n->value < 0) return;
    pthread_mutex_unlock(&lock);
}`,
            options: [
              { id: 'a', text: 'head is written twice.' },
              { id: 'b', text: 'The lock must be taken after the writes.' },
              { id: 'c', text: 'The early return leaves the mutex locked, so other threads block forever.' },
              { id: 'd', text: 'pthread_mutex_lock is not thread-safe.' },
            ],
            correctOption: 'c',
            explanation:
              'Every path out of the critical section must unlock; guard-style cleanup or unlocking before the return fixes it.',
          },
          {
            id: 'c-concurrency:2',
            type: 'assist',
            question: 'For a shared counter incremented by many threads, what is the correct C11 choice?',
            options: [
              { id: 'a', text: 'A plain int marked volatile.' },
              { id: 'b', text: 'A static int.' },
              { id: 'c', text: 'A register int.' },
              { id: 'd', text: '_Atomic int with atomic_fetch_add, or a plain int guarded by a mutex.' },
            ],
            correctOption: 'd',
            explanation:
              'volatile stops caching but does not make the read-modify-write atomic; _Atomic operations (or a mutex) do.',
          },
          {
            id: 'c-concurrency:3',
            type: 'select',
            question: 'Two threads run `worker`. What is true of `total`?',
            code: `int total = 0;
void* worker(void* arg) {
    for (int i = 0; i < 1000; i++) total++;
    return NULL;
}`,
            options: [
              { id: 'a', text: 'The unsynchronized ++ is a data race, so the final value is undefined.' },
              { id: 'b', text: 'It is exactly 2000 because int increments are atomic.' },
              { id: 'c', text: 'It is exactly 1000.' },
              { id: 'd', text: 'The compiler rejects it.' },
            ],
            correctOption: 'a',
            explanation:
              '++ is a load, add and store, so interleavings lose updates; in C11 a data race is undefined behavior.',
          },
          {
            id: 'c-concurrency:4',
            type: 'assist',
            question:
              'A producer/consumer queue uses a mutex and a condition variable. Why does the consumer wait in a loop around `pthread_cond_wait`?',
            options: [
              { id: 'a', text: 'To make the wait non-blocking.' },
              { id: 'b', text: 'To re-check the queue after spurious wakeups and before popping.' },
              { id: 'c', text: 'To unlock the mutex permanently.' },
              { id: 'd', text: 'Because the queue is sorted.' },
            ],
            correctOption: 'b',
            explanation:
              'cond_wait can return without a signal, so the predicate must be tested again while holding the mutex.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-machine-coding',
    title: 'C Machine coding',
    description: 'Small systems built from C primitives.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'c-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'c-machine-coding:1',
            type: 'assist',
            question: 'Which design gives an O(1) LRU cache in C?',
            options: [
              { id: 'a', text: 'A doubly linked list of entries plus a hash table from key to list node.' },
              { id: 'b', text: 'A sorted array of keys with binary search.' },
              { id: 'c', text: 'A stack plus a queue.' },
              { id: 'd', text: 'A single linked list searched linearly.' },
            ],
            correctOption: 'a',
            explanation:
              'The hash table locates a node in O(1), and the list moves it to the front on use and evicts the tail when full.',
          },
          {
            id: 'c-machine-coding:2',
            type: 'select',
            question: 'In this ring buffer, what does `next == read` mean?',
            code: `size_t next = (write + 1) % capacity;
if (next == read) {
    /* buffer full */
}`,
            options: [
              { id: 'a', text: 'The buffer is empty.' },
              { id: 'b', text: 'The buffer must be reallocated.' },
              { id: 'c', text: 'The buffer is full: one slot is kept free so full differs from empty.' },
              { id: 'd', text: 'A data race occurred.' },
            ],
            correctOption: 'c',
            explanation:
              'With write == read meaning empty, reserving one slot lets full be detected as the write index one behind read.',
          },
          {
            id: 'c-machine-coding:3',
            type: 'select',
            question: 'What retry policy does this loop implement?',
            code: `int delay = 100;
for (int i = 0; i < retries; i++) {
    if (send() == 0) return 0;
    sleep_ms(delay);
    delay = delay < MAX_DELAY / 2 ? delay * 2 : MAX_DELAY;
}
return -1;`,
            options: [
              { id: 'a', text: 'Linear growth without a cap.' },
              { id: 'b', text: 'A fixed delay.' },
              { id: 'c', text: 'Random jitter.' },
              { id: 'd', text: 'Exponential backoff capped at MAX_DELAY.' },
            ],
            correctOption: 'd',
            explanation:
              'Each failure doubles the delay until it reaches MAX_DELAY, and the attempt count bounds the total tries.',
          },
          {
            id: 'c-machine-coding:4',
            type: 'assist',
            question: 'For a small in-process pub/sub broker in C, what is a reasonable structure?',
            options: [
              { id: 'a', text: 'A single global callback with no topic.' },
              { id: 'b', text: 'An array of subscribers per topic, each with a callback and context pointer, protected by a mutex.' },
              { id: 'c', text: 'A linked list of threads that never join.' },
              { id: 'd', text: 'A file per message.' },
            ],
            correctOption: 'b',
            explanation:
              'Callback plus context models a handler, and the mutex keeps the registry consistent when subscribe or unsubscribe races with publish.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-strings',
    title: 'C Strings & text',
    description: 'NUL-terminated byte arrays and the string.h toolbox.',
    color: '#ffc800',
    lessons: [
      {
        id: 'c-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'c-strings:1',
            type: 'assist',
            question: 'What is a C string, exactly?',
            options: [
              { id: 'a', text: 'A NUL-terminated array of bytes with no stored length.' },
              { id: 'b', text: 'A length-prefixed sequence of Unicode code points.' },
              { id: 'c', text: 'An immutable object with a cached hash.' },
              { id: 'd', text: 'A linked list of characters.' },
            ],
            correctOption: 'a',
            explanation:
              'Functions such as strlen scan until the first zero byte, so an embedded NUL ends the string early; char is one byte and UTF-8 is only a convention.',
          },
          {
            id: 'c-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `char path[] = "/usr/local/bin";
char* base = strrchr(path, '/');
printf("%s\\n", base ? base + 1 : path);`,
            options: [
              { id: 'a', text: 'bin' },
              { id: 'b', text: '/bin' },
              { id: 'c', text: 'usr' },
              { id: 'd', text: 'local/bin' },
            ],
            correctOption: 'a',
            explanation:
              'strrchr finds the last slash, so base + 1 points at the final component; stopping at an earlier slash would keep more of the path.',
          },
          {
            id: 'c-strings:3',
            type: 'select',
            question: 'What line does this print?',
            code: `char buf[16];
snprintf(buf, sizeof buf, "%04d|%-3s|%.1f", 42, "ab", 3.14159);
puts(buf);`,
            options: [
              { id: 'a', text: '0042|ab |3.1', mono: true },
              { id: 'b', text: '42|ab|3.14', mono: true },
              { id: 'c', text: '0042| ab|3.1', mono: true },
              { id: 'd', text: '0042|ab|3.2', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '%04d zero-pads to width 4, %-3s left-justifies in 3 columns, and %.1f rounds to one decimal; snprintf also guarantees the result is NUL-terminated.',
          },
          {
            id: 'c-strings:4',
            type: 'assist',
            question: 'Why is `if (a == b)` the wrong way to compare two C strings?',
            options: [
              { id: 'a', text: 'It compares the pointers, not the characters; use strcmp(a, b) == 0.' },
              { id: 'b', text: 'It compares only the first character.' },
              { id: 'c', text: 'It stops at the first space.' },
              { id: 'd', text: 'It works only for literals.' },
            ],
            correctOption: 'a',
            explanation:
              'Array names decay to addresses, so == asks whether both point at the same memory; strcmp walks both strings until a difference or the NUL terminator.',
          },
        ],
      },
    ],
  },
  {
    id: 'c-stdlib',
    title: 'C Standard library',
    description: 'math.h, stdio.h, time.h and the rest of libc.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'c-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'c-collections-framework:1',
            type: 'assist',
            question: 'C has no container library. What does an idiomatic growable sequence look like?',
            options: [
              { id: 'a', text: 'A pointer, a length and a capacity, grown with realloc.' },
              { id: 'b', text: 'A std::vector from <vector.h>.' },
              { id: 'c', text: 'A built-in list type with push and pop.' },
              { id: 'd', text: 'An ArrayList from <stdlib.h>.' },
            ],
            correctOption: 'a',
            explanation:
              'Arrays are the only built-in aggregate and they carry no length, so the size travels beside the pointer and realloc grows the buffer.',
          },
          {
            id: 'c-collections-framework:2',
            type: 'select',
            question: 'What does this print?',
            code: `int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}
int v[] = {1, 3, 5, 7, 9};
int key = 7;
int* p = bsearch(&key, v, 5, sizeof v[0], cmp);
printf("%d\\n", p ? *p : -1);`,
            options: [
              { id: 'a', text: '7' },
              { id: 'b', text: '-1' },
              { id: 'c', text: '0' },
              { id: 'd', text: '3' },
            ],
            correctOption: 'a',
            explanation:
              'bsearch halves the sorted array and returns a pointer to a matching element, or NULL when there is none; 7 is present.',
          },
          {
            id: 'c-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `int v[5] = {1, 2, 4, 0, 0};
int n = 3;
memmove(&v[3], &v[2], (n - 2) * sizeof v[0]);
v[2] = 3;
printf("%d %d %d %d\\n", v[0], v[1], v[2], v[3]);`,
            options: [
              { id: 'a', text: '1 2 3 4', mono: true },
              { id: 'b', text: '1 2 4 0', mono: true },
              { id: 'c', text: '1 2 3 0', mono: true },
              { id: 'd', text: '1 2 4 4', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The tail shifts right by one slot with the overlap-safe memmove, then 3 lands in the hole: insertion in the middle costs O(n).',
          },
          {
            id: 'c-collections-framework:4',
            type: 'assist',
            question: 'For a plain C array of n ints, which complexity claims are right?',
            options: [
              {
                id: 'a',
                text: 'Indexing is O(1), linear search O(n), bsearch O(log n) on sorted input, and inserting in the middle O(n).',
              },
              { id: 'b', text: 'Indexing is O(n) and inserting at the front is O(1).' },
              { id: 'c', text: 'Search is O(1) even without sorting.' },
              { id: 'd', text: 'Everything is O(1) because the array is contiguous.' },
            ],
            correctOption: 'a',
            explanation:
              'Contiguous storage makes v[i] constant time, but searching and shifting elements depend on how many you must touch.',
          },
        ],
      },
      {
        id: 'c-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'c-stdlib-tour:1',
            type: 'select',
            question: 'What does this print?',
            code: `printf("%.0f %.0f\\n", floor(-2.5), ceil(-2.5));`,
            options: [
              { id: 'a', text: '-3 -2', mono: true },
              { id: 'b', text: '-2 -2', mono: true },
              { id: 'c', text: '-3 -3', mono: true },
              { id: 'd', text: '-2 -3', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'floor rounds toward negative infinity and ceil toward positive infinity; a C cast would truncate toward zero and give -2 for both.',
          },
          {
            id: 'c-stdlib-tour:2',
            type: 'assist',
            question: 'When reading ints from stdin, why write `while (scanf("%d", &n) == 1)`?',
            options: [
              {
                id: 'a',
                text: 'scanf returns how many items it assigned, so 1 means an int was read; 0 or EOF ends the loop.',
              },
              { id: 'b', text: 'It checks that n is positive.' },
              { id: 'c', text: 'It loops forever because scanf never returns EOF.' },
              { id: 'd', text: 'It makes scanf line-buffered.' },
            ],
            correctOption: 'a',
            explanation:
              'The return value distinguishes success from a matching failure (0) and end of input or error (EOF); n is only valid when the count is 1.',
          },
          {
            id: 'c-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `struct tm t = {0};
t.tm_year = 2024 - 1900;
t.tm_mon = 2;
t.tm_mday = 9;
char buf[16];
strftime(buf, sizeof buf, "%Y-%m-%d", &t);
puts(buf);`,
            options: [
              { id: 'a', text: '2024-03-09', mono: true },
              { id: 'b', text: '2024-02-09', mono: true },
              { id: 'c', text: '2024-03-10', mono: true },
              { id: 'd', text: '0124-03-09', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'tm_year counts years since 1900 and tm_mon is 0-based, so 124 and 2 mean March 2024; %Y adds the 1900 back and %m prints 1-12.',
          },
          {
            id: 'c-stdlib-tour:4',
            type: 'assist',
            question: 'Why is `rand() % 6 + 1` a weak way to roll a die?',
            options: [
              {
                id: 'a',
                text: 'Modulo leaves a bias unless the range divides evenly, and the rand sequence is implementation-defined.',
              },
              { id: 'b', text: 'rand returns a float between 0 and 1.' },
              { id: 'c', text: 'It always returns 1.' },
              { id: 'd', text: 'It needs srand after every call.' },
            ],
            correctOption: 'a',
            explanation:
              'rand produces integers in [0, RAND_MAX], so folding them modulo 6 makes some faces slightly more likely, and different C libraries produce different sequences; srand seeds once.',
          },
        ],
      },
    ],
  },
];
