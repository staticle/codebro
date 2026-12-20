/**
 * Curated lesson guides for the Ruby CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language, with a tiny sample where it helps. The
 * lesson's multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const RUBY_GUIDES: Record<string, CodeLingoGuide> = {
  'ruby-overview': [
    {
      title: 'In this lesson',
      body: `This lesson maps the language before any syntax: where Ruby runs, how it types values, how it executes and manages memory, and what makes its object model distinctive. It is the orientation for the rest of the track.`,
    },
    {
      title: 'One language, many implementations',
      body: `Ruby is a general-purpose, interpreted language used for web backends such as Rails, command-line scripts and DevOps tooling. CRuby (also called MRI) is the reference implementation, while JRuby runs on the JVM and TruffleRuby on GraalVM. Your code is portable across them, though extensions and performance differ.`,
      code: `puts RUBY_ENGINE   # "ruby" for MRI, "jruby", "truffleruby"
puts RUBY_VERSION  # the language version, like "3.3.0"`,
    },
    {
      title: 'Types live on values',
      body: `Ruby is dynamically typed: a variable is an untyped name, and each value carries its own class. It is also strongly typed, so \`"1" + 1\` raises a TypeError instead of quietly coercing. Duck typing means code usually cares which methods an object answers, not its class.`,
      code: `x = 1
x = "one"        # fine: x is just a name
puts x.class     # String
"1" + 1          # TypeError`,
    },
    {
      title: 'Everything is an object',
      body: `Every value in Ruby is an object - \`nil\`, \`true\` and \`1\` included - so everything answers methods. Operators are methods too: \`1 + 2\` calls \`1.+(2)\`, and \`1.class\` is \`Integer\`.`,
      code: `1.class        # Integer
nil.nil?       # true
1 + 2          # same as 1.+(2)`,
    },
    {
      title: 'Bytecode on a VM, collected by a GC',
      body: `MRI parses source into an AST (a syntax tree), compiles it to YARV bytecode and runs that on a stack-based virtual machine; YJIT can later compile hot paths to native code. Memory is automatic: a generational mark-and-sweep garbage collector frees objects nothing references anymore.`,
      code: `ObjectSpace.count_objects[:TOTAL]   # live objects the GC tracks
GC.start                          # run a collection by hand`,
    },
    {
      title: 'Classes are open',
      body: `Any class - even a built-in like \`String\` - can be reopened to add or replace methods, which is called monkey patching. This enables Ruby DSLs and frameworks, but changes to core classes are global, so they deserve care.`,
      code: `class String
  def shout = upcase + "!"
end
puts "hi".shout   # HI!`,
    },
  ],
  'ruby-basics': [
    {
      title: 'In this lesson',
      body: `This lesson is about names, values and the objects behind them: why two variables can point at one object, and which values count as true. These rules explain most beginner Ruby bugs.`,
    },
    {
      title: 'Everything is an object',
      body: `In Ruby every value is an object with methods - \`nil\`, \`true\` and even \`1\`. Operators like \`+\` are just method calls, so \`1.class\` is \`Integer\`.`,
      code: `1.class        # Integer
nil.nil?       # true - nil is an object too
1 + 2          # same as 1.+(2)`,
    },
    {
      title: 'Symbols are interned identifiers',
      body: `A symbol like \`:name\` is an immutable, shared identifier: the same symbol is one object, which makes it a cheap hash key. A string holds mutable text instead, so two equal-looking strings can be different objects.`,
      code: `:name.equal?(:name)   # true - one shared object
"name".equal?("name") # false - two different strings`,
    },
    {
      title: 'Assignment rebinds, it does not mutate',
      body: `\`b = a\` makes both names point at the same object. Assigning \`b = 20\` only points \`b\` at a new object, so \`a\` still sees the old value.`,
      code: `a = 10
b = a
b = 20
puts a   # 10`,
    },
    {
      title: 'Safe navigation with &.',
      body: `\`receiver&.method\` calls the method only when the receiver is not \`nil\`; otherwise the whole expression is \`nil\` instead of raising \`NoMethodError\`. It is handy when a value may be missing, such as a hash lookup that returns nil.`,
      code: `name = nil
puts name&.length   # nil, no error
puts "ada"&.length  # 3`,
    },
    {
      title: 'Only nil and false are falsy',
      body: `Every other value is truthy in a condition - including \`0\` and the empty string \`""\`. Coming from C or Python, that is the surprising part.`,
      code: `puts "yes" if 0     # yes
puts "yes" if ""    # yes
puts "yes" if nil   # nothing`,
    },
  ],
  'ruby-fundamentals-equality': [
    {
      title: 'In this lesson',
      body: `Ruby has three different questions that all look like equality: do two values mean the same thing, are they the same object, and would a Hash treat them as one key? This lesson separates them and shows when each answer matters.`,
    },
    {
      title: '== compares values',
      body: `\`==\` asks whether two values are equal in the sense their class defines: strings compare contents, arrays compare elements, and \`1 == 1.0\` is true because Ruby compares the numbers. A class can override it to define its own equality.`,
      code: `"hello" == "hello"   # true - same contents
[1, 2] == [1, 2]     # true - same elements
1 == 1.0            # true - same number`,
    },
    {
      title: 'equal? compares identity',
      body: `\`equal?\` asks whether two names point at the very same object, so it is the same as comparing \`object_id\`. Never override it: it is Ruby's one true identity check, and integers, symbols, \`nil\` and \`true\` are unique objects, so they always pass.`,
      code: `a = "hi"
b = "hi"
a.equal?(b)   # false - two objects
a.equal?(a)   # true  - same object`,
    },
    {
      title: 'eql? is the hash-key equality',
      body: `A \`Hash\` compares keys with \`eql?\` plus \`hash\`, and \`eql?\` is stricter than \`==\`: \`1.eql?(1.0)\` is false because the classes differ. If you define \`eql?\` for your own class, define \`hash\` alongside it.`,
      code: `1 == 1.0      # true
1.eql?(1.0)   # false - Integer vs Float
{ 1 => "a" }[1.0]   # nil - different key`,
    },
    {
      title: 'dup copies, assignment aliases',
      body: `Assignment copies the reference, so both names share one object and a mutation through either is visible through both. \`dup\` makes a shallow copy - a new object with the same contents - while \`clone\` also copies the frozen state and singleton methods.`,
      code: `a = "hello"
b = a
b << "!"          # shared: a changes too
c = a.dup << "?"  # copy: a does not
p a, c            # ["hello!", "hello!?"]`,
    },
  ],
  'ruby-fundamentals-blocks': [
    {
      title: 'In this lesson',
      body: `A block is Ruby's way of passing behavior into a method, and \`yield\` is how the method runs it. This lesson covers the syntax, optional blocks and capturing a block as an object.`,
    },
    {
      title: 'A block is code passed to a method',
      body: `A block is an anonymous chunk of code attached to a method call, written with \`{ }\` or \`do ... end\`. It is not an argument in the usual sense: at most one block can be passed, and braces bind tighter than \`do ... end\`.`,
      code: `[1, 2].each { |n| puts n }   # { } binds to each
[1, 2].each do |n|           # do ... end also works
  puts n
end`,
    },
    {
      title: 'yield runs the block',
      body: `\`yield\` calls the block from inside the method, and any arguments you give it become the block's parameters. This is exactly how \`each\`, \`map\` and \`times\` are built.`,
      code: `def twice
  yield 1
  yield 2
end
twice { |n| puts n }   # 1 then 2`,
    },
    {
      title: 'block_given? checks for one',
      body: `A block is optional unless you call \`yield\`, so \`block_given?\` lets a method branch when no block was passed. That is how methods like \`sort_by\` offer a default behavior.`,
      code: `def maybe
  block_given? ? yield(2) : 0
end
puts maybe { |n| n * 3 }   # 6
puts maybe                # 0`,
    },
    {
      title: '& captures the block as a Proc',
      body: `\`&block\` in a parameter list converts the block into a \`Proc\` - an object wrapping the code - so it can be stored, passed on and called later with \`call\`. The same \`&\` on a call converts a Proc back into a block.`,
      code: `def capture(&block)
  block
end
saved = capture { "later" }
puts saved.call   # later`,
    },
  ],
  'ruby-primitive-types': [
    {
      title: 'In this lesson',
      body: `This lesson covers what Ruby's basic values actually are: how numbers are represented, what nil means, and which values can change. Those details prevent overflow, rounding and aliasing bugs.`,
    },
    {
      title: 'Integer has no fixed size',
      body: `Ruby's \`Integer\` is arbitrary precision: \`2**100\` is exact and grows until memory runs out, with no overflow and no separate Bignum class. The trade-off is that arithmetic on huge numbers is slower than on machine-sized integers.`,
      code: `puts 2**100   # 1267650600228229401496703205376`,
    },
    {
      title: 'Float is a binary double',
      body: `A \`Float\` is a 64-bit IEEE double, so decimal fractions like \`0.1\` are not exact. Use \`BigDecimal\` or \`Rational\` when rounding matters.`,
      code: `puts 0.1 + 0.2   # 0.30000000000000004`,
    },
    {
      title: 'nil is an object',
      body: `There is no null pointer: \`nil\` is the single instance of \`NilClass\` and answers methods like \`nil?\` and \`to_s\`. That is why \`nil.to_s\` is \`""\` rather than an error, and why unset variables default to it.`,
      code: `nil.class   # NilClass
nil.to_s    # ""`,
    },
    {
      title: 'Integers and symbols never change',
      body: `An \`Integer\` or \`Symbol\` has no mutating methods: \`1 + 1\` returns a new object instead of changing \`1\`. That is why rebinding a variable never changes the number another variable points at.`,
      code: `a = 10
b = a
b = 20
puts a   # 10 - the integer never changed`,
    },
    {
      title: 'Strings, arrays and hashes mutate in place',
      body: `A \`String\`, \`Array\` or \`Hash\` can be changed in place with methods like \`<<\` or \`push\`, so every name pointing at the object sees the change. Use \`dup\` when you need an independent copy.`,
      code: `s = "hi"
t = s
t << "!"    # mutates the shared string
puts s      # hi!`,
    },
  ],
  'ruby-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Visibility decides who may call a method, and Ruby checks it when the call happens, not when the file is compiled. These cards cover public, private, protected and the escape hatch that bypasses them.`,
    },
    {
      title: 'Public is the default',
      body: `Methods are public until a \`private\` or \`protected\` line changes the default for everything written after it. Because the modifier is positional, moving a method above or below that line changes its visibility.`,
      code: `class A
  def open; end   # public
  private
  def hidden; end # private
end`,
    },
    {
      title: 'private forbids an explicit receiver',
      body: `A private method can only be called without a receiver - \`audit\`, never \`self.audit\` (setters are the exception). Visibility is checked at call time.`,
      code: `class A
  private
  def audit; end
end
# A.new.audit   # NoMethodError`,
    },
    {
      title: 'protected allows peer instances',
      body: `\`protected\` blocks outside callers but lets another instance of the same class (or a subclass) call the method with an explicit receiver, which is handy for comparing objects. A typical use is an \`==\` method that reads another account's balance.`,
      code: `class Account
  protected
  def balance; @balance; end
end`,
    },
    {
      title: 'send bypasses visibility',
      body: `\`send\` invokes any method, private or not, while \`public_send\` respects visibility. That is why \`public_send\` is the safe choice.`,
      code: `A.new.send(:audit)        # works
A.new.public_send(:audit)  # NoMethodError`,
    },
  ],
  'ruby-control': [
    {
      title: 'In this lesson',
      body: `This lesson covers the tools that decide what runs next: blocks, procs and lambdas, keyword arguments and error handling. Each card focuses on one behavior that differs from other languages, so you can predict output instead of guessing.`,
    },
    {
      title: 'next skips one element',
      body: `Inside a block, \`next\` stops the rest of the block for the current element and moves on to the following one. It is not a loop exit: the iteration continues.`,
      code: `[1, 2, 3, 4].each do |n|
  next if n.even?
  print n   # 13
end`,
    },
    {
      title: 'break stops the iteration',
      body: `\`break\` leaves the whole iteration (or loop) immediately, and its argument becomes the value of the \`each\` call. \`next\` only skips the current element.`,
      code: `first = [1, 2, 3].each do |n|
  break n * 10 if n == 2
end
puts first   # 20`,
    },
    {
      title: 'Lambdas check their arguments',
      body: `A \`lambda\` behaves like a method: calling it with the wrong number of arguments raises an error. A \`proc\` is lenient and ignores extras or fills missing ones with \`nil\`.`,
      code: `add = ->(a, b) { a + b }
add.call(1)   # ArgumentError`,
    },
    {
      title: 'return differs in lambdas and procs',
      body: `\`return\` inside a lambda only leaves the lambda. Inside a proc it leaves the method that created the proc, which can end code you did not expect to end.`,
      code: `def f
  proc { return 1 }.call
  2
end
p f   # 1 - the proc returned from f`,
    },
    {
      title: 'Keyword arguments have defaults',
      body: `A parameter written \`greeting: "Hello"\` is a keyword argument: callers may pass it by name to override the default, or omit it. Unlike positional arguments, their order at the call site does not matter.`,
      code: `def greet(name, greeting: "Hello")
  "#{greeting}, #{name}!"
end
puts greet("Ada", greeting: "Hi")   # Hi, Ada!`,
    },
    {
      title: 'A bare rescue catches StandardError',
      body: `\`rescue\` without a class handles \`StandardError\` and its subclasses only. Things like \`Interrupt\` or \`SystemExit\` inherit directly from \`Exception\` and must be rescued explicitly.`,
      code: `begin
  raise "boom"        # RuntimeError < StandardError
rescue => e
  puts e.message      # boom
end`,
    },
  ],
  'ruby-collections': [
    {
      title: 'In this lesson',
      body: `This lesson is about the everyday collection methods: Hash defaults, Array cleanup and ordering, and indexed iteration. The recurring question is whether a method returns a new collection or changes the one you already have.`,
    },
    {
      title: 'Hash defaults fill missing keys',
      body: `\`Hash.new(0)\` returns \`0\` for a key that was never stored (without storing it), so a counter can simply do \`h[k] += 1\`. Because nothing is stored, \`h.key?(:missing)\` stays false until you assign.`,
      code: `h = Hash.new(0)
%w[a b a].each { |w| h[w] += 1 }
puts h["a"]   # 2`,
    },
    {
      title: 'uniq removes duplicates',
      body: `\`uniq\` returns a new array with one of each equal element, keeping the first occurrence in order. \`uniq!\` mutates the receiver instead.`,
      code: `[1, 2, 2, 3].uniq   # [1, 2, 3]`,
    },
    {
      title: 'compact drops nils',
      body: `\`compact\` returns a copy of the array without its \`nil\` elements, which is handy after a lookup that may miss. \`compact!\` removes them in place.`,
      code: `[1, nil, 2, nil].compact   # [1, 2]`,
    },
    {
      title: 'flatten expands nested arrays',
      body: `\`flatten\` returns a copy with nested arrays expanded into a single level (or the depth you pass). It recurses by default, so deeply nested data becomes flat.`,
      code: `[1, [2, [3]]].flatten      # [1, 2, 3]
[1, [2, [3]]].flatten(1)   # [1, 2, [3]]`,
    },
    {
      title: 'sort returns a new array',
      body: `\`sort\` orders a copy ascending and leaves the receiver alone; \`sort!\` mutates. Results chain, so \`sort.reverse.join\` works in one line.`,
      code: `nums = [3, 1, 2]
puts nums.sort.reverse.join("-")   # 3-2-1
puts nums.inspect                 # [3, 1, 2]`,
    },
    {
      title: 'each_with_index yields pairs',
      body: `\`each_with_index\` yields the element and its position to the block. Use \`map.with_index\` when you want to build a new collection from the pairs.`,
      code: `%w[a b].each_with_index { |x, i| puts "#{i}: #{x}" }`,
    },
  ],
  'ruby-oop': [
    {
      title: 'In this lesson',
      body: `This lesson is about how Ruby objects find behavior: mixin modules, superclass lookup, generated attribute methods and per-object state. Once you see the lookup order, most OOP keywords become ordinary method calls.`,
    },
    {
      title: 'include adds instance methods',
      body: `\`include\` copies a module's instance methods into a class, so every instance can call them. Unlike a superclass, a class can include many modules.`,
      code: `module Greet
  def greet; "hi"; end
end
class User; include Greet; end
puts User.new.greet   # hi`,
    },
    {
      title: 'extend adds class methods',
      body: `\`extend\` adds the module's methods to one object - commonly the class itself - so they become class methods rather than instance methods. So \`Repo.find\` works while \`Repo.new.find\` does not.`,
      code: `module Findable
  def find(id); "record #{id}"; end
end
class Repo; extend Findable; end
puts Repo.find(1)   # record 1`,
    },
    {
      title: 'Lookup starts at the receiver class',
      body: `A method call searches the receiver's class first, then mixed-in modules, then superclasses. Defining \`speak\` in a subclass therefore overrides the parent's version with no keyword.`,
      code: `class Animal; def speak = "..."; end
class Dog < Animal; def speak = "Woof"; end
puts Dog.new.speak   # Woof`,
    },
    {
      title: 'attr_reader generates a reader',
      body: `\`attr_reader :name\` defines a public method returning \`@name\`. \`attr_writer\` adds the setter and \`attr_accessor\` adds both.`,
      code: `class User
  attr_reader :name        # defines #name
  attr_accessor :nickname  # reader + writer
end`,
    },
    {
      title: 'Instance variables hold state',
      body: `\`@balance\` belongs to one object. Methods in the same object can read and change it, while \`attr_reader\` decides whether outsiders can.`,
      code: `acct = Account.new(10)   # @balance = 10
acct.deposit(5)
puts acct.balance        # 15 - the ivar changed`,
    },
  ],
  'ruby-functional': [
    {
      title: 'In this lesson',
      body: `This lesson treats functions as values: blocks passed to Enumerable methods, shorthand blocks, and folding a collection into one result. Each card covers one method, so you can choose by the return value you need.`,
    },
    {
      title: 'select keeps matching elements',
      body: `\`select\` returns a new array with every element whose block is truthy, preserving order. The block's result is used as a boolean, and the original array is unchanged.`,
      code: `[1, 2, 3, 4].select(&:even?)   # [2, 4]`,
    },
    {
      title: 'reject drops matching elements',
      body: `\`reject\` is the opposite of \`select\`: it returns the elements whose block is falsy. Like select, it returns a new array and leaves the receiver untouched.`,
      code: `[1, 2, 3, 4].reject(&:even?)   # [1, 3]`,
    },
    {
      title: 'find returns the first match',
      body: `\`find\` stops at the first element whose block is truthy and returns that element, or \`nil\` if none matches. It avoids scanning the rest of the collection.`,
      code: `[1, 2, 3, 4].find(&:even?)   # 2`,
    },
    {
      title: 'map transforms each element',
      body: `\`map\` returns a new array holding the block's result for each element, in the original order. The original array is unchanged, so map is safe to chain.`,
      code: `[2, 4].map { |n| n * n }   # [4, 16]`,
    },
    {
      title: '&:symbol is a shorthand block',
      body: `Passing \`&:even?\` converts the symbol to a proc that calls \`even?\` on each argument: it is short for \`{ |x| x.even? }\`. It only works when the method takes no arguments beyond the element.`,
      code: `[1, 2].select(&:even?)   # [2]`,
    },
    {
      title: 'reduce folds to one value',
      body: `\`reduce(start) { |acc, x| ... }\` threads an accumulator through the collection: the block gets the accumulator and the next element, and its result becomes the new accumulator. Without a start value, the first element is the initial accumulator.`,
      code: `[1, 2, 3].reduce(0) { |sum, n| sum + n }   # 6`,
    },
    {
      title: 'group_by builds a hash',
      body: `\`group_by\` runs the block on each element and collects them into a hash of key => array of matches. The keys are whatever the block returns, so they can be any object.`,
      code: `[1, 2, 3, 4].group_by(&:odd?)   # {true=>[1, 3], false=>[2, 4]}`,
    },
  ],
  'ruby-concurrency': [
    {
      title: 'In this lesson',
      body: `This lesson is about doing several things at once inside one Ruby process: threads, the lock that limits them, and the structures that coordinate them. It ends with the pub/sub pattern, where a broker fans messages out to subscribers.`,
    },
    {
      title: 'Threads share memory',
      body: `Threads in one process see the same objects, so two threads can read and write the same variable. That sharing is what makes coordination necessary.`,
      code: `x = 0
Thread.new { x += 1 }.join
puts x   # 1`,
    },
    {
      title: 'The GVL runs one thread at a time',
      body: `In CRuby the global VM lock lets only one thread execute Ruby code at once, so threads do not speed up CPU work. Waiting on I/O releases the lock, so I/O still overlaps.`,
    },
    {
      title: 'A Mutex makes a section atomic',
      body: `\`counter += 1\` is a read, an add and a write. Wrapping it in \`mutex.synchronize\` stops two threads from interleaving and losing an update.`,
      code: `mutex = Mutex.new
mutex.synchronize { counter += 1 }`,
    },
    {
      title: 'Queue is a thread-safe FIFO',
      body: `\`Queue\` is a thread-safe first-in, first-out queue: \`push\` adds and \`pop\` removes, and \`pop\` blocks until an item arrives. \`Thread#value\` waits for a thread and returns its result.`,
      code: `q = Queue.new
producer = Thread.new { q << 1 }
consumer = Thread.new { q.pop }
puts consumer.value   # 1`,
    },
    {
      title: "Subscribers get their topic's messages",
      body: `In pub/sub the broker fans each published message out to the subscribers of its topic. A subscriber sees messages published while it is subscribed, not older ones.`,
      code: `topics = Hash.new { |h, k| h[k] = [] }
topics[:news] << "hello"              # publish
topics[:news].each { |m| puts m }     # subscribe`,
    },
  ],
  'ruby-machine-coding': [
    {
      title: 'In this lesson',
      body: `This lesson is about small data structures assembled from ordinary pieces: a hash, a list, a timer and a counter. Each card explains why the structure fits the problem, so you can rebuild it from first principles.`,
    },
    {
      title: 'An LRU pairs a hash with a list',
      body: `The hash finds an entry in constant time (O(1)); a doubly linked list keeps recency order so moving a key to the front or evicting the tail is also O(1). Either structure alone would make one operation O(n).`,
    },
    {
      title: 'A Hash default block can store',
      body: `\`Hash.new { |h, k| h[k] = [] }\` runs on a missing key and saves the array, so later lookups find it. \`Hash.new(0)\` only returns a default without storing.`,
      code: `cache = Hash.new { |h, k| h[k] = [] }
cache["u1"] << :event
cache["u1"] << :login
puts cache["u1"].size   # 2`,
    },
    {
      title: 'Exponential backoff grows the delay',
      body: `After each failure, double the delay up to a cap, and add random jitter so many clients do not retry in lockstep. A bounded attempt count stops the loop.`,
      code: `delay = [base * 2**attempt, cap].min
sleep(delay + rand * jitter)`,
    },
    {
      title: 'Count log lines with a default hash',
      body: `\`Hash.new(0)\` plus \`line.split.first\` turns a log into per-method counts: the default makes the first increment work without a nil check. \`split.first\` takes the first whitespace-separated token, here the HTTP method.`,
      code: `counts = Hash.new(0)
log.each_line { |line| counts[line.split.first] += 1 }
puts counts["POST"]   # 1`,
    },
  ],
  'ruby-strings': [
    {
      title: 'In this lesson',
      body: `This lesson is about what a Ruby string really is - mutable bytes tagged with an encoding - and how its methods return new strings. That model explains both text handling and aliasing surprises.`,
    },
    {
      title: 'A String is mutable bytes plus an encoding',
      body: `A Ruby \`String\` stores a mutable byte sequence and an encoding (UTF-8 by default). \`length\` counts characters while \`bytesize\` counts bytes, and \`<<\` appends in place.`,
      code: `s = "é"
puts s.length    # 1
puts s.bytesize  # 2`,
    },
    {
      title: 'Text methods chain and return new strings',
      body: `\`strip\`, \`split\`, \`upcase\` and \`join\` each return a new string or array, so they compose left to right without touching the original. Each call receives the previous result, which is why the chain reads in execution order.`,
      code: `s = "  error: disk full  "
puts s.strip.split(": ").map(&:upcase).join(" => ")
# ERROR => DISK FULL`,
    },
    {
      title: 'format pads and rounds',
      body: `\`format("%05.1f", x)\` rounds to one decimal and zero-pads to width 5; \`%-4s\` left-justifies a string in width 4. \`str % args\` is the operator form.`,
      code: `format("%05.1f|%-4s|", 3.14159, "ab")   # 003.1|ab  |`,
    },
    {
      title: 'Assignment copies the reference',
      body: `\`b = a\` points both names at one string, and \`<<\` mutates it in place, so both see the change. Use \`dup\` or \`+\` to get an independent copy.`,
      code: `a = "hello"
b = a
b << "!"
puts a   # hello!`,
    },
  ],
  'ruby-collections-framework': [
    {
      title: 'In this lesson',
      body: `This lesson is about the standard collections and the cost model behind them: which structure answers which question, and when a lookup is fast or degrades. It ends with two aliasing traps that produce very confusing bugs.`,
    },
    {
      title: 'Hash is the dictionary',
      body: `\`Hash\` maps arbitrary keys to values and, since Ruby 1.9, preserves insertion order. It is the structure to reach for when you look values up by key.`,
      code: `scores = {}
scores["ana"] = 5
scores["bo"] = 3
p scores.keys   # ["ana", "bo"] - insertion order`,
    },
    {
      title: 'Array is the ordered sequence',
      body: `\`Array\` keeps elements in order and indexes them by position, with \`push\` at the end and O(n) \`include?\`. Use it when order or duplicates matter.`,
      code: `xs = [10, 20]
xs << 30
p xs[1]   # 20`,
    },
    {
      title: 'Set keeps unique elements',
      body: `\`Set\` stores each equal element once and ignores duplicates, which makes it the natural choice for membership tests. It comes from the standard library with \`require "set"\`.`,
      code: `require "set"
s = Set.new([1, 2, 2, 3])
p s.to_a   # [1, 2, 3]`,
    },
    {
      title: 'Range is an interval',
      body: `A \`Range\` such as \`1..5\` is an interval with a beginning and an end, useful for comparisons, slicing and iteration. Two dots include the end; three dots exclude it.`,
      code: `(1..5).cover?(3)   # true
(1...5).to_a       # [1, 2, 3, 4]`,
    },
    {
      title: 'Set membership is average O(1)',
      body: `\`Set\` stores unique elements in a hash table, so \`include?\` is constant time on average and O(n) only if many keys collide. That worst case happens when every key lands in the same bucket.`,
      code: `s.include?(2)   # true, O(1) average`,
    },
    {
      title: 'max_by returns the whole element',
      body: `\`max_by\` compares the block's values and returns the element that scored highest - for a hash, the full \`[key, value]\` pair, not just the value. The \`|_, score|\` block ignores the key and compares only the value.`,
      code: `scores = { "bo" => 3, "ana" => 5 }
p scores.max_by { |_, score| score }   # ["ana", 5]`,
    },
    {
      title: 'A default object is shared',
      body: `\`Array.new(3, [])\` fills all slots with one array, so pushing into one changes all three. \`Array.new(3) { [] }\` runs the block per slot instead.`,
      code: `bad = Array.new(3, [])
bad[0] << 1
p bad                    # [[1], [1], [1]]
p Array.new(3) { [] }     # three separate arrays`,
    },
  ],
  'ruby-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `This lesson tours a few standard-library tools that behave differently from their lookalikes in other languages: integer division, reading files, parsing JSON and scanning text. Each card has one sharp edge worth knowing before it bites.`,
    },
    {
      title: 'Integer division floors',
      body: `Ruby's \`/\` rounds toward negative infinity, not toward zero, so \`-7 / 3\` is \`-3\`. \`divmod\` returns the floored quotient and the matching positive remainder.`,
      code: `p((-7).divmod(3))   # [-3, 2]`,
    },
    {
      title: 'readlines returns one string per line',
      body: `\`File.readlines(path, chomp: true)\` reads the whole file and strips the line separators. \`File.foreach\` streams instead, which matters for large files.`,
      code: `File.write("notes.txt", "a\\nb\\n")
p File.readlines("notes.txt", chomp: true)   # ["a", "b"]`,
    },
    {
      title: 'JSON.parse returns string keys',
      body: `Parsed JSON objects become hashes keyed by strings, even when a key looks like a symbol. A symbol lookup returns \`nil\`.`,
      code: `require "json"
data = JSON.parse('{"n": 3}')
p data["n"] + 1   # 4`,
    },
    {
      title: 'scan collects every match',
      body: `\`scan\` returns an array of all regex matches as strings, while \`gsub\` replaces them. Use \`to_i\` if you need numbers.`,
      code: `"a1b22".scan(/\\d+/)   # ["1", "22"]`,
    },
  ],
};
