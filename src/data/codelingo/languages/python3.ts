/**
 * The CodeLingo Python 3 course: eleven units from a language overview to
 * machine coding.
 *
 * Content is static and client-side, like the DSA roadmap: each lesson holds
 * four multiple-choice challenges, and progress is stored separately
 * (`../../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const PYTHON3_UNITS: CodeLingoUnit[] = [
  {
    id: 'python3-overview',
    title: 'Python 3 Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'python3-overview',
        title: 'What Python is',
        challenges: [
          {
            id: 'python3-overview:1',
            type: 'assist',
            question: 'Where does Python run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              {
                id: 'b',
                text: 'On any OS with an interpreter, as scripts, a REPL or embedded in an app',
              },
              { id: 'c', text: 'Only on Linux servers' },
              { id: 'd', text: 'Only after compiling to a native executable' },
            ],
            correctOption: 'b',
            explanation:
              'CPython is a portable interpreter: Windows, macOS, Linux and more, from a one-line script to a notebook or a web backend. It is popular for scripting, automation, data work and web services.',
          },
          {
            id: 'python3-overview:2',
            type: 'select',
            question: 'What does "dynamically typed" mean in Python?',
            options: [
              { id: 'a', text: 'Variables have a fixed type chosen at declaration' },
              { id: 'b', text: 'Types belong to objects and are checked at runtime' },
              { id: 'c', text: 'There are no types at all' },
              { id: 'd', text: 'Type hints are enforced by the interpreter' },
            ],
            correctOption: 'b',
            explanation:
              'A name is just a label bound to an object: x = 1 then x = "one" is fine. Optional type hints help tools and readers, but Python does not enforce them at runtime.',
          },
          {
            id: 'python3-overview:3',
            type: 'assist',
            question: 'Which statement about how CPython runs code is true?',
            options: [
              { id: 'a', text: 'It compiles to machine code and runs with no interpreter' },
              { id: 'b', text: 'It requires you to free memory manually' },
              { id: 'c', text: 'Every thread runs its own interpreter' },
              {
                id: 'd',
                text: 'It interprets bytecode, one thread at a time holds the GIL, and a garbage collector reclaims unused objects',
              },
            ],
            correctOption: 'd',
            explanation:
              'Source is compiled to bytecode for a virtual machine. The global interpreter lock (GIL) lets only one thread execute bytecode at a time, and reference counting plus a cycle collector frees objects you can no longer reach.',
          },
          {
            id: 'python3-overview:4',
            type: 'select',
            question: 'Which feature is most distinctive of Python syntax?',
            options: [
              { id: 'a', text: 'Blocks are defined by indentation' },
              { id: 'b', text: 'Every statement ends with a semicolon' },
              { id: 'c', text: 'Curly braces delimit blocks' },
              { id: 'd', text: 'Variables must be declared with var' },
            ],
            correctOption: 'a',
            explanation:
              'Python uses indentation as grammar: a consistently indented block is the body of an if, for, def and so on. There are no braces, and a colon introduces each block.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-basics',
    title: 'Python Basics',
    description: 'Values, types and the syntax you reach for every day.',
    color: '#58cc02',
    lessons: [
      {
        id: 'python3-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'python3-basics:1',
            type: 'select',
            question: 'What does this print?',
            code: `x = [1, 2]
y = x
y.append(3)
print(x)`,
            options: [
              { id: 'a', text: '[1, 2]', mono: true },
              { id: 'b', text: '[1, 2, 3]', mono: true },
              { id: 'c', text: '[3]', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Lists are mutable objects and y = x binds a second name to the same list, so the append is visible through x.',
          },
          {
            id: 'python3-basics:2',
            type: 'assist',
            question: 'Which Python type is immutable?',
            options: [
              { id: 'a', text: 'list', mono: true },
              { id: 'b', text: 'dict', mono: true },
              { id: 'c', text: 'set', mono: true },
              { id: 'd', text: 'tuple', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'A tuple cannot be changed after creation, while lists, dicts and sets all support in-place mutation.',
          },
          {
            id: 'python3-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `print(7 // 2, 7 % 2)`,
            options: [
              { id: 'a', text: '3 1', mono: true },
              { id: 'b', text: '3.5 1', mono: true },
              { id: 'c', text: '4 1', mono: true },
              { id: 'd', text: '3 0', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '// is floor division and % is the remainder: 7 // 2 is 3 and 7 % 2 is 1.',
          },
          {
            id: 'python3-basics:4',
            type: 'assist',
            question: 'What is None?',
            options: [
              { id: 'a', text: 'The integer zero' },
              { id: 'b', text: 'An empty string' },
              { id: 'c', text: "A singleton sentinel meaning 'no value'" },
              { id: 'd', text: 'A keyword that exits a function' },
            ],
            correctOption: 'c',
            explanation:
              "None is the single instance of NoneType used to mean absence of a value, and it is tested with `is None`.",
          },
        ],
      },
      {
        id: 'python3-fundamentals-values',
        title: 'Values & equality',
        challenges: [
          {
            id: 'python3-fundamentals-values:1',
            type: 'select',
            question: 'What does this print?',
            code: `a = [1, 2]
b = [1, 2]
print(a == b, a is b)`,
            options: [
              { id: 'a', text: 'True True', mono: true },
              { id: 'b', text: 'True False', mono: true },
              { id: 'c', text: 'False True', mono: true },
              { id: 'd', text: 'False False', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '== asks whether the values are equal (same contents), while is asks whether both names point to the very same object. Two separate lists are equal but not identical.',
          },
          {
            id: 'python3-fundamentals-values:2',
            type: 'select',
            question: 'What does this print?',
            code: `a = 1000
b = int("1000")
print(a == b, a is b)`,
            options: [
              { id: 'a', text: 'True True', mono: true },
              { id: 'b', text: 'True False', mono: true },
              { id: 'c', text: 'False True', mono: true },
              { id: 'd', text: 'False False', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Both are the integer 1000, so == is True, but they are different objects. CPython caches small ints and some strings as an optimization, so is may happen to work for them - never rely on it for values.',
          },
          {
            id: 'python3-fundamentals-values:3',
            type: 'assist',
            question: 'What does this print?',
            code: `print(1 == True, 1 is True)`,
            options: [
              { id: 'a', text: 'True True', mono: true },
              { id: 'b', text: 'True False', mono: true },
              { id: 'c', text: 'False True', mono: true },
              { id: 'd', text: 'False False', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'bool is a subclass of int, so True equals 1 by value; but True is a distinct bool object, not the int 1. == compares values across types, is never does.',
          },
          {
            id: 'python3-fundamentals-values:4',
            type: 'assist',
            question: 'Why is `x is None` preferred over `x == None`?',
            options: [
              { id: 'a', text: 'is is faster on strings only' },
              {
                id: 'b',
                text: 'None is a singleton, and == can be overridden by a custom __eq__',
              },
              { id: 'c', text: '== does not work with None at all' },
              { id: 'd', text: 'is converts None to False' },
            ],
            correctOption: 'b',
            explanation:
              'There is exactly one None object, so identity is the precise check. == calls __eq__, which a class can customize to lie, and it may coerce types.',
          },
        ],
      },
      {
        id: 'python3-fundamentals-truthiness',
        title: 'Truthiness & boolean logic',
        challenges: [
          {
            id: 'python3-fundamentals-truthiness:1',
            type: 'assist',
            question: 'Which values are falsy?',
            options: [
              { id: 'a', text: 'Only False' },
              { id: 'b', text: 'Only False and None' },
              { id: 'c', text: '0, 0.0, "", [], {}, set(), None and False' },
              { id: 'd', text: 'Every non-string value' },
            ],
            correctOption: 'c',
            explanation:
              'In a condition Python calls bool() on the value: zero numbers, empty containers and strings, None and False are falsy. Everything else - including "0" and [0] - is truthy.',
          },
          {
            id: 'python3-fundamentals-truthiness:2',
            type: 'select',
            question: 'What does this print?',
            code: `print(0 or "fallback", "a" and "b")`,
            options: [
              { id: 'a', text: 'fallback b', mono: true },
              { id: 'b', text: 'True True', mono: true },
              { id: 'c', text: '0 a', mono: true },
              { id: 'd', text: 'fallback True', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'and/or return an operand, not a bool: or returns the first truthy value (or the last), and and returns the first falsy value (or the last). 0 is falsy so or moves on; "a" is truthy so and returns "b".',
          },
          {
            id: 'python3-fundamentals-truthiness:3',
            type: 'select',
            question: 'What does this print?',
            code: `def boom():
    raise ValueError("never")

print(False and boom())`,
            options: [
              { id: 'a', text: 'False', mono: true },
              { id: 'b', text: 'ValueError', mono: true },
              { id: 'c', text: 'None', mono: true },
              { id: 'd', text: 'True', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'and short-circuits: once the left side is falsy it returns it without evaluating the right side, so boom() is never called. Swap the order and the exception would happen.',
          },
          {
            id: 'python3-fundamentals-truthiness:4',
            type: 'assist',
            question: '`count or 5` misbehaves when count is 0. What should you write instead?',
            options: [
              { id: 'a', text: 'count and 5' },
              { id: 'b', text: '5 if count else count' },
              { id: 'c', text: '5 if count is None else count' },
              { id: 'd', text: 'bool(count) or 5' },
            ],
            correctOption: 'c',
            explanation:
              'or replaces every falsy value, and 0 is falsy, so a valid zero becomes 5. Test for the actual missing value, None, so zero survives.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-types',
    title: 'Python Types & Access',
    description: 'Scalars versus containers, numeric limits and how Python spells privacy.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'python3-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'python3-primitive-types:1',
            type: 'assist',
            question:
              'Python has no primitive types at the language level. Which group lists only scalar built-ins?',
            options: [
              { id: 'a', text: 'int, float, bool, str', mono: true },
              { id: 'b', text: 'list, tuple, dict, set', mono: true },
              { id: 'c', text: 'int, list, str, dict', mono: true },
              { id: 'd', text: 'float, set, bool, range', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Every Python value is an object. int, float, bool, str, bytes and NoneType are the scalar built-ins; list, tuple, dict, set and range are containers.',
          },
          {
            id: 'python3-primitive-types:2',
            type: 'select',
            question: 'What is 2**100?',
            options: [
              { id: 'a', text: 'An OverflowError', mono: true },
              { id: 'b', text: 'A float', mono: true },
              { id: 'c', text: 'An exact int', mono: true },
              { id: 'd', text: '0, after wrapping', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'int is arbitrary precision: it grows as needed and is limited by memory, not a fixed width. Only converting huge ints to strings is capped (sys.set_int_max_str_digits).',
          },
          {
            id: 'python3-primitive-types:3',
            type: 'assist',
            question: 'What is a Python float?',
            options: [
              { id: 'a', text: 'A 64-bit IEEE double' },
              { id: 'b', text: 'An arbitrary-precision decimal' },
              { id: 'c', text: 'A 32-bit float' },
              { id: 'd', text: 'A fixed-point number' },
            ],
            correctOption: 'a',
            explanation:
              'float wraps a C double, so 0.1 + 0.2 is not 0.3. Use decimal.Decimal for exact money math and math.isclose for comparisons.',
          },
          {
            id: 'python3-primitive-types:4',
            type: 'select',
            question: 'What does True + True evaluate to?',
            options: [
              { id: 'a', text: 'True', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: 'TypeError', mono: true },
              { id: 'd', text: '1', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'bool is a subclass of int, so True behaves as 1: True + True is 2, and isinstance(True, int) is true.',
          },
        ],
      },
      {
        id: 'python3-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'python3-access-modifiers:1',
            type: 'assist',
            question: 'What does a single leading underscore (_name) mean?',
            options: [
              { id: 'a', text: 'The interpreter enforces it as private' },
              { id: 'b', text: 'A convention for internal use, not enforced' },
              { id: 'c', text: 'The name is read-only' },
              { id: 'd', text: 'Subclasses cannot see it' },
            ],
            correctOption: 'b',
            explanation:
              'Python signals non-public API with an underscore and relies on convention. Nothing stops outside code from reading _name.',
          },
          {
            id: 'python3-access-modifiers:2',
            type: 'select',
            question: 'What happens to self.__total inside class Account?',
            code: `class Account:
    def __init__(self):
        self.__total = 0`,
            options: [
              { id: 'a', text: 'It becomes truly private at runtime' },
              { id: 'b', text: 'It is renamed to _Account__total' },
              { id: 'c', text: 'It raises AttributeError on assignment' },
              { id: 'd', text: 'It becomes a class variable' },
            ],
            correctOption: 'b',
            explanation:
              'Double underscores trigger name mangling: the attribute is stored as _Account__total, still reachable if you know the name. It avoids accidental clashes in subclasses, it does not prevent access.',
          },
          {
            id: 'python3-access-modifiers:3',
            type: 'assist',
            question: 'Which mechanism is actually enforced at module level?',
            options: [
              { id: 'a', text: '__all__ limits what from module import * pulls in' },
              { id: 'b', text: 'A leading underscore blocks direct access' },
              { id: 'c', text: 'The private keyword seals the module' },
              { id: 'd', text: 'Nothing can be accessed from another module' },
            ],
            correctOption: 'a',
            explanation:
              '__all__ constrains star imports only; module attributes are always reachable directly. Underscores are conventions, and there is no private keyword.',
          },
          {
            id: 'python3-access-modifiers:4',
            type: 'select',
            question:
              'Which decorator gives a method getter/setter behavior while keeping storage private?',
            options: [
              { id: 'a', text: '@classmethod', mono: true },
              { id: 'b', text: '@staticmethod', mono: true },
              { id: 'c', text: '@property', mono: true },
              { id: 'd', text: '@dataclass', mono: true },
            ],
            correctOption: 'c',
            explanation:
              '@property turns a method into an attribute: the getter, plus a @name.setter, wrap the _name field so validation lives in one place.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-control',
    title: 'Python Control Flow',
    description: 'Branching, loops, functions and handling errors.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'python3-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'python3-control:1',
            type: 'assist',
            question: 'Which statement skips the rest of the current loop iteration?',
            options: [
              { id: 'a', text: 'break', mono: true },
              { id: 'b', text: 'continue', mono: true },
              { id: 'c', text: 'pass', mono: true },
              { id: 'd', text: 'return', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'continue jumps to the next iteration, while break leaves the loop entirely and pass does nothing.',
          },
          {
            id: 'python3-control:2',
            type: 'select',
            question: 'What does this print?',
            code: `def add(n, acc=[]):
    acc.append(n)
    return acc

print(add(1), add(2))`,
            options: [
              { id: 'a', text: '[1] [2]', mono: true },
              { id: 'b', text: '[1] [1, 2]', mono: true },
              { id: 'c', text: '[1, 2] [1, 2]', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Default arguments are evaluated once at definition time, so both calls share one list. By the time print formats the first result, the second call has already appended 2, so both show [1, 2].',
          },
          {
            id: 'python3-control:3',
            type: 'select',
            question: 'What is printed?',
            code: `try:
    int("nope")
except ValueError:
    print("bad")
finally:
    print("done")`,
            options: [
              { id: 'a', text: 'bad then done', mono: true },
              { id: 'b', text: 'bad', mono: true },
              { id: 'c', text: 'done', mono: true },
              { id: 'd', text: 'nothing', mono: true },
            ],
            correctOption: 'a',
            explanation:
              "int('nope') raises ValueError, which the except block handles; finally always runs, so 'done' follows.",
          },
          {
            id: 'python3-control:4',
            type: 'assist',
            question: 'What does `*args` collect in a function signature?',
            options: [
              { id: 'a', text: 'Extra keyword arguments into a dict' },
              { id: 'b', text: 'Extra positional arguments into a tuple' },
              { id: 'c', text: 'Only the first argument' },
              { id: 'd', text: "A pointer to the caller's list" },
            ],
            correctOption: 'b',
            explanation:
              '*args gathers surplus positional arguments as a tuple, while **kwargs gathers keyword arguments into a dict.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-collections',
    title: 'Python Collections',
    description: 'Lists, dicts, sets and the operations that make them useful.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'python3-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'python3-collections:1',
            type: 'select',
            question: 'What does this print?',
            code: `nums = [3, 1, 2]
print(sorted(nums), nums)`,
            options: [
              { id: 'a', text: '[1, 2, 3] [3, 1, 2]', mono: true },
              { id: 'b', text: '[1, 2, 3] [1, 2, 3]', mono: true },
              { id: 'c', text: '[3, 2, 1] [3, 1, 2]', mono: true },
              { id: 'd', text: '[1, 2, 3] [3, 2, 1]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'sorted() returns a new list and leaves the original alone; nums.sort() would have reordered it in place.',
          },
          {
            id: 'python3-collections:2',
            type: 'assist',
            question: 'Which built-in collection gives average O(1) membership tests on hashable values?',
            options: [
              { id: 'a', text: 'list', mono: true },
              { id: 'b', text: 'tuple', mono: true },
              { id: 'c', text: 'set', mono: true },
              { id: 'd', text: 'str', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'A set is hash-based, so `value in s` is average constant time, while list and tuple membership scan elements.',
          },
          {
            id: 'python3-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `from collections import Counter
c = Counter("abca")
print(c.most_common(1))`,
            options: [
              { id: 'a', text: "[('a', 2)]", mono: true },
              { id: 'b', text: "[('b', 1)]", mono: true },
              { id: 'c', text: "['a']", mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Counter tallies each item, and most_common(1) returns the highest pair as a list of (item, count) tuples.',
          },
          {
            id: 'python3-collections:4',
            type: 'assist',
            question: 'What does the comprehension `{k: v for k, v in pairs}` build?',
            options: [
              { id: 'a', text: 'A list of tuples' },
              { id: 'b', text: 'A set of keys' },
              { id: 'c', text: 'A generator' },
              { id: 'd', text: 'A dict from each pair' },
            ],
            correctOption: 'd',
            explanation:
              'The `k: v` element form produces dictionary entries; `[ ... ]` would build a list and `{k for ...}` a set.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-oop',
    title: 'Python OOP',
    description: 'Classes, inheritance, dunders and the object model.',
    color: '#ff9600',
    lessons: [
      {
        id: 'python3-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'python3-oop:1',
            type: 'assist',
            question: 'What is `self` in an instance method?',
            options: [
              { id: 'a', text: 'A copy of the object' },
              { id: 'b', text: 'The class itself' },
              { id: 'c', text: 'The instance the method was called on' },
              { id: 'd', text: 'A reserved keyword' },
            ],
            correctOption: 'c',
            explanation:
              'Python passes the instance as the first argument; `self` is only a naming convention, not a keyword.',
          },
          {
            id: 'python3-oop:2',
            type: 'select',
            question: 'What does this print?',
            code: `class Animal:
    def speak(self): return "..."

class Dog(Animal):
    def speak(self): return "woof"

print(Dog().speak())`,
            options: [
              { id: 'a', text: '...', mono: true },
              { id: 'b', text: 'woof', mono: true },
              { id: 'c', text: 'Dog', mono: true },
              { id: 'd', text: 'AttributeError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              "Dog overrides speak, and attribute lookup starts at the instance's class, so the child method wins.",
          },
          {
            id: 'python3-oop:3',
            type: 'select',
            question: 'What does this print?',
            code: `class Temp:
    def __init__(self, c):
        self.c = c

    def __str__(self):
        return f"{self.c}C"

print(Temp(20))`,
            options: [
              { id: 'a', text: '<Temp object at ...>', mono: true },
              { id: 'b', text: 'Temp(20)', mono: true },
              { id: 'c', text: '20', mono: true },
              { id: 'd', text: '20C', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '__str__ supplies the readable form print uses; without it you would see the default object representation.',
          },
          {
            id: 'python3-oop:4',
            type: 'assist',
            question: 'Which dunder pair makes an object usable in a `with` block?',
            options: [
              { id: 'a', text: '__enter__ and __exit__', mono: true },
              { id: 'b', text: '__call__ and __repr__', mono: true },
              { id: 'c', text: '__init__ and __del__', mono: true },
              { id: 'd', text: '__iter__ and __next__', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The with statement calls __enter__ on entry and __exit__ on exit, even when the block raises.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-functional',
    title: 'Python Functional Programming',
    description: 'Closures, comprehensions, higher-order functions and lazy generators.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'python3-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'python3-functional:1',
            type: 'assist',
            question: 'Which built-in lazily applies a function to every item?',
            options: [
              { id: 'a', text: 'map', mono: true },
              { id: 'b', text: 'filter', mono: true },
              { id: 'c', text: 'reduce', mono: true },
              { id: 'd', text: 'zip', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'map(f, xs) yields f(x) for each item on demand; filter keeps items and reduce folds to one value.',
          },
          {
            id: 'python3-functional:2',
            type: 'select',
            question: 'What does this print?',
            code: `from functools import reduce
print(reduce(lambda acc, x: acc + x, [1, 2, 3], 0))`,
            options: [
              { id: 'a', text: '123', mono: true },
              { id: 'b', text: '6', mono: true },
              { id: 'c', text: '[1, 2, 3]', mono: true },
              { id: 'd', text: '0', mono: true },
            ],
            correctOption: 'b',
            explanation: 'reduce folds left starting from 0: ((0 + 1) + 2) + 3 equals 6.',
          },
          {
            id: 'python3-functional:3',
            type: 'select',
            question: 'What does this print?',
            code: `def multiplier(factor):
    return lambda x: x * factor

double = multiplier(2)
triple = multiplier(3)
print(double(4), triple(4))`,
            options: [
              { id: 'a', text: '8 8', mono: true },
              { id: 'b', text: '8 12', mono: true },
              { id: 'c', text: '12 8', mono: true },
              { id: 'd', text: 'TypeError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Each call to multiplier creates a new closure over its own factor, so double(4) is 8 and triple(4) is 12.',
          },
          {
            id: 'python3-functional:4',
            type: 'assist',
            question: 'What does a generator function use to produce values lazily?',
            options: [
              { id: 'a', text: 'return', mono: true },
              { id: 'b', text: 'await', mono: true },
              { id: 'c', text: 'yield', mono: true },
              { id: 'd', text: 'raise', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'Each yield suspends the function and resumes right after it on the next request, so values are produced on demand.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-concurrency',
    title: 'Python Concurrency',
    description: 'The GIL, threads, asyncio and queues.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'python3-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'python3-concurrency:1',
            type: 'assist',
            question: 'What does the GIL mean for CPython threads running pure Python code?',
            options: [
              { id: 'a', text: 'Threads execute bytecode in parallel on many cores' },
              { id: 'b', text: 'Only one thread executes Python bytecode at a time' },
              { id: 'c', text: 'Threads cannot share memory' },
              { id: 'd', text: 'Every thread gets its own interpreter' },
            ],
            correctOption: 'b',
            explanation:
              'The global interpreter lock serializes bytecode execution, so threads help with I/O but not CPU-bound parallelism.',
          },
          {
            id: 'python3-concurrency:2',
            type: 'select',
            question: 'What does `await asyncio.sleep(1)` do?',
            code: `import asyncio

async def main():
    await asyncio.sleep(1)
    print("done")

asyncio.run(main())`,
            options: [
              { id: 'a', text: 'Blocks the OS thread for a second' },
              { id: 'b', text: 'Spawns a new process' },
              { id: 'c', text: 'Raises TimeoutError after a second' },
              { id: 'd', text: 'Pauses this coroutine and lets the event loop run others' },
            ],
            correctOption: 'd',
            explanation:
              'Awaiting yields control to the event loop while the timer runs, so the thread stays free for other coroutines.',
          },
          {
            id: 'python3-concurrency:3',
            type: 'assist',
            question: 'Which approach lets CPU-bound Python use several cores?',
            options: [
              { id: 'a', text: 'More threads' },
              { id: 'b', text: 'asyncio', mono: true },
              { id: 'c', text: 'multiprocessing', mono: true },
              { id: 'd', text: 'A larger recursion limit' },
            ],
            correctOption: 'c',
            explanation:
              'Separate processes have separate interpreters and GILs, so they can execute in parallel.',
          },
          {
            id: 'python3-concurrency:4',
            type: 'select',
            question: 'What does this print?',
            code: `from queue import Queue

q = Queue()
q.put(1)
q.put(2)
print(q.get(), q.get())`,
            options: [
              { id: 'a', text: '1 2', mono: true },
              { id: 'b', text: '2 1', mono: true },
              { id: 'c', text: '1 1', mono: true },
              { id: 'd', text: 'queue.Empty', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Queue is first-in, first-out, so gets return the items in the order they were put.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-machine-coding',
    title: 'Python Machine Coding',
    description: 'Design choices for caches, retries, rate limits and log parsing.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'python3-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'python3-machine-coding:1',
            type: 'assist',
            question: 'Which structure gives an O(1) LRU cache in Python?',
            options: [
              { id: 'a', text: 'A list searched linearly' },
              { id: 'b', text: 'A sorted list of keys' },
              { id: 'c', text: 'An OrderedDict (or dict plus doubly linked list)', mono: true },
              { id: 'd', text: 'A heap of timestamps' },
            ],
            correctOption: 'c',
            explanation:
              'OrderedDict combines hash lookup with O(1) move_to_end and popitem, which track recency.',
          },
          {
            id: 'python3-machine-coding:2',
            type: 'select',
            question: 'How long are the waits after the first two failures?',
            code: `import time
def retry(fn, attempts=3):
    for i in range(attempts):
        try:
            return fn()
        except Exception:
            time.sleep(2 ** i)
    raise RuntimeError("gave up")`,
            options: [
              { id: 'a', text: '1s then 2s', mono: true },
              { id: 'b', text: '2s then 2s', mono: true },
              { id: 'c', text: '0s then 1s', mono: true },
              { id: 'd', text: '2s then 4s', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '2 ** i is 1 when i is 0 and 2 when i is 1, so each wait doubles; a cap and jitter are the usual refinements.',
          },
          {
            id: 'python3-machine-coding:3',
            type: 'assist',
            question: 'In a token-bucket rate limiter, what does the bucket hold?',
            options: [
              { id: 'a', text: 'Every request timestamp forever' },
              { id: 'b', text: 'A sorted list of users' },
              { id: 'c', text: 'One lock per request' },
              { id: 'd', text: 'Tokens that refill over time; each request spends one' },
            ],
            correctOption: 'd',
            explanation:
              'Capacity bounds bursts, the refill rate sets the sustained rate, and a request proceeds only if a token is available.',
          },
          {
            id: 'python3-machine-coding:4',
            type: 'select',
            question: 'What does this print?',
            code: `import re
line = "GET /api 200"
m = re.search(r"(\\w+) (\\S+) (\\d+)", line)
print(m.group(2))`,
            options: [
              { id: 'a', text: 'GET', mono: true },
              { id: 'b', text: '200', mono: true },
              { id: 'c', text: '/api', mono: true },
              { id: 'd', text: 'GET /api 200', mono: true },
            ],
            correctOption: 'c',
            explanation: 'group(2) is the second capture, the non-space path /api.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-strings',
    title: 'Python Strings & text',
    description: 'Python str is an immutable sequence of Unicode code points, formatted with f-strings and measured by len.',
    color: '#ffc800',
    lessons: [
      {
        id: 'python3-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'python3-strings:1',
            type: 'select',
            question: 'What does this print?',
            code: `s = "😀"
print(len(s), len(s.encode("utf-8")))`,
            options: [
              { id: 'a', text: '1 4', mono: true },
              { id: 'b', text: '2 4', mono: true },
              { id: 'c', text: '1 2', mono: true },
              { id: 'd', text: '4 1', mono: true },
            ],
            correctOption: 'a',
            explanation: 'len counts Unicode code points, so the emoji is 1, while its UTF-8 encoding is 4 bytes; a grapheme cluster can still be several code points.',
          },
          {
            id: 'python3-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `csv = " ada, linus , grace "
print(",".join(p.strip().upper() for p in csv.split(",")))`,
            options: [
              { id: 'a', text: 'ADA,LINUS,GRACE', mono: true },
              { id: 'b', text: 'ada,linus,grace', mono: true },
              { id: 'c', text: 'ADA, LINUS, GRACE', mono: true },
              { id: 'd', text: "['ada', 'linus', 'grace']", mono: true },
            ],
            correctOption: 'a',
            explanation: 'split(",") keeps the spaces around each field, strip removes them, upper normalizes case, and join recombines the pieces with commas.',
          },
          {
            id: 'python3-strings:3',
            type: 'assist',
            question: 'Which f-string shows x = 3.14159 with exactly two decimal places?',
            options: [
              { id: 'a', text: 'f"{x:.2f}"', mono: true },
              { id: 'b', text: 'f"{x:2}"', mono: true },
              { id: 'c', text: 'f"{x:.2}"', mono: true },
              { id: 'd', text: 'f"{x:2f}"', mono: true },
            ],
            correctOption: 'a',
            explanation: '.2f is fixed-point with two digits after the point, giving 3.14; .2 keeps two significant digits (3.1) and 2f only sets a minimum width.',
          },
          {
            id: 'python3-strings:4',
            type: 'assist',
            question: 'What is the difference between s.split() and s.split(" ")?',
            options: [
              { id: 'a', text: 'There is no difference' },
              { id: 'b', text: 'split() treats runs of whitespace as one separator and drops empty strings; split(" ") splits on every space and keeps empties' },
              { id: 'c', text: 'split() only splits on newlines' },
              { id: 'd', text: 'split(" ") returns a string' },
            ],
            correctOption: 'b',
            explanation: 'The no-argument form collapses runs of whitespace, so " a  b " becomes ["a", "b"], while passing a single space keeps the empty fields between consecutive spaces.',
          },
        ],
      },
    ],
  },
  {
    id: 'python3-stdlib',
    title: 'Python Standard library',
    description: 'The collections module, complexity guarantees and the math, file, JSON and regex modules that ship with Python.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'python3-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'python3-collections-framework:1',
            type: 'assist',
            question: 'You need O(1) appends and pops from both ends of a sequence. Which standard collection fits?',
            options: [
              { id: 'a', text: 'list', mono: true },
              { id: 'b', text: 'tuple', mono: true },
              { id: 'c', text: 'collections.deque', mono: true },
              { id: 'd', text: 'set', mono: true },
            ],
            correctOption: 'c',
            explanation: 'A deque is built for O(1) append/pop at both ends; a list is fast only at the end (pop(0) shifts everything), a tuple is immutable, and a set is unordered unique values.',
          },
          {
            id: 'python3-collections-framework:2',
            type: 'assist',
            question: 'Which operation is O(1) amortized on a Python list?',
            options: [
              { id: 'a', text: 'lst.append(x)', mono: true },
              { id: 'b', text: 'lst.insert(0, x)', mono: true },
              { id: 'c', text: 'x in lst', mono: true },
              { id: 'd', text: 'lst[1:-1]', mono: true },
            ],
            correctOption: 'a',
            explanation: 'append uses spare capacity; inserting at the front shifts every element O(n), membership scans O(n), and a slice copies O(k) elements.',
          },
          {
            id: 'python3-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `import heapq
heap = []
for n in [5, 1, 3]:
    heapq.heappush(heap, n)
print(heapq.heappop(heap), heap[0])`,
            options: [
              { id: 'a', text: '1 3', mono: true },
              { id: 'b', text: '5 1', mono: true },
              { id: 'c', text: '1 5', mono: true },
              { id: 'd', text: '3 5', mono: true },
            ],
            correctOption: 'a',
            explanation: 'heappush maintains a min-heap: after 5, 1 and 3 it pops the smallest (1), leaving 3 at the root.',
          },
          {
            id: 'python3-collections-framework:4',
            type: 'select',
            question: 'What does this print?',
            code: `d = {1: "a", True: "b"}
print(d)`,
            options: [
              { id: 'a', text: "{1: 'b'}", mono: true },
              { id: 'b', text: "{1: 'a', True: 'b'}", mono: true },
              { id: 'c', text: 'TypeError', mono: true },
              { id: 'd', text: "{True: 'b'}", mono: true },
            ],
            correctOption: 'a',
            explanation: 'True == 1 and hash(True) == hash(1), so the second entry updates the existing key value; the key object remains the original 1.',
          },
        ],
      },
      {
        id: 'python3-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'python3-stdlib-tour:1',
            type: 'select',
            question: 'What does this print?',
            code: `import math
print(math.floor(-2.5), math.trunc(-2.5), round(2.5), round(3.5))`,
            options: [
              { id: 'a', text: '-3 -2 2 4', mono: true },
              { id: 'b', text: '-2 -2 2 4', mono: true },
              { id: 'c', text: '-3 -2 3 4', mono: true },
              { id: 'd', text: '-3 -2 2 3', mono: true },
            ],
            correctOption: 'a',
            explanation: 'floor rounds toward negative infinity, trunc toward zero, and round uses banker rounding to the nearest even integer, so 2.5 becomes 2 and 3.5 becomes 4.',
          },
          {
            id: 'python3-stdlib-tour:2',
            type: 'assist',
            question: 'Which reads an entire text file into a string?',
            options: [
              { id: 'a', text: 'open("data.txt")', mono: true },
              { id: 'b', text: 'pathlib.Path("data.txt").read_text()', mono: true },
              { id: 'c', text: 'json.load(open("data.txt"))', mono: true },
              { id: 'd', text: 'input()', mono: true },
            ],
            correctOption: 'b',
            explanation: 'read_text opens, reads and closes the file in one call; open returns a file object you must read yourself, json.load parses JSON, and input reads stdin.',
          },
          {
            id: 'python3-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `import json
data = json.loads('{"a": 1, "b": [2, 3]}')
print(data["b"][-1] + data["a"])`,
            options: [
              { id: 'a', text: '4', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: '23', mono: true },
            ],
            correctOption: 'a',
            explanation: 'json.loads returns a dict with a list under "b": the last element is 3, adding data["a"] = 1 gives 4.',
          },
          {
            id: 'python3-stdlib-tour:4',
            type: 'assist',
            question: 'Which re function returns the first match anywhere in the string?',
            options: [
              { id: 'a', text: 're.match', mono: true },
              { id: 'b', text: 're.search', mono: true },
              { id: 'c', text: 're.findall', mono: true },
              { id: 'd', text: 're.fullmatch', mono: true },
            ],
            correctOption: 'b',
            explanation: 're.search scans for the first occurrence, re.match only checks the start, re.findall returns every match as a list, and re.fullmatch requires the entire string to match.',
          },
        ],
      },
    ],
  },
];
