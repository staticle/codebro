/**
 * Curated lesson guides for the Python 3 CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const PYTHON3_GUIDES: Record<string, CodeLingoGuide> = {
  'python3-overview': [
    {
      title: 'In this lesson',
      body: `This is the map of the track: where Python runs, how it treats names and types, and the runtime ideas - bytecode, the GIL and garbage collection - that later lessons keep building on.`,
    },
    {
      title: 'Runs almost anywhere',
      body: `CPython, the reference interpreter, runs on every major operating system: as a script, in the interactive REPL, in a notebook, or embedded inside another application. The same language serves scripting, automation, data analysis and web servers, and its large standard library covers much of that without extra packages.`,
      code: `# a file hello.py, or the same line in the REPL
print("hello")`,
    },
    {
      title: 'Names point at typed objects',
      body: `Python is dynamically typed: a variable is a name bound to an object, and the object carries the type, so rebinding a name to another type is legal. It is still strongly typed - operations do not silently coerce, so \`"1" + 1\` raises TypeError instead of producing \`"11"\`.`,
      code: `x = 1       # x names an int
x = "one"   # now the same name names a str
# "1" + 1   # TypeError: no implicit coercion`,
    },
    {
      title: 'Source becomes bytecode',
      body: `CPython compiles your source to bytecode once, then an interpreter - a virtual machine - executes those instructions. This is why syntax errors appear before any line runs, while runtime errors appear only when execution reaches them.`,
      code: `import dis
dis.dis(lambda: 1 + 2)   # the bytecode instructions`,
    },
    {
      title: 'The GIL allows one thread at a time',
      body: `In CPython the global interpreter lock (GIL) lets only one thread execute Python bytecode at any moment. Threads still help with I/O because waiting releases the lock, but CPU-bound work needs separate processes.`,
      code: `from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor() as pool:
    pool.map(fetch, urls)   # overlap network waits`,
    },
    {
      title: 'Garbage collection frees unreachable objects',
      body: `Memory is managed for you: reference counting frees an object as soon as nothing points to it, and a cycle collector cleans up groups that only reference each other. You rarely need to call the collector yourself.`,
      code: `a = []
a.append(a)   # a cycle: the list contains itself
del a         # reference counting alone cannot free it`,
    },
  ],
  'python3-basics': [
    {
      title: 'In this lesson',
      body: `Most beginner bugs come from one confusion: a variable is a name, not a box that holds a copy. These cards separate names, objects and the values they point at.`,
    },
    {
      title: 'Assignment binds a name, it does not copy',
      body: `\`b = a\` makes a second name for the same object, so a change through \`b\` is visible through \`a\`. This matters for mutable objects such as lists. Slice with \`a[:]\` (or call \`a.copy()\`) when you want an independent shallow copy.`,
      code: `a = [1, 2]
b = a          # same list, two names
b.append(3)    # a sees it too
c = a[:]       # a shallow copy`,
    },
    {
      title: 'Some types are immutable',
      body: `A \`tuple\` cannot change after creation, while \`list\`, \`dict\` and \`set\` support in-place mutation. Immutability is a property of the type, not of the variable: a name bound to a tuple can still be rebound to something else.`,
      code: `t = (1, 2)      # tuple: immutable
xs = [1, 2]     # list: mutable
xs.append(3)
# t[0] = 9      # TypeError`,
    },
    {
      title: '// floors, % keeps the remainder',
      body: `\`//\` is floor division - it rounds down, toward negative infinity - and \`%\` is what is left over. For positives they are the quotient and remainder you know, but negatives surprise: \`-7 // 2\` is \`-4\`, not \`-3\`.`,
      code: `print(7 // 2, 7 % 2)     # 3 1
print(-7 // 2, -7 % 2)   # -4 1`,
    },
    {
      title: 'None means no value',
      body: `\`None\` is the one instance of \`NoneType\`, used as a sentinel for "nothing here". Test it with \`is None\`, not \`==\`, because equality can be customized. It is also falsy, so \`if x:\` skips it.`,
      code: `missing = None
print(missing is None)   # True
if not missing:
    print("falsy too")`,
    },
  ],
  'python3-fundamentals-values': [
    {
      title: 'In this lesson',
      body: `Equality is not identity: \`==\` asks whether two values are the same, \`is\` asks whether they are the same object. Keeping them apart prevents bugs with None, numbers and mutable data.`,
    },
    {
      title: '== compares values, is compares identity',
      body: `\`==\` calls \`__eq__\` and compares contents; \`is\` compares object identity, meaning whether both names point to the same memory. Two equal lists can still be different objects.`,
      code: `a = [1, 2]
b = [1, 2]
print(a == b)   # True: same contents
print(a is b)   # False: different objects`,
    },
    {
      title: 'Never use is for numbers or strings',
      body: `CPython caches small integers and interns some strings, so \`is\` may happen to be True for them - an implementation detail, not a guarantee. Compare values with \`==\` and keep \`is\` for singletons like None.`,
      code: `a = 1000
b = int("1000")
print(a == b)   # True
print(a is b)   # False - and may differ elsewhere`,
    },
    {
      title: 'bool is an int, so True == 1',
      body: `\`True\` equals \`1\` and \`False\` equals \`0\` because \`bool\` subclasses \`int\`. Equality crosses types; identity never does, since \`True\` is a distinct bool object.`,
      code: `print(1 == True)   # True: same value
print(1 is True)   # False: different objects`,
    },
    {
      title: 'Test None with is None',
      body: `There is exactly one \`None\` object, so identity is the precise check. \`==\` calls \`__eq__\`, which a class can customize to lie, and it may coerce types.`,
      code: `x = None
print(x is None)   # the idiomatic test
print(x == None)   # works, but is not preferred`,
    },
  ],
  'python3-fundamentals-truthiness': [
    {
      title: 'In this lesson',
      body: `Conditions do not require a bool: Python converts any value to true or false. Knowing the falsy set - and what \`and\`/\`or\` actually return - makes short-circuit logic predictable.`,
    },
    {
      title: 'Empty and zero are falsy',
      body: `\`bool(value)\` is False for zero numbers, empty containers and strings, \`None\` and \`False\`. Everything else is truthy - including \`"0"\` and \`[0]\`, which are non-empty.`,
      code: `print(bool(0), bool(""), bool([]))   # False False False
print(bool("0"), bool([0]))         # True True`,
    },
    {
      title: 'and and or return operands',
      body: `\`or\` returns the first truthy operand (or the last one), and \`and\` returns the first falsy operand (or the last one). Neither is guaranteed to return a bool.`,
      code: `print(0 or "fallback")   # fallback
print("a" and "b")       # b
print([] or {})          # {} - both falsy, last wins`,
    },
    {
      title: 'and and or short-circuit',
      body: `The right side is evaluated only when the left side does not already decide the result. That lets a guard such as \`items and items[0]\` avoid an index error on an empty list.`,
      code: `items = []
print(items and items[0])   # [] - no IndexError
items = [7]
print(items and items[0])   # 7`,
    },
    {
      title: 'or is a bad default for zero',
      body: `\`count or 5\` yields 5 when count is a valid \`0\`, because 0 is falsy. Test for the actual missing value, \`None\`, so zero survives.`,
      code: `count = 0
print(count or 5)               # 5 - wrong if 0 is valid
print(5 if count is None else count)  # 0 - correct`,
    },
  ],
  'python3-primitive-types': [
    {
      title: 'In this lesson',
      body: `Everything in Python is an object, yet the built-ins still split into scalars and containers. Knowing which is which explains copying, hashing and identity.`,
    },
    {
      title: 'Every value is an object',
      body: `Nothing in Python is a raw primitive: \`1\`, \`True\` and \`"x"\` are all objects with methods and identity. The built-ins split into scalars (\`int\`, \`float\`, \`bool\`, \`str\`, ...) and containers (\`list\`, \`tuple\`, \`dict\`, \`set\`).`,
      code: `type(1)        # <class 'int'>
scalars = [1, 1.5, True, "x"]
containers = [[1], (1,), {"a": 1}, {1}]`,
    },
    {
      title: 'int grows without limit',
      body: `Python integers are arbitrary precision: they grow as needed, limited only by memory, so arithmetic never overflows or wraps. Converting a huge int to text is the one operation with a configurable cap.`,
      code: `print(2 ** 100)   # exact, no overflow`,
    },
    {
      title: 'float is an IEEE double',
      body: `\`float\` wraps a C double, so most decimals are not exact: \`0.1 + 0.2\` is not \`0.3\`. Use \`decimal.Decimal\` for money and \`math.isclose\` to compare.`,
      code: `print(0.1 + 0.2)          # 0.30000000000000004
print(0.1 + 0.2 == 0.3)   # False`,
    },
    {
      title: 'bool is an int',
      body: `\`bool\` is a subclass of \`int\`, so \`True\` behaves as \`1\` and \`False\` as \`0\` - which is why \`True + True\` is \`2\`.`,
      code: `print(True + True)           # 2
print(isinstance(True, int))  # True`,
    },
  ],
  'python3-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Python has no private keyword: privacy comes from conventions, name mangling and module boundaries. These cards show which mechanism is actually enforced.`,
    },
    {
      title: 'One underscore is a convention',
      body: `\`_name\` tells other developers "internal, please". Nothing enforces it - outside code can still read and write it - but star imports skip it, and tools treat it as non-public API.`,
      code: `class Account:
    def __init__(self):
        self._balance = 0   # internal by convention`,
    },
    {
      title: 'Two underscores get name-mangled',
      body: `\`self.__total\` inside \`class Account\` is stored as \`_Account__total\`. That avoids accidental clashes in subclasses, but it is reachable if you know the name - it is not real privacy.`,
      code: `class Account:
    def __init__(self):
        self.__total = 0   # stored as _Account__total`,
    },
    {
      title: '__all__ limits star imports',
      body: `\`from module import *\` pulls only the names listed in \`__all__\`. Direct access like \`module.thing\` is always possible, so this is the only module-level rule that is actually enforced.`,
      code: `__all__ = ["helper"]   # star imports get helper only`,
    },
    {
      title: '@property wraps a field',
      body: `\`@property\` makes a method read like an attribute; a matching \`@name.setter\` allows assignment. Validation then lives in one place around the private field.`,
      code: `class Account:
    @property
    def balance(self):
        return self._balance`,
    },
  ],
  'python3-control': [
    {
      title: 'In this lesson',
      body: `Control flow is where loops, functions and errors meet. Each card takes one construct and shows the exact behavior that bites when you guess.`,
    },
    {
      title: 'continue skips to the next iteration',
      body: `\`continue\` abandons the rest of the current loop round; \`break\` leaves the loop entirely and \`pass\` does nothing. Use \`pass\` when syntax needs a block but you have no action yet.`,
      code: `for n in [1, 2, 3]:
    if n == 2:
        continue   # skip the rest of this round
    print(n)       # 1 3`,
    },
    {
      title: 'Defaults are evaluated once',
      body: `A default argument is built when the function is defined, not on each call, so a mutable default is shared by every caller. Use \`None\` as a sentinel and create the value inside.`,
      code: `def add(n, acc=[]):   # one list, created at def time
    acc.append(n); return acc
print(add(1), add(2))   # [1, 2] [1, 2]`,
    },
    {
      title: 'finally always runs',
      body: `\`except\` handles a matching exception; \`finally\` runs no matter what - normal exit, \`return\`, or a raised error - which makes it the place for cleanup.`,
      code: `try: int("nope")
except ValueError: print("bad")
finally: print("done")   # both print`,
    },
    {
      title: '*args gathers positionals',
      body: `\`*args\` collects surplus positional arguments into a tuple; \`**kwargs\` collects keyword arguments into a dict. The same stars unpack a sequence or dict at the call site.`,
      code: `def f(*args, **kwargs):
    print(args, kwargs)
f(1, 2, x=3)   # (1, 2) {'x': 3}`,
    },
  ],
  'python3-collections': [
    {
      title: 'In this lesson',
      body: `Lists, dicts and sets answer different questions: does order matter, can values repeat, and how fast is a lookup? These cards compare them so you choose deliberately.`,
    },
    {
      title: 'sorted returns new, sort mutates',
      body: `\`sorted(xs)\` builds a new list from any iterable and leaves \`xs\` alone. \`xs.sort()\` reorders in place and returns \`None\`, so never write \`xs = xs.sort()\`.`,
      code: `nums = [3, 1, 2]
print(sorted(nums), nums)   # [1, 2, 3] [3, 1, 2]
nums.sort()                 # in place, returns None`,
    },
    {
      title: 'Hashing gives O(1) membership',
      body: `\`set\` and \`dict\` look members up by hash, average O(1). A \`list\` or \`tuple\` scans from the start, O(n). Hashing needs hashable, effectively immutable values, which is why a list cannot be a dict key.`,
      code: `s = {1, 2, 3}
print(2 in s)      # average O(1)
print(2 in [1, 2])  # list: scans O(n)`,
    },
    {
      title: 'Counter tallies items',
      body: `\`Counter\` is a dict subclass that counts occurrences; \`most_common(k)\` returns the top \`k\` as \`(item, count)\` tuples. A missing key counts as zero instead of raising.`,
      code: `from collections import Counter
c = Counter("abca")
print(c.most_common(1))   # [('a', 2)]
print(c["z"])            # 0, no KeyError`,
    },
    {
      title: 'The comprehension picks the result type',
      body: `The element form decides what you build. \`{k: v for ...}\` makes a dict, \`[x for ...]\` a list, \`{x for ...}\` a set, and \`(x for ...)\` a lazy generator.`,
      code: `pairs = [("a", 1), ("b", 2)]
d = {k: v for k, v in pairs}   # {'a': 1, 'b': 2}`,
    },
  ],
  'python3-oop': [
    {
      title: 'In this lesson',
      body: `Classes tie data to behavior, and dunder methods plug objects into Python's syntax. Once \`self\` and attribute lookup are clear, most of the object model is ordinary rules.`,
    },
    {
      title: 'self is the instance',
      body: `An instance method receives the object as its first argument, conventionally called \`self\`. It is a convention, not a keyword - any name works - and it is passed automatically on \`dog.speak()\`.`,
      code: `class Dog:
    def speak(self):   # self is the instance
        return "woof"
Dog().speak()`,
    },
    {
      title: 'Attribute lookup starts at the instance',
      body: `Reading \`obj.name\` checks the instance first, then its class and parent classes along the method resolution order (MRO). That is why a subclass override wins over the parent method.`,
      code: `class Animal:
    def speak(self): return "..."
class Dog(Animal):
    def speak(self): return "woof"
Dog().speak()   # woof`,
    },
    {
      title: 'super() continues along the MRO',
      body: `\`super().method()\` calls the next implementation in the MRO, not necessarily the direct parent. It lets an override extend behavior instead of replacing it.`,
      code: `class Dog(Animal):
    def speak(self):
        return super().speak() + "woof"
Dog().speak()   # ...woof`,
    },
    {
      title: '__str__ is the printable form',
      body: `\`print\` calls \`__str__\`; without it you see the default \`<Temp object at ...>\`. \`__repr__\` is the developer-facing fallback, used inside containers.`,
      code: `class Temp:
    def __str__(self):
        return "20C"
print(Temp())   # 20C`,
    },
    {
      title: '__enter__ and __exit__ make a with block',
      body: `The \`with\` statement calls \`__enter__\` on entry and \`__exit__\` on exit - even when the block raises - which is how resources get closed reliably. Files, locks and database connections all implement this pair.`,
      code: `class Db:
    def __enter__(self): return self
    def __exit__(self, *exc): self.close()
with Db() as db: ...`,
    },
  ],
  'python3-functional': [
    {
      title: 'In this lesson',
      body: `Functional style treats functions as values: closing over state, mapping lazily, and folding data into one result. Generators extend the same idea to sequences produced on demand.`,
    },
    {
      title: 'map applies lazily',
      body: `\`map(f, xs)\` yields \`f(x)\` for each item only as you consume it; \`filter\` keeps items instead of transforming them. Wrap in \`list\` to see them all.`,
      code: `xs = [1, 2, 3]
ys = map(lambda x: x * 2, xs)   # lazy
print(list(ys))                # [2, 4, 6]`,
    },
    {
      title: 'reduce folds to one value',
      body: `\`reduce\` threads an accumulator through the sequence, starting from the initial value, and returns the final one. It is the general fold behind sums, maxima and any custom aggregation.`,
      code: `from functools import reduce
print(reduce(lambda acc, x: acc + x, [1, 2, 3], 0))   # 6`,
    },
    {
      title: 'A closure remembers its enclosing call',
      body: `The inner lambda keeps the variables of the call that created it, so each call to \`multiplier\` yields a function with its own \`factor\`.`,
      code: `def multiplier(factor):
    return lambda x: x * factor
double = multiplier(2)   # keeps factor=2
print(double(4))         # 8`,
    },
    {
      title: 'yield makes a generator',
      body: `A function containing \`yield\` returns a generator: each \`yield\` suspends it and the next request resumes right after it, so values are produced on demand.`,
      code: `def countdown(n):
    while n:
        yield n; n -= 1
print(list(countdown(3)))   # [3, 2, 1]`,
    },
  ],
  'python3-concurrency': [
    {
      title: 'In this lesson',
      body: `Concurrency is about overlapping waits. The GIL, the event loop and processes solve different parts of that, and picking the wrong one makes code slower instead of faster.`,
    },
    {
      title: 'The GIL serializes bytecode',
      body: `CPython allows only one thread to execute Python bytecode at a time. Threads still help with I/O, which releases the lock while waiting, but not with CPU-bound work.`,
      code: `with ThreadPoolExecutor() as pool:
    pool.map(fetch, urls)   # faster: each wait releases the GIL`,
    },
    {
      title: 'await yields to the event loop',
      body: `\`await\` pauses the current coroutine and hands control back to the event loop, which runs other tasks meanwhile. The OS thread is not blocked.`,
      code: `async def main():
    await asyncio.sleep(1)   # other tasks run meanwhile
    print("done")`,
    },
    {
      title: 'multiprocessing gets real parallelism',
      body: `Each process has its own interpreter and its own GIL, so separate processes run CPU-bound code in parallel on several cores. Data crosses between them by pickling, which has a cost.`,
      code: `from multiprocessing import Pool
with Pool() as pool:
    pool.map(heavy, jobs)   # one GIL per process`,
    },
    {
      title: 'Queue is a thread-safe FIFO',
      body: `\`queue.Queue\` lets producer and consumer threads hand off items safely, first in first out: \`put\` appends, \`get\` takes the oldest and blocks when empty.`,
      code: `from queue import Queue
q = Queue()
q.put(1); q.put(2)
print(q.get(), q.get())   # 1 2`,
    },
  ],
  'python3-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: an OrderedDict, a timer, a counter. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'LRU: OrderedDict plus recency',
      body: `An \`OrderedDict\` combines hash lookup with O(1) reordering: move a key to the end on access and evict from the front when full. Both operations are constant time, so the cache stays fast.`,
      code: `from collections import OrderedDict
lru = OrderedDict()
lru.move_to_end(key)       # touch: newest
lru.popitem(last=False)    # evict oldest`,
    },
    {
      title: 'Exponential backoff doubles waits',
      body: `\`2 ** i\` gives 1, 2, 4, ... seconds as attempts fail. A cap bounds the wait, and jitter keeps clients from retrying in lockstep.`,
      code: `for i in range(3):
    wait = 2 ** i   # 1, 2, 4
    # cap it and add jitter`,
    },
    {
      title: 'A token bucket limits bursts',
      body: `The bucket holds tokens that refill over time; each request spends one. Capacity bounds a burst and the refill rate sets the sustained rate.`,
      code: `tokens = min(capacity, tokens + refill)
if tokens >= 1:
    tokens -= 1   # request allowed`,
    },
    {
      title: 'Regex groups pull fields out',
      body: `Each parenthesized group becomes \`group(n)\` - here \`\\w+\` the word, \`\\S+\` the non-space path and \`\\d+\` the number. Raw strings keep backslashes literal.`,
      code: `m = re.search(r"(\\w+) (\\S+) (\\d+)", "GET /api 200")
m.group(2)   # '/api'`,
    },
  ],
  'python3-strings': [
    {
      title: 'In this lesson',
      body: `Strings look like sequences of characters, but Python counts Unicode code points and keeps text separate from bytes. These cards cover what that means when you edit, clean, format and measure text.`,
    },
    {
      title: 'Strings never change',
      body: `A \`str\` is immutable: you cannot edit it in place, and every method returns a new string instead of modifying the old one. That is why chaining works so naturally.`,
      code: `s = "abc"
s.upper()      # 'ABC', a new string
print(s)       # 'abc', unchanged`,
    },
    {
      title: 'str indexes code points',
      body: `A Python \`str\` is a sequence of Unicode code points, so \`len\` counts characters as Python sees them. Encoding to UTF-8 gives bytes, which can be far more; a visible character (grapheme) can also be several code points.`,
      code: `s = "😀"
print(len(s))                 # 1 code point
print(len(s.encode("utf-8")))  # 4 bytes`,
    },
    {
      title: 'split, strip, upper, join',
      body: `These compose into a cleaning pipeline: split into pieces, strip and normalize each one, then join them back. Each step returns a new string, so nothing is edited in place.`,
      code: `csv = " ada, linus , grace "
print(",".join(p.strip().upper() for p in csv.split(",")))
# ADA,LINUS,GRACE`,
    },
    {
      title: 'f-strings format inline',
      body: `Inside the braces a format spec follows the colon: \`.2f\` is fixed-point with two decimals, \`.2\` keeps two significant digits, and a plain number sets a minimum width. The spec is the same mini-language used by \`format\` and \`str.format\`.`,
      code: `x = 3.14159
print(f"{x:.2f}")   # 3.14: two decimals
print(f"{x:.2}")    # 3.1: two significant digits`,
    },
    {
      title: 'split() versus split(" ")',
      body: `With no argument, \`split\` collapses runs of whitespace and drops empty pieces. With an explicit separator it splits on every occurrence and keeps the empties between them.`,
      code: `print(" a  b ".split())     # ['a', 'b']
print(" a  b ".split(" "))  # ['', 'a', '', 'b', '']`,
    },
  ],
  'python3-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards cover the real complexity of the built-ins and the equality rules that decide whether a lookup hits.`,
    },
    {
      title: 'A list is a dynamic array',
      body: `\`append\` is amortized O(1) because the list keeps spare capacity. Everything at the front or over the whole list is O(n): \`insert(0, x)\` shifts every element, membership scans, and slicing copies.`,
      code: `xs = [1, 2]
xs.append(3)     # O(1) amortized
xs.insert(0, 0)   # O(n): shifts all
0 in xs          # O(n): scans`,
    },
    {
      title: 'deque is O(1) at both ends',
      body: `A \`deque\` (double-ended queue) is built for appending and popping on either side. A list is fast only at the end, where it has spare capacity.`,
      code: `from collections import deque
q = deque([1, 2])
q.appendleft(0); q.pop()   # O(1) both ends`,
    },
    {
      title: 'heapq is a min-heap on a list',
      body: `\`heap[0]\` is always the smallest element. \`heappush\` and \`heappop\` restore the heap invariant in O(log n), while \`heapify\` builds one in O(n).`,
      code: `import heapq
h = [5, 1, 3]
heapq.heapify(h)
heapq.heappop(h)   # 1, the minimum`,
    },
    {
      title: 'Dict keys match by equality and hash',
      body: `Keys are the same if they are equal and hash alike. \`True == 1\`, so \`{1: "a", True: "b"}\` has one entry - and the original key object stays.`,
      code: `d = {1: "a", True: "b"}
print(d)   # {1: 'b'}`,
    },
  ],
  'python3-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few modules carry most day-to-day work - and each has a sharp edge worth knowing before it bites.`,
    },
    {
      title: 'floor, trunc and round differ',
      body: `\`math.floor\` rounds toward negative infinity, \`math.trunc\` toward zero, and \`round\` to the nearest even integer (banker's rounding). They disagree on halves and on negatives.`,
      code: `import math
math.floor(-2.5)   # -3: toward -infinity
math.trunc(-2.5)   # -2: toward zero
round(2.5)        # 2: nearest even`,
    },
    {
      title: 'pathlib reads a whole file',
      body: `\`Path.read_text\` opens, reads and closes the file in one call. \`open\` gives a handle to manage yourself - best in a \`with\` block - and \`input\` reads standard input instead.`,
      code: `from pathlib import Path
text = Path("data.txt").read_text()   # open, read, close`,
    },
    {
      title: 'json.loads gives Python values',
      body: `JSON objects become dicts, arrays become lists, and numbers become ints or floats - so you index the result like any Python data. \`json.dumps\` does the reverse.`,
      code: `import json
data = json.loads('{"a": 1, "b": [2, 3]}')
data["b"][-1] + data["a"]   # 4`,
    },
    {
      title: 're.search scans, re.match anchors',
      body: `\`re.search\` finds the first match anywhere; \`re.match\` only checks the start. \`re.findall\` returns every match and \`re.fullmatch\` requires the whole string.`,
      code: `import re
re.search(r"\\d+", "order 42")    # match anywhere
re.match(r"order", "order 42")   # only at the start`,
    },
  ],
};
