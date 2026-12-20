/**
 * CodeLingo: the PHP course.
 *
 * Eleven units follow the shared language roadmap. Most units hold one lesson
 * of four multiple-choice challenges; the basics unit also holds two deeper
 * fundamentals lessons. Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../../learn/codelingo';

export const PHP_UNITS: CodeLingoUnit[] = [
  {
    id: 'php-overview',
    title: 'PHP Overview',
    description: 'What the language is, where it runs and how it thinks.',
    color: '#58cc02',
    lessons: [
      {
        id: 'php-overview',
        title: 'What PHP is',
        challenges: [
          {
            id: 'php-overview:1',
            type: 'assist',
            question: 'Where does PHP code usually run?',
            options: [
              { id: 'a', text: 'Only in the browser, like JavaScript' },
              { id: 'b', text: 'On a web server (or the command line), executed per request' },
              { id: 'c', text: 'Only as a desktop GUI application' },
              { id: 'd', text: 'Inside the Java virtual machine' },
            ],
            correctOption: 'b',
            explanation:
              'PHP is server-side: a web server or PHP-FPM runs the script for each request and sends its output to the client. The same files also run from the command line.',
          },
          {
            id: 'php-overview:2',
            type: 'select',
            question: 'How is PHP typed?',
            options: [
              { id: 'a', text: 'Statically: every variable declares its type once' },
              { id: 'b', text: 'Dynamically: variables are names, and values carry their type' },
              { id: 'c', text: 'It has no types at all' },
              { id: 'd', text: 'Only strings can hold values' },
            ],
            correctOption: 'b',
            explanation:
              'A variable can hold an int and later a string. Optional declarations on parameters, returns and properties add checks, and declare(strict_types=1) makes those checks exact.',
          },
          {
            id: 'php-overview:3',
            type: 'select',
            question: 'What happens to a PHP script\'s memory when a web request ends?',
            options: [
              { id: 'a', text: 'It stays cached for the next request' },
              { id: 'b', text: 'It is shared by every worker process' },
              { id: 'c', text: 'It is discarded: each request starts with fresh memory' },
              { id: 'd', text: 'It is written to disk automatically' },
            ],
            correctOption: 'c',
            explanation:
              'PHP is share-nothing by default: globals and objects live for one request only. Sessions, databases and caches exist to carry state to the next one.',
          },
          {
            id: 'php-overview:4',
            type: 'assist',
            question: 'What makes PHP arrays distinctive?',
            options: [
              { id: 'a', text: 'They are fixed-size, like C arrays' },
              { id: 'b', text: 'They are ordered maps: one type serves as list, dictionary, stack and queue' },
              { id: 'c', text: 'They only accept integer keys' },
              { id: 'd', text: 'They cannot hold other arrays' },
            ],
            correctOption: 'b',
            explanation:
              'A PHP array is a hash table that remembers insertion order, with int or string keys. That is why array functions cover lists, maps and stacks alike.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-basics',
    title: 'PHP Syntax & fundamentals',
    description: 'Variables, loose versus strict comparison, truthiness, strings and null.',
    color: '#58cc02',
    lessons: [
      {
        id: 'php-basics',
        title: 'Syntax & fundamentals',
        challenges: [
          {
            id: 'php-basics:1',
            type: 'select',
            question: 'What does this output?',
            code: `$a = "5";
$b = 5;
var_dump($a == $b);
var_dump($a === $b);`,
            options: [
              { id: 'a', text: 'bool(true) bool(true)', mono: true },
              { id: 'b', text: 'bool(true) bool(false)', mono: true },
              { id: 'c', text: 'bool(false) bool(false)', mono: true },
              { id: 'd', text: 'bool(false) bool(true)', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '== compares after juggling types, so "5" equals 5; === also checks type, so a string never matches an int.',
          },
          {
            id: 'php-basics:2',
            type: 'assist',
            question: 'Which PHP value is falsy in a boolean context?',
            options: [
              { id: 'a', text: '"0"', mono: true },
              { id: 'b', text: '"false"', mono: true },
              { id: 'c', text: '" "', mono: true },
              { id: 'd', text: '1', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'The string "0" is falsy, while non-empty strings such as "false" and " " are truthy.',
          },
          {
            id: 'php-basics:3',
            type: 'select',
            question: 'What does this print?',
            code: `$name = null;
$display = $name ?? "guest";
echo $display;`,
            options: [
              { id: 'a', text: 'Nothing', mono: true },
              { id: 'b', text: 'null', mono: true },
              { id: 'c', text: '$name', mono: true },
              { id: 'd', text: 'guest', mono: true },
            ],
            correctOption: 'd',
            explanation:
              '?? returns the right operand when the left is null or undefined, so the fallback prints.',
          },
          {
            id: 'php-basics:4',
            type: 'assist',
            question: 'What does `declare(strict_types=1);` change in PHP?',
            options: [
              { id: 'a', text: 'It makes every variable statically typed' },
              { id: 'b', text: 'It disables type juggling for ==' },
              {
                id: 'c',
                text: 'It makes function calls enforce declared parameter and return types without coercion',
              },
              { id: 'd', text: 'It requires all classes to be final' },
            ],
            correctOption: 'c',
            explanation:
              'strict_types is per file and affects calls to functions with type declarations; it does not change == or variables.',
          },
        ],
      },
      {
        id: 'php-fundamentals-scope',
        title: 'Functions & scope',
        challenges: [
          {
            id: 'php-fundamentals-scope:1',
            type: 'select',
            question: 'What does this print?',
            code: `$count = 1;
function bump() {
    $count++;
}
bump();
echo $count;`,
            options: [
              { id: 'a', text: '2', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: 'A fatal error', mono: true },
            ],
            correctOption: 'b',
            explanation:
              '$count inside the function is a fresh local variable; the outer one is untouched. Passing it in or declaring global $count would change that.',
          },
          {
            id: 'php-fundamentals-scope:2',
            type: 'assist',
            question: 'Inside a function, which line gives you access to the global $total?',
            options: [
              { id: 'a', text: 'global $total;', mono: true },
              { id: 'b', text: 'use $total;', mono: true },
              { id: 'c', text: 'static $total;', mono: true },
              { id: 'd', text: 'extern $total;', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'global binds the local name to the global variable, and $GLOBALS["total"] works too. A parameter is usually cleaner than reaching for a global.',
          },
          {
            id: 'php-fundamentals-scope:3',
            type: 'select',
            question: 'What does this print?',
            code: `function counter(): int {
    static $n = 0;
    return ++$n;
}
counter();
echo counter();`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '0', mono: true },
              { id: 'd', text: 'A fatal error', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'static keeps $n between calls: the first call makes it 1, the second 2. Without static it would reset to 0 each time and print 1.',
          },
          {
            id: 'php-fundamentals-scope:4',
            type: 'assist',
            question: 'A variable is first assigned inside an if block. Where does it exist afterwards?',
            options: [
              { id: 'a', text: 'Only inside the if block' },
              { id: 'b', text: 'For the rest of the function or file: PHP has no block scope' },
              { id: 'c', text: 'Nowhere: the if block creates a new scope' },
              { id: 'd', text: 'Only inside the condition' },
            ],
            correctOption: 'b',
            explanation:
              'Unlike let in JavaScript, a PHP variable is scoped to the function (or the global file), so it survives the if and can leak an old value into later code.',
          },
        ],
      },
      {
        id: 'php-fundamentals-type-juggling',
        title: 'Type juggling',
        challenges: [
          {
            id: 'php-fundamentals-type-juggling:1',
            type: 'select',
            question: 'What does this print?',
            code: `var_dump(100 == "1e2");`,
            options: [
              { id: 'a', text: 'bool(true)', mono: true },
              { id: 'b', text: 'bool(false)', mono: true },
              { id: 'c', text: 'A TypeError', mono: true },
              { id: 'd', text: 'string(3) "100"', mono: true },
            ],
            correctOption: 'a',
            explanation:
              '"1e2" is a numeric string in scientific notation, so == compares numbers: 100 equals 100.0.',
          },
          {
            id: 'php-fundamentals-type-juggling:2',
            type: 'assist',
            question: 'What does this print?',
            code: `echo "5" + "3";`,
            options: [
              { id: 'a', text: '53', mono: true },
              { id: 'b', text: '8', mono: true },
              { id: 'c', text: '5', mono: true },
              { id: 'd', text: 'A TypeError', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Arithmetic converts numeric strings to numbers, so this adds 5 and 3. The dot operator concatenates instead: "5" . "3" is "53".',
          },
          {
            id: 'php-fundamentals-type-juggling:3',
            type: 'select',
            question: 'What does this print?',
            code: `var_dump(null == false, null === false);`,
            options: [
              { id: 'a', text: 'bool(true) bool(true)', mono: true },
              { id: 'b', text: 'bool(true) bool(false)', mono: true },
              { id: 'c', text: 'bool(false) bool(false)', mono: true },
              { id: 'd', text: 'bool(false) bool(true)', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'Loose == treats null and false as equal empty values; === also compares types, and null is not a bool.',
          },
          {
            id: 'php-fundamentals-type-juggling:4',
            type: 'assist',
            question: 'What does (int) "12abc" produce?',
            options: [
              { id: 'a', text: '12', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'A TypeError', mono: true },
              { id: 'd', text: '"12abc"', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'A cast reads the leading number and ignores the rest, giving 12. is_numeric("12abc") is false because the whole string is not numeric.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-types',
    title: 'PHP Types & Access',
    description: 'Scalar versus compound types, 64-bit limits and property visibility.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'php-primitive-types',
        title: 'Primitive types & limits',
        challenges: [
          {
            id: 'php-primitive-types:1',
            type: 'assist',
            question: 'Which of these is NOT a scalar type in PHP?',
            options: [
              { id: 'a', text: 'bool', mono: true },
              { id: 'b', text: 'int', mono: true },
              { id: 'c', text: 'float', mono: true },
              { id: 'd', text: 'array', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Scalars are bool, int, float and string. array and object are compound; null and resource are special.',
          },
          {
            id: 'php-primitive-types:2',
            type: 'select',
            question: 'What is PHP_INT_MAX on a 64-bit build?',
            options: [
              { id: 'a', text: '2^31 - 1' },
              { id: 'b', text: '2^63 - 1' },
              { id: 'c', text: '2^64 - 1' },
              { id: 'd', text: 'PHP has no limit' },
            ],
            correctOption: 'b',
            explanation:
              'int is a platform-sized signed integer: 64-bit on 64-bit builds, 9223372036854775807 max.',
          },
          {
            id: 'php-primitive-types:3',
            type: 'select',
            question: 'What does PHP_INT_MAX + 1 produce?',
            options: [
              { id: 'a', text: 'An int wrapping to the minimum' },
              { id: 'b', text: 'A float' },
              { id: 'c', text: 'A TypeError' },
              { id: 'd', text: 'A string' },
            ],
            correctOption: 'b',
            explanation:
              'Integer overflow converts to float, losing precision. bcmath or GMP stay exact beyond the int range.',
          },
          {
            id: 'php-primitive-types:4',
            type: 'assist',
            question: 'What does declare(strict_types=1) change?',
            options: [
              { id: 'a', text: 'Nothing' },
              { id: 'b', text: 'Argument and return type coercion becomes strict' },
              { id: 'c', text: 'It disables all types' },
              { id: 'd', text: 'It makes properties readonly' },
            ],
            correctOption: 'b',
            explanation:
              'Without it, "5" is coerced to int for an int parameter; with it, a TypeError is thrown. It applies per file.',
          },
        ],
      },
      {
        id: 'php-access-modifiers',
        title: 'Access modifiers',
        challenges: [
          {
            id: 'php-access-modifiers:1',
            type: 'select',
            question: 'What is the default visibility of a method with no modifier?',
            options: [
              { id: 'a', text: 'private' },
              { id: 'b', text: 'protected' },
              { id: 'c', text: 'public' },
              { id: 'd', text: 'internal' },
            ],
            correctOption: 'c',
            explanation:
              'Methods default to public; properties must be declared, and they also default to public.',
          },
          {
            id: 'php-access-modifiers:2',
            type: 'assist',
            question: 'What does protected allow?',
            options: [
              { id: 'a', text: 'Anyone' },
              { id: 'b', text: 'The class and its subclasses, not outside code' },
              { id: 'c', text: 'Only the same file' },
              { id: 'd', text: 'Only the same namespace' },
            ],
            correctOption: 'b',
            explanation:
              'protected is visible inside the class, its subclasses and its parents; private stops at the declaring class.',
          },
          {
            id: 'php-access-modifiers:3',
            type: 'select',
            question: 'What does readonly (PHP 8.1) on a property do?',
            options: [
              { id: 'a', text: 'Makes it static' },
              { id: 'b', text: 'Allows one initialization, then no reassignment' },
              { id: 'c', text: 'Makes it private' },
              { id: 'd', text: 'Makes it a constant' },
            ],
            correctOption: 'b',
            explanation:
              'A readonly property can be set once (from the declaring scope) and then throws on further writes.',
          },
          {
            id: 'php-access-modifiers:4',
            type: 'assist',
            question: 'How does private differ from protected?',
            options: [
              { id: 'a', text: 'Private is visible in subclasses' },
              { id: 'b', text: 'Private is not visible in subclasses' },
              { id: 'c', text: 'They are the same' },
              { id: 'd', text: 'Private is visible everywhere' },
            ],
            correctOption: 'b',
            explanation:
              'Subclasses can use protected members but not private ones of the parent (they can declare their own private member of the same name).',
          },
        ],
      },
    ],
  },
  {
    id: 'php-control',
    title: 'PHP Control flow & functions',
    description: 'Conditionals, loops, functions, variadics, recursion and exceptions.',
    color: '#1cb0f6',
    lessons: [
      {
        id: 'php-control',
        title: 'Control flow & functions',
        challenges: [
          {
            id: 'php-control:1',
            type: 'select',
            question: 'What does this print?',
            code: `foreach ([1, 2, 3, 4] as $n) {
    if ($n % 2 === 0) continue;
    echo $n;
}`,
            options: [
              { id: 'a', text: '1234', mono: true },
              { id: 'b', text: '24', mono: true },
              { id: 'c', text: '13', mono: true },
              { id: 'd', text: '134', mono: true },
            ],
            correctOption: 'c',
            explanation: 'continue skips the even iterations, so only 1 and 3 are echoed.',
          },
          {
            id: 'php-control:2',
            type: 'assist',
            question: 'What makes a PHP function parameter passed by reference?',
            options: [
              { id: 'a', text: 'Prefixing it with &', mono: true },
              { id: 'b', text: 'Prefixing it with ...', mono: true },
              { id: 'c', text: 'Declaring it readonly', mono: true },
              { id: 'd', text: 'Giving it a default value' },
            ],
            correctOption: 'a',
            explanation:
              'The & sigil makes the callee share the caller variable, so assignments inside the function are visible outside.',
          },
          {
            id: 'php-control:3',
            type: 'select',
            question: 'What does this print?',
            code: `function sum(int ...$nums): int {
    return array_sum($nums);
}
echo sum(1, 2, 3);`,
            options: [
              { id: 'a', text: '3', mono: true },
              { id: 'b', text: '123', mono: true },
              { id: 'c', text: 'A TypeError because sum expects one array', mono: true },
              { id: 'd', text: '6', mono: true },
            ],
            correctOption: 'd',
            explanation: '...$nums packs the arguments into an array, and array_sum adds its elements.',
          },
          {
            id: 'php-control:4',
            type: 'assist',
            question: 'Which statement about PHP errors and exceptions is correct?',
            options: [
              { id: 'a', text: 'Only Exception can be caught' },
              { id: 'b', text: 'Throwable is the shared base type of Exception and Error' },
              { id: 'c', text: 'finally is skipped when the try block returns' },
              { id: 'd', text: 'A catch block without a type catches Errors' },
            ],
            correctOption: 'b',
            explanation:
              'Both Exception and Error implement Throwable, and finally still runs when the try block returns or throws.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-collections',
    title: 'PHP Collections & data',
    description: 'Arrays as ordered maps, stacks, sorting and counting.',
    color: '#ce82ff',
    lessons: [
      {
        id: 'php-collections',
        title: 'Collections & data',
        challenges: [
          {
            id: 'php-collections:1',
            type: 'assist',
            question: 'What is a PHP array underneath?',
            options: [
              { id: 'a', text: 'A fixed-size C array' },
              { id: 'b', text: 'A linked list of values' },
              { id: 'c', text: 'An ordered map of key => value pairs' },
              { id: 'd', text: 'A binary search tree' },
            ],
            correctOption: 'c',
            explanation:
              'PHP arrays are hash tables that preserve insertion order, so the same type serves as a list, map, stack or queue.',
          },
          {
            id: 'php-collections:2',
            type: 'select',
            question: 'What does this print?',
            code: `$stack = [];
array_push($stack, 1);
array_push($stack, 2);
echo array_pop($stack);`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: 'Array', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'Push appends to the end and pop removes the last element, so the 2 comes back first.',
          },
          {
            id: 'php-collections:3',
            type: 'select',
            question: 'What does this print?',
            code: `$users = [
    ["name" => "Ada", "age" => 36],
    ["name" => "Linus", "age" => 54],
];
usort($users, fn($a, $b) => $a["age"] <=> $b["age"]);
echo $users[0]["name"];`,
            options: [
              { id: 'a', text: 'Ada', mono: true },
              { id: 'b', text: 'Linus', mono: true },
              { id: 'c', text: '36', mono: true },
              { id: 'd', text: '54', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'usort reorders the array by the comparator; ages ascending puts Ada (36) first.',
          },
          {
            id: 'php-collections:4',
            type: 'assist',
            question:
              'You have a list of words and want how many times each distinct word occurs. Which function does that directly?',
            options: [
              { id: 'a', text: 'array_sum', mono: true },
              { id: 'b', text: 'array_count_values', mono: true },
              { id: 'c', text: 'array_flip', mono: true },
              { id: 'd', text: 'array_chunk', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'array_count_values returns value => count; array_flip swaps keys and values and would lose duplicates.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-oop',
    title: 'PHP OOP & paradigms',
    description: 'Classes, interfaces, traits, visibility and late static binding.',
    color: '#ff9600',
    lessons: [
      {
        id: 'php-oop',
        title: 'OOP & paradigms',
        challenges: [
          {
            id: 'php-oop:1',
            type: 'assist',
            question: 'What does a PHP trait provide?',
            options: [
              { id: 'a', text: 'A value type with methods' },
              {
                id: 'b',
                text: 'Horizontal reuse of method implementations across unrelated classes',
              },
              { id: 'c', text: 'Multiple inheritance of constructors' },
              { id: 'd', text: 'A namespace for global functions' },
            ],
            correctOption: 'b',
            explanation:
              'Traits are copied into the using class; they are not types and cannot be instantiated, unlike interfaces.',
          },
          {
            id: 'php-oop:2',
            type: 'select',
            question: 'Which statement is true?',
            code: `interface Shape { public function area(): float; }
abstract class Base implements Shape {
    abstract public function area(): float;
}
class Square extends Base {
    public function __construct(private float $side) {}
    public function area(): float { return $this->side ** 2; }
}`,
            options: [
              {
                id: 'a',
                text: 'Square must implement area, and doing so satisfies Shape through Base',
              },
              { id: 'b', text: 'Base can be instantiated directly' },
              { id: 'c', text: 'Square no longer implements Shape' },
              { id: 'd', text: 'Base must be a trait to declare an abstract method' },
            ],
            correctOption: 'a',
            explanation:
              'An abstract method is left to subclasses; Base passes the Shape contract down and Square fulfils it.',
          },
          {
            id: 'php-oop:3',
            type: 'assist',
            question: 'In PHP, how do `self` and `static` differ inside a class?',
            options: [
              { id: 'a', text: 'They are identical' },
              { id: 'b', text: 'self is only for properties, static only for methods' },
              {
                id: 'c',
                text: 'self resolves to the class where the code is defined, while static uses late static binding to the runtime class',
              },
              { id: 'd', text: 'static works only in traits' },
            ],
            correctOption: 'c',
            explanation:
              'In an inherited method, static:: refers to the called subclass while self:: stays with the declaring class.',
          },
          {
            id: 'php-oop:4',
            type: 'select',
            question: 'What does this print?',
            code: `final class Counter {
    private int $count = 0;
    public function increment(): int { return ++$this->count; }
}
$c = new Counter();
$c->increment();
echo $c->increment();`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '0', mono: true },
              { id: 'c', text: 'An error, because $count is private', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'private keeps the counter internal but methods can change it; two increments leave 2. final only blocks subclassing.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-functional',
    title: 'PHP Functional programming',
    description: 'Closures, arrow functions, array functions and composition.',
    color: '#ff4b4b',
    lessons: [
      {
        id: 'php-functional',
        title: 'Functional programming',
        challenges: [
          {
            id: 'php-functional:1',
            type: 'select',
            question: 'What does this print?',
            code: `$nums = [1, 2, 3, 4];
$evens = array_filter($nums, fn($n) => $n % 2 === 0);
echo implode(",", array_map(fn($n) => $n * 2, $evens));`,
            options: [
              { id: 'a', text: '2,4,6,8', mono: true },
              { id: 'b', text: '2,4', mono: true },
              { id: 'c', text: '4,8', mono: true },
              { id: 'd', text: '1,3', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'filter keeps 2 and 4, then map doubles them to 4 and 8 before implode joins them.',
          },
          {
            id: 'php-functional:2',
            type: 'assist',
            question: 'What does the `use` clause on a classic PHP closure do?',
            options: [
              {
                id: 'a',
                text: 'Captures variables from the enclosing scope by value, or by reference with &',
              },
              { id: 'b', text: 'Imports a namespace' },
              { id: 'c', text: 'Invokes the closure immediately' },
              { id: 'd', text: 'Makes the closure static' },
            ],
            correctOption: 'a',
            explanation:
              'Arrow functions capture automatically, but a function closure only sees outer variables listed in use.',
          },
          {
            id: 'php-functional:3',
            type: 'assist',
            question: 'Which PHP function folds an array into one value with a callback?',
            options: [
              { id: 'a', text: 'array_map', mono: true },
              { id: 'b', text: 'array_walk', mono: true },
              { id: 'c', text: 'array_merge', mono: true },
              { id: 'd', text: 'array_reduce', mono: true },
            ],
            correctOption: 'd',
            explanation:
              'array_reduce passes the accumulator and each element to the callback; map transforms and merge concatenates.',
          },
          {
            id: 'php-functional:4',
            type: 'select',
            question: 'What does this print?',
            code: `$make = fn(int $n) => fn(int $x) => $x + $n;
$add10 = $make(10);
echo $add10(5);`,
            options: [
              { id: 'a', text: '5', mono: true },
              { id: 'b', text: '15', mono: true },
              { id: 'c', text: '10', mono: true },
              { id: 'd', text: 'A TypeError because the inner function is not callable', mono: true },
            ],
            correctOption: 'b',
            explanation:
              'The outer arrow function returns a closure capturing $n = 10, and the inner call adds 5 to it.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-concurrency',
    title: 'PHP Concurrency & pub/sub',
    description: 'The request lifecycle, event loops, fibers, queues and pub-sub.',
    color: '#2b70c9',
    lessons: [
      {
        id: 'php-concurrency',
        title: 'Concurrency & pub/sub',
        challenges: [
          {
            id: 'php-concurrency:1',
            type: 'assist',
            question: 'How does a typical PHP web request handle concurrency?',
            options: [
              { id: 'a', text: 'One process runs many requests in parallel threads sharing memory' },
              { id: 'b', text: 'PHP shares memory between requests' },
              { id: 'c', text: 'Requests queue behind a single global lock in one process' },
              {
                id: 'd',
                text: 'The server or FPM pool runs many independent worker processes, each handling one request at a time',
              },
            ],
            correctOption: 'd',
            explanation:
              'PHP is share-nothing by default: each request owns its memory, and concurrency comes from running many workers.',
          },
          {
            id: 'php-concurrency:2',
            type: 'select',
            question: 'What does this print?',
            code: `$fiber = new Fiber(function () { print "fiber"; });
$fiber->start();
print "main";`,
            options: [
              { id: 'a', text: 'fibermain', mono: true },
              { id: 'b', text: 'mainfiber', mono: true },
              { id: 'c', text: 'fiber', mono: true },
              { id: 'd', text: 'main', mono: true },
            ],
            correctOption: 'a',
            explanation:
              'A fiber runs cooperatively: start() executes it immediately on the same thread, and control returns to the caller when it finishes or suspends.',
          },
          {
            id: 'php-concurrency:3',
            type: 'select',
            question: 'What does this print?',
            code: `$queue = new SplQueue();
$queue->enqueue("job-1");
$queue->enqueue("job-2");
echo $queue->dequeue();`,
            options: [
              { id: 'a', text: 'job-2', mono: true },
              { id: 'b', text: 'job-1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: 'Nothing, because dequeue is not a method', mono: true },
            ],
            correctOption: 'b',
            explanation: 'SplQueue is FIFO: enqueue appends and dequeue removes the oldest item.',
          },
          {
            id: 'php-concurrency:4',
            type: 'assist',
            question: 'In a single-threaded PHP event loop (for example ReactPHP), what must you avoid?',
            options: [
              { id: 'a', text: 'Registering callbacks' },
              { id: 'b', text: 'Using promises' },
              { id: 'c', text: 'Blocking calls such as sleep() or synchronous I/O' },
              { id: 'd', text: 'Keeping state in objects' },
            ],
            correctOption: 'c',
            explanation:
              'A blocking call freezes the loop and every pending callback; hand slow work to child processes or queues.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-machine-coding',
    title: 'PHP Machine coding',
    description: 'Choosing structures for caches, rate limits, backoff and log parsing.',
    color: '#00cd9c',
    lessons: [
      {
        id: 'php-machine-coding',
        title: 'Machine coding',
        challenges: [
          {
            id: 'php-machine-coding:1',
            type: 'assist',
            question: 'You build an LRU cache in PHP. Which approach gives average O(1) get and put?',
            options: [
              { id: 'a', text: 'Two parallel arrays scanned linearly' },
              { id: 'b', text: 'A sorted array with binary search' },
              { id: 'c', text: 'An associative array plus a doubly linked list of keys' },
              { id: 'd', text: 'array_unique on every write' },
            ],
            correctOption: 'c',
            explanation:
              'The map finds entries in O(1) while the list tracks recency and drops the least recently used tail.',
          },
          {
            id: 'php-machine-coding:2',
            type: 'select',
            question: 'What algorithm does this implement?',
            code: `function allow(array &$hits, string $ip, int $limit, int $window): bool {
    $now = time();
    $recent = array_filter($hits[$ip] ?? [], fn($t) => $t > $now - $window);
    if (count($recent) >= $limit) return false;
    $hits[$ip] = [...array_values($recent), $now];
    return true;
}`,
            options: [
              { id: 'a', text: 'Sliding-window rate limiting' },
              { id: 'b', text: 'Token bucket' },
              { id: 'c', text: 'Fixed-window counter' },
              { id: 'd', text: 'Exponential backoff' },
            ],
            correctOption: 'a',
            explanation:
              'Old timestamps drop out before counting, so the limit applies to any rolling window rather than a calendar bucket.',
          },
          {
            id: 'php-machine-coding:3',
            type: 'assist',
            question: 'What is the usual shape of retry with exponential backoff in PHP?',
            options: [
              { id: 'a', text: 'while (true) with no delay' },
              {
                id: 'b',
                text: 'sleep(base * 2 ** $attempt) between attempts, capped and with jitter',
              },
              { id: 'c', text: 'Sorting the errors before retrying' },
              { id: 'd', text: 'Recursion without a base case' },
            ],
            correctOption: 'b',
            explanation:
              'Doubling the delay gives the failing service room to recover; a cap and jitter prevent synchronized retry storms.',
          },
          {
            id: 'php-machine-coding:4',
            type: 'select',
            question: 'What does this print?',
            code: `$log = "h1 GET /a 200\\nh2 POST /b 500\\nh1 GET /c 500";
preg_match_all('/^(\\S+) .* (\\d{3})$/m', $log, $m);
$counts = array_count_values($m[1]);
echo $counts["h1"];`,
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '500', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: '3', mono: true },
            ],
            correctOption: 'c',
            explanation:
              'The regex captures the first token of each line, and h1 appears on two lines regardless of status.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-strings',
    title: 'PHP Strings & text',
    description: 'PHP strings are mutable byte sequences, so length, indexing and UTF-8 handling all happen at the byte level.',
    color: '#ffc800',
    lessons: [
      {
        id: 'php-strings',
        title: 'String manipulation',
        challenges: [
          {
            id: 'php-strings:1',
            type: 'assist',
            question: 'PHP strings are mutable byte sequences. For a UTF-8 encoded é, what does strlen("é") return?',
            options: [
              { id: 'a', text: '1', mono: true },
              { id: 'b', text: '2', mono: true },
              { id: 'c', text: '3', mono: true },
              { id: 'd', text: 'It depends on the locale', mono: true },
            ],
            correctOption: 'b',
            explanation: 'é is U+00E9, encoded as two UTF-8 bytes (0xC3 0xA9), and core string functions count bytes; mb_strlen("é", "UTF-8") would return 1. Bytes are mutable too: $s[0] = "X" changes the string in place.',
          },
          {
            id: 'php-strings:2',
            type: 'select',
            question: 'What does this print?',
            code: `$csv = " ada, linus , grace ";
echo implode("|", array_map("trim", explode(",", trim($csv))));`,
            options: [
              { id: 'a', text: 'ada|linus|grace', mono: true },
              { id: 'b', text: 'ada,linus,grace', mono: true },
              { id: 'c', text: ' ada| linus | grace ', mono: true },
              { id: 'd', text: 'Array', mono: true },
            ],
            correctOption: 'a',
            explanation: 'trim removes the outer spaces, explode splits on commas, array_map applies trim to each piece, and implode joins them with a pipe.',
          },
          {
            id: 'php-strings:3',
            type: 'select',
            question: 'What does this print?',
            code: `printf("%s has %03d points", "Ada", 7);`,
            options: [
              { id: 'a', text: 'Ada has 007 points', mono: true },
              { id: 'b', text: 'Ada has 7 points', mono: true },
              { id: 'c', text: 'Ada has 07 points', mono: true },
              { id: 'd', text: 'Ada has 7.000 points', mono: true },
            ],
            correctOption: 'a',
            explanation: '%s inserts the string and %03d pads the integer to width 3 with leading zeros, so 7 becomes 007.',
          },
          {
            id: 'php-strings:4',
            type: 'assist',
            question: 'Why is if (strpos($haystack, $needle)) a bug even when $needle is present?',
            options: [
              { id: 'a', text: 'strpos returns the byte offset, and 0 (a match at the start) is falsy; compare with !== false' },
              { id: 'b', text: 'strpos throws when the needle is missing' },
              { id: 'c', text: 'strpos only works on arrays' },
              { id: 'd', text: 'strpos returns a string' },
            ],
            correctOption: 'a',
            explanation: 'A match at position 0 returns 0, which if treats as false, while a miss returns false; testing !== false tells the two apart.',
          },
        ],
      },
    ],
  },
  {
    id: 'php-stdlib',
    title: 'PHP Standard library',
    description: 'Ordered-map arrays, SPL data structures and the array, JSON, math, regex and file helpers that ship with PHP.',
    color: '#ff86d0',
    lessons: [
      {
        id: 'php-collections-framework',
        title: 'Collections framework',
        challenges: [
          {
            id: 'php-collections-framework:1',
            type: 'assist',
            question: 'You need a FIFO queue with O(1) enqueue and dequeue. Which PHP structure should you pick?',
            options: [
              { id: 'a', text: 'An array with array_push and array_shift' },
              { id: 'b', text: 'SplQueue' },
              { id: 'c', text: 'SplStack' },
              { id: 'd', text: 'An array sorted after every insert' },
            ],
            correctOption: 'b',
            explanation: 'array_shift reindexes the remaining elements (O(n)), while SplQueue is a linked structure with O(1) enqueue/dequeue; SplStack is LIFO, not FIFO.',
          },
          {
            id: 'php-collections-framework:2',
            type: 'assist',
            question: 'PHP arrays are hash tables. What are the average costs of $array[$key] lookup and array_shift($array)?',
            options: [
              { id: 'a', text: 'O(1) lookup, O(n) shift' },
              { id: 'b', text: 'O(n) lookup, O(1) shift' },
              { id: 'c', text: 'O(log n) for both' },
              { id: 'd', text: 'O(1) for both' },
            ],
            correctOption: 'a',
            explanation: 'Hash lookup is average O(1) (worst O(n) with collisions), but array_shift removes the first element and reindexes numeric keys, moving every remaining element.',
          },
          {
            id: 'php-collections-framework:3',
            type: 'select',
            question: 'What does this print?',
            code: `$counts = ["b" => 2, "a" => 5, "c" => 1];
arsort($counts);
echo implode(",", array_keys($counts));`,
            options: [
              { id: 'a', text: 'a,b,c', mono: true },
              { id: 'b', text: 'b,a,c', mono: true },
              { id: 'c', text: 'c,b,a', mono: true },
              { id: 'd', text: '2,5,1', mono: true },
            ],
            correctOption: 'a',
            explanation: 'arsort orders by value descending while keeping key association (a=5, b=2, c=1), and array_keys then yields a,b,c.',
          },
          {
            id: 'php-collections-framework:4',
            type: 'select',
            question: 'What does this print?',
            code: `$a = ["x" => null];
echo json_encode([isset($a["x"]), array_key_exists("x", $a)]);`,
            options: [
              { id: 'a', text: '[false,true]', mono: true },
              { id: 'b', text: '[true,true]', mono: true },
              { id: 'c', text: '[false,false]', mono: true },
              { id: 'd', text: '{"x":null}', mono: true },
            ],
            correctOption: 'a',
            explanation: 'isset returns false for a key whose value is null, while array_key_exists only checks that the key is present, so the pair encodes as [false,true].',
          },
        ],
      },
      {
        id: 'php-stdlib-tour',
        title: 'Built-in libraries',
        challenges: [
          {
            id: 'php-stdlib-tour:1',
            type: 'select',
            question: 'What does this print?',
            code: `echo number_format(1234.567, 2), " ", intdiv(7, 2);`,
            options: [
              { id: 'a', text: '1,234.57 3', mono: true },
              { id: 'b', text: '1.234,57 3', mono: true },
              { id: 'c', text: '1234.57 3', mono: true },
              { id: 'd', text: '1,234.57 3.5', mono: true },
            ],
            correctOption: 'a',
            explanation: 'number_format rounds to two decimals and groups thousands with the default comma and dot separators, while intdiv returns the integer quotient 3.',
          },
          {
            id: 'php-stdlib-tour:2',
            type: 'assist',
            question: 'Which call reads an entire file into a string in one step?',
            options: [
              { id: 'a', text: 'file_get_contents("data.txt")', mono: true },
              { id: 'b', text: 'file("data.txt")', mono: true },
              { id: 'c', text: 'fopen("data.txt", "r")', mono: true },
              { id: 'd', text: 'readline("data.txt")', mono: true },
            ],
            correctOption: 'a',
            explanation: 'file_get_contents returns the whole file as a string; file returns an array of lines, fopen returns a handle you must read and close, and readline reads stdin.',
          },
          {
            id: 'php-stdlib-tour:3',
            type: 'assist',
            question: 'By default json_decode returns stdClass objects. What does json_decode($json, true) return instead?',
            options: [
              { id: 'a', text: 'Associative arrays' },
              { id: 'b', text: 'It throws on invalid JSON' },
              { id: 'c', text: 'Raw JSON strings' },
              { id: 'd', text: 'A SplFixedArray' },
            ],
            correctOption: 'a',
            explanation: 'The second argument switches objects to associative arrays, so $data["name"] works; error handling is a separate flag, JSON_THROW_ON_ERROR.',
          },
          {
            id: 'php-stdlib-tour:4',
            type: 'select',
            question: 'What does this print?',
            code: `$text = "order 12, refund 7";
preg_match_all('/\\d+/', $text, $m);
echo array_sum($m[0]);`,
            options: [
              { id: 'a', text: '19', mono: true },
              { id: 'b', text: '127', mono: true },
              { id: 'c', text: '12', mono: true },
              { id: 'd', text: '2', mono: true },
            ],
            correctOption: 'a',
            explanation: 'preg_match_all fills $m[0] with the matches "12" and "7", and array_sum adds them numerically to 19.',
          },
        ],
      },
    ],
  },
];
