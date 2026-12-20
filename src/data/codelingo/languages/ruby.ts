/**
 * CodeLingo: the Ruby course.
 *
 * Eleven units: an overview of the language, then ten units following the
 * shared language roadmap. Most lessons hold four multiple-choice challenges;
 * the basics unit has three lessons and the standard-library unit two. Unit
 * order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const RUBY_UNITS: CodeLingoUnit[] = [
  {
    id: 'ruby-overview',
    title: 'Ruby Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'ruby-overview',
        title: 'What Ruby is',
        challenges: [
          {
            id: 'ruby-overview:1',
            type: 'assist',
            question: 'Where does Ruby typically run?',
            options: [
              { id: 'a', text: 'Only in web browsers' },
              {
                id: 'b',
                text: 'On servers, in scripts and CLIs, and on several runtimes including the JVM',
              },
              { id: 'c', text: 'Only on Windows' },
              { id: 'd', text: 'Only inside a database' },
            ],
            correctOption: 'b',
            explanation:
              'Ruby is general purpose: web backends (Rails), DevOps tooling and command-line scripts are common, and JRuby runs it on the JVM while TruffleRuby targets GraalVM.',
          },
          {
            id: 'ruby-overview:2',
            type: 'select',
            question: "How would you describe Ruby's type system?",
            options: [
              { id: 'a', text: 'Static: every variable declares its type' },
              {
                id: 'b',
                text: 'Dynamic and strong: values carry a class, checked at runtime, with no implicit coercion',
              },
              { id: 'c', text: 'Weak: "1" + 1 silently becomes "11"' },
              { id: 'd', text: 'Untyped: values have no class' },
            ],
            correctOption: 'b',
            explanation:
              'Variables are untyped names and each value knows its class; unlike JavaScript, "1" + 1 raises a TypeError instead of coercing. Duck typing means code usually cares which methods an object answers, not its class.',
          },
          {
            id: 'ruby-overview:3',
            type: 'select',
            question: 'How does CRuby (MRI) execute your code?',
            options: [
              { id: 'a', text: 'It compiles straight to a native binary ahead of time' },
              {
                id: 'b',
                text: 'It parses to an AST, compiles to YARV bytecode and runs it on a virtual machine, with a garbage collector managing memory',
              },
              { id: 'c', text: 'It interprets each line with no intermediate form' },
              { id: 'd', text: 'It translates the code to Java and runs it on the JVM' },
            ],
            correctOption: 'b',
            explanation:
              'MRI compiles to YARV bytecode for its stack-based VM, and YJIT can later compile hot code to native instructions. A generational mark-and-sweep GC reclaims unreferenced objects, so you rarely free memory yourself.',
          },
          {
            id: 'ruby-overview:4',
            type: 'assist',
            question: "What is distinctive about Ruby's object model?",
            options: [
              { id: 'a', text: 'Only class instances are objects' },
              {
                id: 'b',
                text: 'Everything is an object - nil, true and integers included - and classes are open for extension',
              },
              { id: 'c', text: 'It has no classes, only prototypes' },
              { id: 'd', text: 'Numbers are primitive values without methods' },
            ],
            correctOption: 'b',
            explanation:
              'Even nil and 1 are objects with methods, and any class can be reopened to add methods, which is what enables Ruby DSLs. That power is also why monkey-patching core classes deserves care.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-basics',
    title: 'Ruby Syntax & fundamentals',
    description: 'Objects, symbols, strings, truthiness, nil handling and dynamic typing.',
    color: '#58cc02',
    lessons: [
      {
        id: 'ruby-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'ruby-basics:1',
            type: 'assist',
            question: 'In Ruby, how does a symbol like :name differ from the string "name"?',
            options: [
              { id: 'a', text: 'Symbols are mutable strings' },
              {
                id: 'b',
                text: 'Symbols are interned, immutable identifiers, while strings are mutable text objects',
              },
              { id: 'c', text: 'There is no difference' },
              { id: 'd', text: 'Strings cannot be hash keys' },
            ],
            correctOption: 'b',
            explanation:
              'The same symbol is a single shared object, which makes it a cheap hash key; strings hold mutable text.',
          },
          {
            id: 'ruby-basics:2',
            type: 'select',
            question: 'What does this print?',
            code: `a = 10
b = a
b = 20
puts a`,
            options: [
              { id: 'a', text: '20', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'nil', mono: true },
              { id: 'd', text: '10', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Integers are immutable objects, so b = 20 rebinds b to another object and a still points at 10.',
          },
          {
            id: 'ruby-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `name = nil
puts name&.length || 0`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'nil', mono: true },
              { id: 'c', text: '4', mono: true },
              { id: 'd', text: 'NoMethodError', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '&. calls length only when the receiver is not nil, and || then substitutes 0.',
          },
          {
            id: 'ruby-basics:4',
            type: 'assist',
            question: 'Which Ruby value is truthy in a condition?',
            options: [
              { id: 'a', text: 'nil', mono: true },
              { id: 'b', text: 'false', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: 'No value except true' },
            ],
            correctOption: 'c',
            explanation: 'Only nil and false are falsy in Ruby; 0 and "" are truthy.',
          },
        ],
      },
      {
        id: 'ruby-fundamentals-equality',
        title: 'Values & equality',
        challenges: [
          {
            id: 'ruby-fundamentals-equality:1',
            type: 'select',
            question: 'What does this print?',
            code: `a = "hello"
b = "hello"
p a == b, a.equal?(b)`,
            options: [
              { id: 'a', text: 'true true', mono: true },
              { id: 'b', text: 'true false', mono: true },
              { id: 'c', text: 'false true', mono: true },
              { id: 'd', text: 'false false', mono: true },
            ],
            correctOption: 'b',
            explanation:
              "== compares the strings' contents, while equal? asks whether the two names reference the very same object - and two literals are separate objects.",
          },
          {
            id: 'ruby-fundamentals-equality:2',
            type: 'assist',
            question: 'Which method does Hash use to decide whether two keys are the same?',
            options: [
              { id: 'a', text: '==' },
              { id: 'b', text: 'equal?' },
              { id: 'c', text: 'eql? (together with hash)' },
              { id: 'd', text: 'to_s' },
            ],
            correctOption: 'c',
            explanation:
              'A Hash compares keys with eql? and hash. eql? is stricter than ==: 1 == 1.0 is true but 1.eql?(1.0) is false, so the two numbers are different keys.',
          },
          {
            id: 'ruby-fundamentals-equality:3',
            type: 'select',
            question: 'What does this print?',
            code: `p 1.equal?(1), :a.equal?(:a), "a".equal?("a")`,
            options: [
              { id: 'a', text: 'true true true', mono: true },
              { id: 'b', text: 'true true false', mono: true },
              { id: 'c', text: 'false false false', mono: true },
              { id: 'd', text: 'true false true', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Integers and symbols are immediate: there is only one object per value, so equal? is true. Each string literal creates a new object, so the two "a"s are not identical.',
          },
          {
            id: 'ruby-fundamentals-equality:4',
            type: 'assist',
            question: 'What does `b = a.dup` change compared with `b = a`?',
            options: [
              { id: 'a', text: 'Nothing: both copy the reference' },
              {
                id: 'b',
                text: 'b points at a new object with the same contents, so mutating b leaves a alone',
              },
              { id: 'c', text: 'It freezes a' },
              { id: 'd', text: 'It converts a to a string' },
            ],
            correctOption: 'b',
            explanation:
              'Assignment copies the reference; dup makes a shallow copy, a second object sharing the contents. clone is the variant that also copies the frozen state.',
          },
        ],
      },
      {
        id: 'ruby-fundamentals-blocks',
        title: 'Blocks & yield',
        challenges: [
          {
            id: 'ruby-fundamentals-blocks:1',
            type: 'assist',
            question: 'What is a block in Ruby?',
            options: [
              { id: 'a', text: 'A named method attached to a class' },
              {
                id: 'b',
                text: 'An anonymous chunk of code passed to a method, written with { } or do ... end',
              },
              { id: 'c', text: 'A hash literal' },
              { id: 'd', text: 'A variable declared with block scope' },
            ],
            correctOption: 'b',
            explanation:
              'A block is code, not an object: a method can run it with yield, and at most one block can be passed per call. Braces bind tighter than do ... end.',
          },
          {
            id: 'ruby-fundamentals-blocks:2',
            type: 'select',
            question: 'What does this print?',
            code: `def twice
  yield
  yield
end
twice { puts "hi" }`,
            options: [
              { id: 'a', text: 'hi', mono: true },
              { id: 'b', text: 'hi hi', mono: true },
              { id: 'c', text: 'nothing', mono: true },
              { id: 'd', text: 'ArgumentError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              "yield runs the caller's block at that point, so two yields print \"hi\" twice - this is how each and times are built.",
          },
          {
            id: 'ruby-fundamentals-blocks:3',
            type: 'select',
            question: 'What does this print?',
            code: `def maybe
  block_given? ? yield(2) : 0
end
puts maybe { |n| n * 3 }
puts maybe`,
            options: [
              { id: 'a', text: '6 0', mono: true },
              { id: 'b', text: '6 6', mono: true },
              { id: 'c', text: '0 0', mono: true },
              { id: 'd', text: 'ArgumentError', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'block_given? is true only when the caller passed a block; yield(2) hands 2 to it, giving 6, while the second call returns 0.',
          },
          {
            id: 'ruby-fundamentals-blocks:4',
            type: 'assist',
            question: 'What does `&block` in a method parameter list do?',
            options: [
              { id: 'a', text: 'Makes the block mandatory' },
              {
                id: 'b',
                text: 'Captures the block as a Proc that can be stored and called later',
              },
              { id: 'c', text: 'Turns the argument into a Hash' },
              { id: 'd', text: "Negates the block's return value" },
            ],
            correctOption: 'b',
            explanation:
              'The & prefix converts the block to a Proc (or a Proc argument back into a block when calling), so you can call block.call later - even after the method has returned.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-types',
    title: 'Ruby Types & Access',
    description: 'Objects all the way down, arbitrary-precision integers and runtime visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'ruby-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'ruby-primitive-types:1',
            type: 'assist',
            question: 'What is 2**100 in Ruby?',
            options: [
              { id: 'a', text: 'An OverflowError' },
              { id: 'b', text: 'A Float' },
              { id: 'c', text: 'An exact Integer' },
              { id: 'd', text: '0, after wrapping' },
            ],
            correctOption: 'c',
            explanation:
              'Integer is arbitrary precision (the old Fixnum/Bignum split is unified), so it is limited by memory only.',
          },
          {
            id: 'ruby-primitive-types:2',
            type: 'select',
            question: 'What is a Ruby Float?',
            options: [
              { id: 'a', text: 'A 64-bit IEEE double' },
              { id: 'b', text: 'Arbitrary precision' },
              { id: 'c', text: 'A decimal' },
              { id: 'd', text: 'A 32-bit float' },
            ],
            correctOption: 'a',
            explanation:
              'Float wraps a C double. Use BigDecimal or Rational when rounding matters.',
          },
          {
            id: 'ruby-primitive-types:3',
            type: 'assist',
            question: 'Is everything in Ruby an object?',
            options: [
              { id: 'a', text: 'Yes, including nil, true and 1' },
              { id: 'b', text: 'No, numbers are primitives' },
              { id: 'c', text: 'Only class instances' },
              { id: 'd', text: 'Only collections' },
            ],
            correctOption: 'a',
            explanation:
              'Even nil and true are objects: 1.class is Integer, and operators like + are method calls.',
          },
          {
            id: 'ruby-primitive-types:4',
            type: 'select',
            question: 'Which of these is immutable?',
            options: [
              { id: 'a', text: 'String', mono: true },
              { id: 'b', text: 'Array', mono: true },
              { id: 'c', text: 'Hash', mono: true },
              { id: 'd', text: 'Symbol', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Symbols (and Integers) are immutable; String, Array and Hash are mutable in place - String literals can be frozen with # frozen_string_literal.',
          },
        ],
      },
      {
        id: 'ruby-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'ruby-access-modifiers:1',
            type: 'select',
            question: 'What is the default visibility of methods in a class?',
            options: [
              { id: 'a', text: 'private' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'public' },
              { id: 'd', text: 'module' },
            ],
            correctOption: 'c',
            explanation:
              'Methods are public until a private or protected call changes the default for what follows.',
          },
          {
            id: 'ruby-access-modifiers:2',
            type: 'assist',
            question: 'What does private restrict?',
            options: [
              { id: 'a', text: 'Calling with an explicit receiver' },
              { id: 'b', text: 'Subclass access' },
              { id: 'c', text: 'Same-file access' },
              { id: 'd', text: 'Instance variables' },
            ],
            correctOption: 'a',
            explanation:
              'A private method is called without a receiver (self.setter is the exception). Visibility is checked at call time, not compile time.',
          },
          {
            id: 'ruby-access-modifiers:3',
            type: 'select',
            question: 'What does protected allow?',
            options: [
              { id: 'a', text: 'Anyone to call it' },
              { id: 'b', text: 'An explicit receiver when it is the same class or subclass' },
              { id: 'c', text: 'Only the same file' },
              { id: 'd', text: 'Only subclasses' },
            ],
            correctOption: 'b',
            explanation:
              'protected sits between public and private: outside callers are blocked, but instances of the same class (or subclasses) can call each other\u2019s protected methods.',
          },
          {
            id: 'ruby-access-modifiers:4',
            type: 'assist',
            question: 'Can outside code still call a private method?',
            options: [
              { id: 'a', text: 'No, never' },
              { id: 'b', text: 'Yes, via send' },
              { id: 'c', text: 'Yes, via public_send' },
              { id: 'd', text: 'Only from subclasses' },
            ],
            correctOption: 'b',
            explanation:
              'send bypasses visibility, while public_send respects it - which is exactly why public_send is safer.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-control',
    title: 'Ruby Control flow & functions',
    description: 'Conditionals, blocks, methods, keyword arguments and rescue.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'ruby-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'ruby-control:1',
            type: 'select',
            question: 'What does this print?',
            code: `[1, 2, 3, 4].each do |n|
  next if n.even?
  print n
end`,
            options: [
              { id: 'a', text: '1234', mono: true },
              { id: 'b', text: '24', mono: true },
              { id: 'c', text: '13', mono: true },
              { id: 'd', text: '1', mono: true },
            ],
            correctOption: 'c',
            explanation: 'next skips the rest of the block for even numbers, so only 1 and 3 print.',
          },
          {
            id: 'ruby-control:2',
            type: 'assist',
            question: 'What distinguishes a lambda from a proc in Ruby?',
            options: [
              {
                id: 'a',
                text: 'Lambdas check argument count and return exits only the lambda, while procs are lenient and return from the enclosing method',
              },
              { id: 'b', text: 'Lambdas cannot be stored in variables' },
              { id: 'c', text: 'Procs cannot be passed to methods' },
              { id: 'd', text: 'They are identical' },
            ],
            correctOption: 'a',
            explanation:
              'A lambda behaves like a method with strict arity and a local return; a proc is looser and a return inside it unwinds the method that created it.',
          },
          {
            id: 'ruby-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `def greet(name, greeting: "Hello")
  "#{greeting}, #{name}!"
end
puts greet("Ada", greeting: "Hi")`,
            options: [
              { id: 'a', text: 'Hello, Ada!', mono: true },
              { id: 'b', text: 'ArgumentError', mono: true },
              { id: 'c', text: 'Hi, greeting!', mono: true },
              { id: 'd', text: 'Hi, Ada!', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'The keyword argument overrides the default, so the string interpolates Hi and Ada.',
          },
          {
            id: 'ruby-control:4',
            type: 'assist',
            question: 'What does a bare `rescue` in Ruby catch by default?',
            options: [
              { id: 'a', text: 'Every Exception' },
              { id: 'b', text: 'StandardError and its subclasses' },
              { id: 'c', text: 'Only RuntimeError' },
              { id: 'd', text: 'Nothing; it must name a class' },
            ],
            correctOption: 'b',
            explanation:
              'SystemExit, Interrupt and other Exception subclasses outside StandardError need to be rescued explicitly.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-collections',
    title: 'Ruby Collections & data',
    description: 'Arrays, hashes, Enumerable, sorting and string handling.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'ruby-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'ruby-collections:1',
            type: 'select',
            question: 'What does this print?',
            code: `h = Hash.new(0)
%w[a b a].each { |w| h[w] += 1 }
puts h["a"]`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: 'nil', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Hash.new(0) gives missing keys a default of 0, so the counter increments cleanly.',
          },
          {
            id: 'ruby-collections:2',
            type: 'assist',
            question: 'Which Ruby method returns a new array with duplicate elements removed?',
            options: [
              { id: 'a', text: 'compact', mono: true },
              { id: 'b', text: 'flatten', mono: true },
              { id: 'c', text: 'distinct', mono: true },
              { id: 'd', text: 'uniq', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'uniq keeps one of each equal element; compact removes nils and flatten expands nested arrays.',
          },
          {
            id: 'ruby-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `nums = [3, 1, 2]
puts nums.sort.reverse.join("-")`,
            options: [
              { id: 'a', text: '1-2-3', mono: true },
              { id: 'b', text: '3-1-2', mono: true },
              { id: 'c', text: '3-2-1', mono: true },
              { id: 'd', text: '123', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'sort orders ascending and reverse flips it to descending before join inserts the dashes.',
          },
          {
            id: 'ruby-collections:4',
            type: 'assist',
            question: 'What does `each_with_index` yield to its block?',
            options: [
              { id: 'a', text: 'The element and its index' },
              { id: 'b', text: 'Only the index' },
              { id: 'c', text: 'A hash of element => index' },
              { id: 'd', text: 'The element twice' },
            ],
            correctOption: 'a',
            explanation:
              'It yields element, index pairs; map.with_index is the variant that returns a new collection.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-oop',
    title: 'Ruby OOP & paradigms',
    description: 'Classes, modules, mixins, inheritance and encapsulation.',
    color: '#ff9600',
    lessons: [
      {
        id: 'ruby-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'ruby-oop:1',
            type: 'assist',
            question: 'Besides namespacing, what is a Ruby module used for?',
            options: [
              { id: 'a', text: 'Storing global variables' },
              { id: 'b', text: 'Mixing shared behavior into classes with include' },
              { id: 'c', text: 'Preventing inheritance' },
              { id: 'd', text: 'Declaring value types' },
            ],
            correctOption: 'b',
            explanation:
              'include mixes module instance methods into a class and extend adds them as class methods, so modules are Ruby mixins.',
          },
          {
            id: 'ruby-oop:2',
            type: 'select',
            question: 'What does this print?',
            code: `class Animal
  def speak; "..."; end
end
class Dog < Animal
  def speak; "Woof"; end
end
puts Dog.new.speak`,
            options: [
              { id: 'a', text: 'Woof', mono: true },
              { id: 'b', text: '...', mono: true },
              { id: 'c', text: 'Woof...', mono: true },
              { id: 'd', text: 'NoMethodError', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Ruby looks up methods starting at the receiver class, so Dog#speak overrides Animal#speak without any keyword.',
          },
          {
            id: 'ruby-oop:3',
            type: 'assist',
            question: 'What does `attr_reader :name` define?',
            options: [
              { id: 'a', text: 'A class variable' },
              { id: 'b', text: 'A setter for @name' },
              { id: 'c', text: 'A public method that returns @name' },
              { id: 'd', text: 'A frozen constant' },
            ],
            correctOption: 'c',
            explanation:
              'It is shorthand for a reader method; attr_writer adds the setter and attr_accessor adds both.',
          },
          {
            id: 'ruby-oop:4',
            type: 'select',
            question: 'What does this print?',
            code: `class Account
  attr_reader :balance
  def initialize(amount); @balance = amount; end
  def deposit(n); @balance += n; end
end
acct = Account.new(10)
acct.deposit(5)
puts acct.balance`,
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '5', mono: true },
              { id: 'c', text: 'NoMethodError', mono: true },
              { id: 'd', text: '15', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'attr_reader exposes @balance and deposit mutates it, so 10 + 5 prints 15.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-functional',
    title: 'Ruby Functional programming',
    description: 'Blocks, procs, lambdas, Enumerable and composition.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'ruby-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'ruby-functional:1',
            type: 'select',
            question: 'What does this print?',
            code: `squares = [1, 2, 3, 4].select(&:even?).map { |n| n * n }
puts squares.inspect`,
            options: [
              { id: 'a', text: '[1, 4, 9, 16]', mono: true },
              { id: 'b', text: '[2, 4]', mono: true },
              { id: 'c', text: '[4, 16]', mono: true },
              { id: 'd', text: '[16, 4]', mono: true },
            ],
            correctOption: 'c',
            explanation: 'select keeps 2 and 4, then map squares each to 4 and 16.',
          },
          {
            id: 'ruby-functional:2',
            type: 'assist',
            question: 'What does `&:even?` mean when passed to a method?',
            options: [
              { id: 'a', text: 'A bitwise and on each element' },
              { id: 'b', text: 'A reference to a method named &' },
              { id: 'c', text: 'Boolean negation of the block' },
              { id: 'd', text: 'A block built from the symbol that calls even? on each element' },
            ],
            correctOption: 'd',
            explanation:
              '& converts the symbol to a proc that sends even? to its argument; &method(:even?) is the method-object version.',
          },
          {
            id: 'ruby-functional:3',
            type: 'select',
            question: 'What does this print?',
            code: `add = ->(a, b) { a + b }
puts [1, 2, 3].reduce(0, &add)`,
            options: [
              { id: 'a', text: '6', mono: true },
              { id: 'b', text: '3', mono: true },
              { id: 'c', text: '123', mono: true },
              { id: 'd', text: 'ArgumentError', mono: true },
            ],
            correctOption: 'a',
            explanation: 'reduce starts from 0 and folds in 1, 2 and 3 with the lambda, giving 6.',
          },
          {
            id: 'ruby-functional:4',
            type: 'assist',
            question:
              'Which Enumerable method groups elements into a hash keyed by the block return value?',
            options: [
              { id: 'a', text: 'partition', mono: true },
              { id: 'b', text: 'group_by', mono: true },
              { id: 'c', text: 'chunk', mono: true },
              { id: 'd', text: 'tally', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'group_by builds key => array of matches; partition splits into two arrays and tally counts occurrences.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-concurrency',
    title: 'Ruby Concurrency & pub/sub',
    description: 'Threads, the GVL, mutexes, queues and pub-sub.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'ruby-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'ruby-concurrency:1',
            type: 'assist',
            question: 'Which statement about Ruby threads in CRuby is accurate?',
            options: [
              { id: 'a', text: 'Threads give true parallel execution of Ruby code on all cores' },
              { id: 'b', text: 'Threads share nothing, like processes' },
              {
                id: 'c',
                text: 'The GVL allows only one thread to run Ruby code at a time, though I/O waits proceed in parallel',
              },
              { id: 'd', text: 'The GVL makes threads unnecessary' },
            ],
            correctOption: 'c',
            explanation:
              'The global VM lock serializes Ruby bytecode; threads still overlap I/O, while processes or Ractors give CPU parallelism.',
          },
          {
            id: 'ruby-concurrency:2',
            type: 'select',
            question: 'What does this print?',
            code: `queue = Queue.new
producer = Thread.new { 5.times { |i| queue << i } }
consumer = Thread.new { 5.times.map { queue.pop } }
p consumer.value`,
            options: [
              { id: 'a', text: '[0, 1, 2, 3, 4]', mono: true },
              { id: 'b', text: '[4, 3, 2, 1, 0]', mono: true },
              { id: 'c', text: '[]', mono: true },
              { id: 'd', text: 'It deadlocks', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Queue is a thread-safe FIFO: pop blocks until an item arrives, and Thread#value waits for the thread and returns its result.',
          },
          {
            id: 'ruby-concurrency:3',
            type: 'select',
            question: 'What does this print?',
            code: `counter = 0
mutex = Mutex.new
threads = 10.times.map do
  Thread.new { mutex.synchronize { counter += 1 } }
end
threads.each(&:join)
puts counter`,
            options: [
              { id: 'a', text: '0', mono: true },
              { id: 'b', text: 'It could print less than 10', mono: true },
              { id: 'c', text: 'It deadlocks', mono: true },
              { id: 'd', text: '10', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'The mutex serializes the read-modify-write, so all ten increments are kept; without it the count could come out lower.',
          },
          {
            id: 'ruby-concurrency:4',
            type: 'assist',
            question: 'In a pub-sub broker, what does a subscriber to a topic receive?',
            options: [
              { id: 'a', text: 'Only the last message per topic' },
              { id: 'b', text: 'Messages published to that topic while it is subscribed' },
              { id: 'c', text: 'Every message in the system' },
              { id: 'd', text: 'Only messages from its own thread' },
            ],
            correctOption: 'b',
            explanation:
              'The broker fans out per topic; replay of old messages or wildcards would be extra broker features, not the default.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-machine-coding',
    title: 'Ruby Machine coding',
    description: 'Choosing structures for caches, retries, counting and log parsing.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'ruby-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'ruby-machine-coding:1',
            type: 'assist',
            question: 'You build an LRU cache in Ruby. Which pair gives O(1) average get and put?',
            options: [
              { id: 'a', text: 'Array plus linear search' },
              { id: 'b', text: 'Sorted array plus binary search' },
              { id: 'c', text: 'Hash plus a doubly linked list of keys' },
              { id: 'd', text: 'Set plus Array' },
            ],
            correctOption: 'c',
            explanation:
              'The hash finds entries in constant time while the list updates recency and evicts the tail.',
          },
          {
            id: 'ruby-machine-coding:2',
            type: 'select',
            question: 'What does this print?',
            code: `cache = Hash.new { |h, k| h[k] = [] }
cache["user:1"] << :event
cache["user:1"] << :login
puts cache["user:1"].size`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The default block stores a new array under each missing key, so both pushes land in the same list.',
          },
          {
            id: 'ruby-machine-coding:3',
            type: 'assist',
            question: 'Which is the idiomatic Ruby shape for retrying with exponential backoff?',
            options: [
              { id: 'a', text: 'loop { work } with no rescue' },
              { id: 'b', text: 'work rescue nil repeated forever' },
              { id: 'c', text: 'Thread.pass between calls' },
              {
                id: 'd',
                text: 'A bounded retry loop that doubles the sleep after each failure, capped and with jitter',
              },
            ],
            correctOption: 'd',
            explanation:
              'Doubling the delay gives the dependency time to recover; the cap and jitter stop synchronized retry storms.',
          },
          {
            id: 'ruby-machine-coding:4',
            type: 'select',
            question: 'What does this print?',
            code: `log = "GET /a 200\\nPOST /b 500\\nGET /c 500"
counts = Hash.new(0)
log.each_line { |line| counts[line.split.first] += 1 }
puts counts["POST"]`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'split.first takes each line method token, and the default-0 hash counts them; POST appears once.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-strings',
    title: 'Ruby Strings & text',
    description:
      'Ruby strings are mutable byte sequences tagged with an encoding, usually UTF-8.',
    color: '#ffc800',
    lessons: [
      {
        id: 'ruby-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'ruby-strings:1',
            type: 'assist',
            question: 'What does a Ruby String actually hold?',
            options: [
              { id: 'a', text: 'A sequence of UTF-16 code units' },
              { id: 'b', text: 'A mutable byte sequence plus an encoding object' },
              { id: 'c', text: 'An immutable Unicode scalar sequence' },
              { id: 'd', text: 'A linked list of characters' },
            ],
            correctOption: 'b',
            explanation:
              'The bytes are the storage and the encoding tells methods like `length` how to count them, so "é".length is 1 while "é".bytesize is 2 in UTF-8, and the string can be mutated in place.',
          },
          {
            id: 'ruby-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `s = "  error: disk full  "
puts s.strip.split(": ").map(&:upcase).join(" => ")`,
            options: [
              { id: 'a', text: 'ERROR => DISK FULL', mono: true },
              { id: 'b', text: 'error => disk full', mono: true },
              { id: 'c', text: '["ERROR", "DISK FULL"]', mono: true },
              { id: 'd', text: 'ERROR: DISK FULL', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`strip` trims the surrounding spaces, `split(": ")` makes two parts, `map(&:upcase)` uppercases each and `join(" => ")` glues them back.',
          },
          {
            id: 'ruby-strings:3',
            type: 'assist',
            question: 'What does `format("%05.1f|%-4s|", 3.14159, "ab")` return?',
            options: [
              { id: 'a', text: '003.1|ab  |', mono: true },
              { id: 'b', text: '3.14159|ab|', mono: true },
              { id: 'c', text: '003.14|  ab|', mono: true },
              { id: 'd', text: '3.1|ab|', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`%05.1f` rounds to one decimal and pads to width 5 with zeros, while `%-4s` left-justifies "ab" in width 4; `String#%` is the operator form of `format`.',
          },
          {
            id: 'ruby-strings:4',
            type: 'select',
            question: 'What does this print?',
            code: `a = "hello"
b = a
b << "!"
puts a`,
            options: [
              { id: 'a', text: 'hello', mono: true },
              { id: 'b', text: 'hello!', mono: true },
              { id: 'c', text: '!', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Assignment copies the reference, not the string, and `<<` mutates the shared object, so both names see "hello!"; use `dup` or `+` to get a new string.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruby-stdlib',
    title: 'Ruby Standard library',
    description:
      'Enumerable, Set, JSON, file I/O, regexes and the numeric helpers that ship with Ruby.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'ruby-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'ruby-collections-framework:1',
            type: 'assist',
            question:
              'Which Ruby collection maps arbitrary keys to values and preserves insertion order?',
            options: [
              { id: 'a', text: 'Array' },
              { id: 'b', text: 'Hash' },
              { id: 'c', text: 'Set' },
              { id: 'd', text: 'Range' },
            ],
            correctOption: 'b',
            explanation:
              'Hash is the dictionary and has kept insertion order since Ruby 1.9; Array is an ordered sequence, Set holds unique elements without values, and Range is an interval.',
          },
          {
            id: 'ruby-collections-framework:2',
            type: 'select',
            question: 'What is the average lookup cost of `s.include?(2)`?',
            code: `require "set"
s = Set.new([1, 2, 3])`,
            options: [
              { id: 'a', text: 'O(1) expected, O(n) worst case', mono: true },
              { id: 'b', text: 'O(n) always', mono: true },
              { id: 'c', text: 'O(log n)', mono: true },
              { id: 'd', text: 'O(n log n)', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Set stores unique elements in a hash table, so membership is a hash lookup: constant time on average, degrading to O(n) if many keys collide.',
          },
          {
            id: 'ruby-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `scores = { "bo" => 3, "ana" => 5, "cy" => 1 }
best = scores.max_by { |_, score| score }
p best`,
            options: [
              { id: 'a', text: '["ana", 5]', mono: true },
              { id: 'b', text: '["cy", 1]', mono: true },
              { id: 'c', text: '["bo", 3]', mono: true },
              { id: 'd', text: '5', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`max_by` compares the block values and returns the whole pair, which for a Hash is a two-element array, so ana with 5 wins.',
          },
          {
            id: 'ruby-collections-framework:4',
            type: 'assist',
            question: 'What is the classic bug in `Array.new(3, [])`?',
            options: [
              { id: 'a', text: 'It raises because [] is not a valid default' },
              {
                id: 'b',
                text: 'All three slots reference the same array, so pushing into one changes all three',
              },
              { id: 'c', text: 'It creates a frozen array' },
              { id: 'd', text: 'It creates an array of nils' },
            ],
            correctOption: 'b',
            explanation:
              'The default object is shared; `Array.new(3) { [] }` runs the block per slot, so each element gets its own array.',
          },
        ],
      },
      {
        id: 'ruby-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'ruby-stdlib-tour:1',
            type: 'assist',
            question: 'What does `(-7).divmod(3)` return?',
            options: [
              { id: 'a', text: '[-3, 2]', mono: true },
              { id: 'b', text: '[-2, -1]', mono: true },
              { id: 'c', text: '[2, -3]', mono: true },
              { id: 'd', text: '[-3, -1]', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'Ruby integer division floors, so -7 / 3 is -3 and the remainder is 2; C-style truncation would give -2 and -1.',
          },
          {
            id: 'ruby-stdlib-tour:2',
            type: 'select',
            question: 'What does this print?',
            code: `File.write("notes.txt", "a\\nb\\n")
lines = File.readlines("notes.txt", chomp: true)
p lines`,
            options: [
              { id: 'a', text: '["a\\n", "b\\n"]', mono: true },
              { id: 'b', text: '["a", "b"]', mono: true },
              { id: 'c', text: '"a\\nb\\n"', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '`readlines` returns one string per line and `chomp: true` strips the separators; `File.foreach` is the streaming alternative for large files.',
          },
          {
            id: 'ruby-stdlib-tour:3',
            type: 'select',
            question: 'What does this print?',
            code: `require "json"
data = JSON.parse('{"ok":true,"n":3}')
p data["n"] + 1`,
            options: [
              { id: 'a', text: '4', mono: true },
              { id: 'b', text: '"31"', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: 'An error, because the keys are symbols', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`JSON.parse` returns hashes with string keys, so data["n"] is the integer 3 and adding 1 prints 4; a symbol key would return nil.',
          },
          {
            id: 'ruby-stdlib-tour:4',
            type: 'assist',
            question: 'What does `"a1b22".scan(/\\d+/)` return?',
            options: [
              { id: 'a', text: '["1", "22"]', mono: true },
              { id: 'b', text: '[1, 22]', mono: true },
              { id: 'c', text: '"1 22"', mono: true },
              { id: 'd', text: 'nil', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '`scan` collects every match as a string, so the digit runs come back as ["1", "22"]; `gsub` would replace them instead.',
          },
        ],
      },
    ],
  },
];
