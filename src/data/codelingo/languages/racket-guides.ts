/**
 * Curated lesson guides for the Racket CodeLingo track, keyed by lesson id.
 *
 * A guide opens its lesson as a run of short cards: an overview card, then one
 * card per concept in plain language with a small sample. The lesson's
 * multiple-choice exercises then check them. Content is static and
 * client-side, like the exercises themselves.
 */
import type { CodeLingoGuide } from '../../../learn/codelingo';

export const RACKET_GUIDES: Record<string, CodeLingoGuide> = {
  'racket-overview': [
    {
      title: 'In this lesson',
      body: `This lesson introduces Racket as a language before the exercises start: what kind of language it is and the ideas the rest of the course builds on.`,
    },
    {
      title: 'A Lisp dialect',
      body: `Racket descends from Scheme, a Lisp dialect. Its syntax is uniform: code and data are both parenthesized lists, so a form is just a list whose first element is the operator.`,
      code: `(+ 1 2)    ; a form: operator first
'(+ 1 2)   ; the same text as data`,
    },
    {
      title: 'One language, many hosts',
      body: `Racket runs from the \`racket\` command line, in the DrRacket IDE, embedded in other programs and on web servers. The language core is the same everywhere; the host decides which libraries are available.`,
      code: `#lang racket
(displayln "hello")   ; runs anywhere Racket is installed`,
    },
    {
      title: 'Types live on values',
      body: `Racket is dynamically typed: a value carries its type, and a variable is only a name for a value. A function accepts any argument until an operation fails on it, and Typed Racket can add static checking to chosen modules.`,
      code: `(define x 1)
(set! x "one")    ; fine: x is only a name
(string-length 5) ; runtime error: expects a string`,
    },
    {
      title: 'Compiled to bytecode, garbage collected',
      body: `Racket programs are compiled to bytecode for a virtual machine - the \`racket\` executable - and hot code is JIT-compiled to machine code. A garbage collector reclaims memory automatically: pairs, vectors and closures disappear once nothing references them.`,
      code: `(make-vector 1000000 0)   ; collected when unreachable`,
    },
    {
      title: 'Macros build syntax',
      body: `A macro is a procedure that runs at compile time: it receives unevaluated code and returns new code. That is how forms like \`let\`, \`match\` and whole \`#lang\` languages are defined.`,
      code: `(define-syntax-rule (swap! a b)
  (let ([tmp a]) (set! a b) (set! b tmp)))`,
    },
  ],
  'racket-basics': [
    {
      title: 'In this lesson',
      body: `These cards cover the small set of rules that explain most Racket output, so you can predict what an expression evaluates to instead of guessing.`,
    },
    {
      title: 'The function comes first',
      body: `Racket uses prefix notation: \`(f x y)\` calls \`f\` with \`x\` and \`y\`, and the operator is always the first element of the list. There are no infix operators: \`(+ 1 2)\` is how you write 1 + 2.`,
      code: `(+ 1 2)     ; 3
(* 2 3 4)   ; 24
(- 10 3)    ; 7`,
    },
    {
      title: 'Everything is an expression',
      body: `Every form returns a value, including \`if\` and \`define\`. A program is just nested expressions, which is why a call can appear anywhere a value is expected.`,
      code: `(if (> 3 2) 'yes 'no)   ; 'yes
(define x 5)            ; returns void`,
    },
    {
      title: 'define binds names',
      body: `\`define\` gives a value a name, and the name can then be used anywhere the value could. Defining a function is the same form with a parenthesized name and parameters.`,
      code: `(define pi 3.14)
(define (area r) (* pi r r))
(area 2)   ; 12.56`,
    },
    {
      title: 'Only #f is false',
      body: `Every value except \`#f\` counts as true in a condition - including \`0\`, \`""\` and the empty list \`'()\`. There is no separate null-like falsy value.`,
      code: `(if 0 'truthy 'falsy)    ; truthy
(if '() 'truthy 'falsy)   ; truthy
(if #f 'truthy 'falsy)    ; falsy`,
    },
    {
      title: 'quote turns code into data',
      body: `\`'foo\` is shorthand for \`(quote foo)\`: it suppresses evaluation, so you get the symbol itself. Without the quote, Racket would look up a binding named \`foo\`.`,
      code: `'foo            ; the symbol foo
(quote (1 2 3))  ; the list (1 2 3)`,
    },
    {
      title: 'equal? compares structure',
      body: `\`equal?\` compares values recursively, so two separately built lists with the same items are equal. It is the comparison you usually want for data.`,
      code: `(equal? (list 1 2) (list 1 2))          ; #t
(equal? "ab" (string-append "a" "b"))   ; #t`,
    },
    {
      title: 'eq? and eqv? test identity',
      body: `\`eq?\` asks whether two references point at the very same object, and \`eqv?\` adds value comparison for numbers and characters. For two equal lists built separately both are false, while \`equal?\` is true.`,
      code: `(eq? (list 1 2) (list 1 2))    ; #f: different pairs
(eqv? 1.0 1.0)                 ; #t: same number
(equal? (list 1 2) (list 1 2))  ; #t: same structure`,
    },
    {
      title: 'Exact numbers stay exact',
      body: `Numbers are exact by default: dividing integers produces an exact rational instead of truncating. Involving a flonum - an inexact decimal - makes the result inexact.`,
      code: `(/ 1 2)   ; 1/2, exact
(/ 1.0 2) ; 0.5, inexact`,
    },
  ],
  'racket-fundamentals-lists': [
    {
      title: 'In this lesson',
      body: `Lists are Racket's workhorse data structure, and they are built from one tiny thing: the pair. These cards show how a pair becomes a list and how to take one apart.`,
    },
    {
      title: 'cons builds a pair',
      body: `\`cons\` joins two values into a pair, written \`(a . b)\`. When the second value is itself a list, the pair prints as the joined list, which is how lists grow at the front.`,
      code: `(cons 1 2)        ; '(1 . 2)
(cons 1 '(2 3))   ; '(1 2 3)`,
    },
    {
      title: 'A list is a chain of pairs',
      body: `A proper list is a chain of pairs ending in the empty list \`'()\`. The list \`'(1 2 3)\` is really \`(cons 1 (cons 2 (cons 3 '())))\`. A pair that ends in something else, like \`(cons 1 2)\`, is improper and most list functions reject it.`,
      code: `'(1 2 3)          ; a proper list
(cons 1 2)        ; '(1 . 2): improper
(length (cons 1 2)) ; error`,
    },
    {
      title: 'car and cdr take a pair apart',
      body: `\`car\` returns the first half of a pair and \`cdr\` the second. On a list, that means the first element and the rest of the list.`,
      code: `(car '(a b c))   ; 'a
(cdr '(a b c))   ; '(b c)
(car (cons 1 2)) ; 1`,
    },
    {
      title: 'null? recognizes the empty list',
      body: `\`null?\` is true only for \`'()\`, the end of every proper list, which makes it the natural base case for list recursion. \`empty?\` is its generic cousin for other sequences.`,
      code: `(null? '())   ; #t

(define (sum xs)
  (if (null? xs) 0 (+ (car xs) (sum (cdr xs)))))`,
    },
  ],
  'racket-fundamentals-functions': [
    {
      title: 'In this lesson',
      body: `Functions are the main building block in Racket, and scope decides which binding a name refers to. These cards cover defining them, their argument shapes and the lookup rule.`,
    },
    {
      title: 'define-with-parentheses is shorthand for lambda',
      body: `\`(define (f x) body)\` is exactly \`(define f (lambda (x) body))\`: \`lambda\` creates a procedure and \`define\` binds it to a name. There is no separate function-definition form.`,
      code: `(define (double x) (* x 2))
;; is the same as
(define double (lambda (x) (* x 2)))`,
    },
    {
      title: 'lambda creates an anonymous procedure',
      body: `\`lambda\` evaluates to a procedure value you can call immediately or pass around. The parameter list and the body are its only parts, so there is no name to invent.`,
      code: `((lambda (x) (+ x 1)) 4)              ; 5
(map (lambda (x) (* x x)) '(1 2 3))   ; '(1 4 9)`,
    },
    {
      title: 'A dot collects rest arguments',
      body: `In a parameter list, a dot before the last name means "rest": every remaining argument is collected into one list. \`(define (f . xs) xs)\` accepts any number of arguments, while \`(define (f a . xs) xs)\` fixes the first.`,
      code: `(define (f . xs) xs)
(f 1 2 3)    ; '(1 2 3)
(define (g a . xs) xs)
(g 1 2 3)    ; '(2 3)`,
    },
    {
      title: 'Arity is checked at call time',
      body: `Racket is dynamic, but a call still has to match a procedure's parameter list: too many or too few arguments raise an arity error when the call happens, not when the code is compiled.`,
      code: `((lambda (x) x) 1 2)   ; arity error at the call`,
    },
    {
      title: 'Names resolve to the nearest binding',
      body: `Lexical scope means a name refers to the nearest enclosing binding, so a parameter shadows an outer definition of the same name. The outer binding is untouched after the call.`,
      code: `(define x 10)
(define (f x) x)   ; the parameter shadows the outer x
(f 2)              ; 2
x                  ; 10`,
    },
  ],
  'racket-primitive-types': [
    {
      title: 'In this lesson',
      body: `Racket's numbers separate exactness from magnitude, and its values split into primitives and composites. These cards explain what that means for precision and speed.`,
    },
    {
      title: 'Exact integers are unbounded',
      body: `An exact integer is arbitrary precision, limited by memory only. Small ones run as fast fixnums and silently become bignums when they grow, so you never see the switch.`,
      code: `(expt 2 100)             ; exact and unbounded
(integer? (expt 2 100))   ; #t`,
    },
    {
      title: 'A flonum is an inexact double',
      body: `A flonum is a 64-bit IEEE double, so it rounds: \`0.1 + 0.2\` is not exactly \`0.3\`. Exact integers and rationals are separate representations that do not round.`,
      code: `(+ 0.1 0.2)   ; 0.30000000000000004`,
    },
    {
      title: 'Exactness follows the inputs',
      body: `Exact inputs give exact results, including fractions; one inexact input makes the whole result inexact. Conversions such as \`exact->inexact\` and \`inexact->exact\` make the choice explicit.`,
      code: `(/ 1 3)     ; 1/3, exact rational
(/ 1.0 3)   ; 0.333..., inexact`,
    },
    {
      title: 'Composite values are built from others',
      body: `Vectors, pairs, strings, hash tables and structs are composite: they contain other values. Booleans, characters, symbols and numbers are primitive - they are not made of anything smaller.`,
      code: `(vector 1 2 3)  ; composite
(symbol? 'foo)  ; #t: a primitive`,
    },
  ],
  'racket-access-modifiers': [
    {
      title: 'In this lesson',
      body: `Racket hides things at three levels - module, class and struct - and each uses a different mechanism. These cards show which one actually enforces what.`,
    },
    {
      title: 'provide is the export list',
      body: `A module's public surface is exactly what it \`provide\`s. Every other definition stays private to the module.`,
      code: `(provide next)    ; exported
(define total 0)  ; private`,
    },
    {
      title: 'require imports what was provided',
      body: `\`require\` brings another module in, but only its provided bindings become visible - never its private definitions.`,
      code: `(require "counter.rkt")   ; imports its provides
(next)`,
    },
    {
      title: 'define is private inside a class',
      body: `In \`racket/class\`, a plain \`define\` inside a class body makes a private method: callers of the object cannot reach it.`,
      code: `;; inside a class body
(define (secret) 1)   ; private method`,
    },
    {
      title: 'define/public exposes a method',
      body: `\`define/public\` declares a method that callers outside the object can invoke. It is about visibility; the method body is written exactly as with \`define\`.`,
      code: `(define/public (open) 2)   ; callable from outside`,
    },
    {
      title: '#:mutable allows fields to change',
      body: `\`#:mutable\` on a struct generates setters such as \`set-point-x!\`, so a field can be updated after the struct is built. Without it, accessors are read-only.`,
      code: `(struct point (x y) #:mutable)
(set-point-x! p 10)   ; allowed`,
    },
    {
      title: '#:transparent makes a struct inspectable',
      body: `By default a struct prints opaquely as \`#<secret>\` and hides its fields from reflection. \`#:transparent\` exposes them to printing, \`equal?\` and struct reflection.`,
      code: `(struct secret (v))                ; opaque
(struct point (x y) #:transparent)  ; printable`,
    },
  ],
  'racket-control': [
    {
      title: 'In this lesson',
      body: `Control flow in Racket is built from expressions, not statements, so every branch and loop returns a value. These cards cover the forms you will reach for and the scope rules behind them.`,
    },
    {
      title: 'if and cond are expressions',
      body: `\`if\` chooses one of two expressions and returns its value; \`cond\` chains several tests. Because they are expressions, you can use them wherever a value is expected.`,
      code: `(if (> 3 2) 'bigger 'smaller)        ; 'bigger
(cond [(> 3 2) 'big] [else 'small])  ; 'big`,
    },
    {
      title: 'Recursion needs a base case',
      body: `A recursive function calls itself on smaller input, so it needs a base case that stops the recursion. Without one the call never returns.`,
      code: `(define (fact n)
  (if (= n 0) 1 (* n (fact (- n 1)))))   ; base case at 0`,
    },
    {
      title: 'let binds in parallel',
      body: `In \`let\`, every initializer is evaluated in the outer scope: a binding cannot see its siblings. That makes the bindings independent of their order.`,
      code: `(let ([a 1] [b 2]) (+ a b))   ; 3
(let ([a 1] [b a]) b)         ; error: a is not in scope for b`,
    },
    {
      title: 'let* binds in sequence',
      body: `\`let*\` nests the bindings, so each initializer can use the ones before it. Use it when a later binding depends on an earlier one.`,
      code: `(let* ([a 1] [b (+ a 1)]) b)   ; 2: b sees a`,
    },
    {
      title: 'for/list builds a list',
      body: `\`for/list\` runs the body once per element and collects the results into a list, in iteration order.`,
      code: `(for/list ([x '(1 2 3)]) (* x 10))   ; '(10 20 30)`,
    },
    {
      title: '#:when filters elements',
      body: `A \`#:when\` clause in a \`for\` form keeps only the elements that pass its test; the body does not run for the rest.`,
      code: `(for/list ([x '(1 2 3 4)] #:when (even? x))
  (* x 10))   ; '(20 40)`,
    },
    {
      title: 'with-handlers catches raised values',
      body: `\`with-handlers\` pairs a predicate with a handler: when a matching value is raised, the handler receives it. \`if\` and \`match\` only see normal return values, never the raise.`,
      code: `(with-handlers ([exn:fail? (lambda (e) 'caught)])
  (/ 1 0))   ; 'caught`,
    },
  ],
  'racket-collections': [
    {
      title: 'In this lesson',
      body: `Lists, hash tables and strings are the everyday containers, and each has a shape that decides what is fast. These cards cover the operations that matter most.`,
    },
    {
      title: 'A list is a linked chain',
      body: `A list is a chain of pairs, so the first element is O(1) but reaching index n walks n links, O(n).`,
      code: `(first '(1 2 3))       ; 1: O(1)
(list-ref '(1 2 3) 2)  ; 3: O(n) walk`,
    },
    {
      title: 'foldl reduces with an accumulator',
      body: `\`foldl\` threads an accumulator through the list and returns its final value - here, the sum after sorting.`,
      code: `(foldl + 0 '(1 2 3))            ; 6
(foldl + 0 (sort '(3 1 2) <))   ; 6`,
    },
    {
      title: 'hash-ref can take a default',
      body: `The third argument is the failure result: a missing key returns it instead of raising an error.`,
      code: `(hash-ref (hash 'a 1) 'b 'missing)   ; 'missing
(hash-ref (hash 'a 1) 'b)          ; error`,
    },
    {
      title: 'hash is immutable',
      body: `\`hash\` builds an immutable table, and \`hash-set\` returns a new one instead of changing the old. The original stays valid, which is what makes immutable tables safe to share.`,
      code: `(define h (hash 'a 1))
(hash-set h 'a 2)   ; a new hash
(hash-ref h 'a)     ; 1: h unchanged`,
    },
    {
      title: 'make-hash is mutable',
      body: `\`make-hash\` returns a mutable table, updated in place with \`hash-set!\` (note the bang). Mutation is faster to write but shared state now needs care.`,
      code: `(define h (make-hash))
(hash-set! h 'a 1)   ; updates in place
(hash-ref h 'a)      ; 1`,
    },
    {
      title: 'string->list gives characters',
      body: `A Racket string is a sequence of characters, so converting it to a list yields \`#\\a\`-style characters - not one-character strings and not byte numbers.`,
      code: `(string->list "ab")   ; '(#\\a #\\b)`,
    },
  ],
  'racket-structs': [
    {
      title: 'In this lesson',
      body: `Structs define data types, modules control who can see them, and generics dispatch on them. These cards cover each layer.`,
    },
    {
      title: 'struct defines a new type',
      body: `One \`struct\` form generates the constructor, a predicate and one accessor per field.`,
      code: `(struct point (x y))
(point 1 2)   ; constructor
(point? p)    ; #t
(point-x p)   ; 1`,
    },
    {
      title: '#:transparent makes a struct inspectable',
      body: `By default a struct prints opaquely as \`#<secret>\`. \`#:transparent\` exposes its fields to printing and reflection.`,
      code: `(struct secret (v))                ; opaque
(struct point (x y) #:transparent)  ; printable`,
    },
    {
      title: 'Modules export only what they provide',
      body: `Inside \`(module ...)\`, everything not in the \`provide\` list stays private to the module - Racket's encapsulation boundary.`,
      code: `(module counter racket
  (provide next)
  (define n 0))   ; n stays private`,
    },
    {
      title: 'Struct inheritance extends a type',
      body: `A struct can extend another, and the child is a subtype: the parent's predicate accepts it.`,
      code: `(struct shape () #:transparent)
(struct circle shape (r))
(shape? (circle 2))   ; #t: circle is a shape`,
    },
    {
      title: 'Generics give dispatch without a class tree',
      body: `\`define-generics\` declares an operation and each struct implements it with \`#:methods\`, giving ad-hoc polymorphism much like interfaces.`,
      code: `(require racket/generic)
(define-generics drawable (draw d))
(struct circle () #:methods gen:drawable
  [(define (draw c) "circle")])`,
    },
  ],
  'racket-functional': [
    {
      title: 'In this lesson',
      body: `Functional style in Racket means functions are ordinary values, state can be closed over, and data is transformed instead of edited. These cards cover the patterns that follow.`,
    },
    {
      title: 'Functions are values',
      body: `A procedure is a value like any other: you can pass it to \`map\`, store it in a list and return it from another function.`,
      code: `(map add1 '(1 2 3))   ; '(2 3 4)
(define ops (list + -))
((first ops) 1 2)    ; 3`,
    },
    {
      title: 'Closures remember their scope',
      body: `A returned lambda keeps the variables of the call that made it - a closure. The captured binding stays alive as long as the procedure does.`,
      code: `(define (make-adder n) (lambda (x) (+ x n)))
((make-adder 3) 4)   ; 7`,
    },
    {
      title: 'foldl accumulates one result',
      body: `\`foldl\` combines each element with a running accumulator, starting from an initial value, and returns the final one.`,
      code: `(foldl + 0 '(1 2 3))   ; 6`,
    },
    {
      title: 'match destructures by shape',
      body: `A \`match\` clause checks the shape of a value and binds names to its parts; the first matching clause wins.`,
      code: `(match '(ok 42)
  [(list 'ok n) (* n 2)]
  [(list 'err _) 0])   ; 84`,
    },
    {
      title: 'compose runs rightmost first',
      body: `\`(compose f g)\` returns a procedure computing \`f(g(x))\`: \`g\` is applied first, then \`f\`.`,
      code: `((compose add1 square) 3)   ; add1(square(3)) = 10`,
    },
  ],
  'racket-concurrency': [
    {
      title: 'In this lesson',
      body: `Racket runs many lightweight threads inside one place, and they share memory. These cards cover the tools that keep that sharing safe.`,
    },
    {
      title: 'Threads in one place share memory',
      body: `Racket threads are lightweight tasks inside the same place, sharing one heap. Shared mutable state therefore needs synchronization - semaphores or channels.`,
      code: `;; threads in one place share memory
(define shared (make-hash))`,
    },
    {
      title: 'Channels pass values between threads',
      body: `\`channel-put\` sends a value and \`channel-get\` blocks until one is available - the basis of message passing and pub/sub.`,
      code: `(define ch (make-channel))
(thread (lambda () (channel-put ch 42)))
(channel-get ch)   ; 42, blocks until ready`,
    },
    {
      title: 'A semaphore of 1 is a lock',
      body: `\`semaphore-wait\` decrements the count and blocks at zero; \`semaphore-post\` releases the next thread. Count 1 gives mutual exclusion around a critical section.`,
      code: `(define sem (make-semaphore 1))
(semaphore-wait sem)   ; enter the critical section
(semaphore-post sem)   ; leave it`,
    },
    {
      title: 'sync waits for one of several events',
      body: `\`sync\` blocks until any of the given synchronizable events (channels, threads) is ready and returns its result. \`sync/timeout\` adds a deadline.`,
      code: `(sync ch1 ch2)          ; whichever is ready first
(sync/timeout 0.3 ch)   ; #f on timeout`,
    },
  ],
  'racket-machine-coding': [
    {
      title: 'In this lesson',
      body: `These are small state machines built from ordinary pieces: a hash, a channel, a retry loop. The cards focus on why each structure fits, so you can rebuild them from first principles.`,
    },
    {
      title: 'LRU: hash plus recency list',
      body: `O(1) lookup needs a hash, recency order needs a linked list, and shared mutation across threads needs a lock or a single owning thread.`,
      code: `;; hash for lookup + list for recency
(hash-ref table key)
(hash-set! table key node)   ; guard with a lock`,
    },
    {
      title: 'sync/timeout returns #f',
      body: `When nothing arrives before the deadline, \`sync/timeout\` yields \`#f\` instead of blocking. Note that a \`#f\` sent through the channel would look the same.`,
      code: `(define v (sync/timeout 0.3 ch))
(if v (handle v) (give-up))  ; #f on timeout`,
    },
    {
      title: 'Retry with capped backoff',
      body: `Sleep \`base * 2^n\` after the nth failure, cap the delay, add jitter, and stop after a maximum number of attempts.`,
      code: `(sleep (* base (expt 2 attempt)))   ; cap and jitter it`,
    },
    {
      title: 'match splits a list',
      body: `A list pattern binds position by position, and \`_ ...\` accepts any remaining elements - perfect after \`string-split\`.`,
      code: `(match (string-split "2026-05-01 ERROR db timeout")
  [(list date level _ ...) (list date level)])   ; '("2026-05-01" "ERROR")`,
    },
  ],
  'racket-strings': [
    {
      title: 'In this lesson',
      body: `Racket strings are immutable sequences of characters, which changes how editing, formatting and measuring text work. These cards cover each operation separately.`,
    },
    {
      title: 'Strings are immutable',
      body: `A string literal cannot be changed: \`string-append\` and friends build new strings, and \`string-copy\` returns a mutable copy when you really need to edit in place.`,
      code: `(string-set! "hi" 0 #\\X)      ; error: immutable
(define m (string-copy "hi"))  ; mutable copy
(string-append "a" "b")        ; "ab", a new string`,
    },
    {
      title: 'trim strips the edges',
      body: `\`string-trim\` from \`racket/string\` removes whitespace from both ends of a string and returns a new string. \`string-trim-left\` and \`string-trim-right\` do one side only.`,
      code: `(require racket/string)
(string-trim "  hi  ")   ; "hi"`,
    },
    {
      title: 'split cuts on a separator',
      body: `\`string-split\` breaks a string at a separator - whitespace by default - and returns a list of pieces.`,
      code: `(string-split "a,b,c" ",")   ; '("a" "b" "c")
(string-split "a b")         ; '("a" "b")`,
    },
    {
      title: 'join glues the pieces',
      body: `\`string-join\` concatenates a list of strings with a separator between them - the inverse of \`string-split\`.`,
      code: `(string-join '("a" "b" "c") "-")   ; "a-b-c"`,
    },
    {
      title: 'Length counts characters, not bytes',
      body: `\`string-length\` counts characters (Unicode code points), so \`é\` counts once even though UTF-8 stores it in two bytes. \`string-ref\` returns the character at an index - written \`#\\é\` - not a byte.`,
      code: `(string-length "héllo")   ; 5 characters
(string-ref "héllo" 1)    ; #\\é, not a byte`,
    },
  ],
  'racket-collections-framework': [
    {
      title: 'In this lesson',
      body: `Choosing a collection is choosing a cost model. These cards cover the built-ins' real performance and the rules that decide whether a lookup hits.`,
    },
    {
      title: 'A vector is fixed-length and O(1)',
      body: `A vector is an indexed array, mutable in place with \`vector-set!\` and constant-time for positional access. A list is linked and immutable by default.`,
      code: `(define v (vector 1 2 3))
(vector-ref v 0)     ; 1: O(1)
(vector-set! v 0 9)  ; mutable in place`,
    },
    {
      title: 'list-ref walks the chain',
      body: `A list has no index, so \`list-ref\` follows pairs one at a time - O(n) for the last element. A vector reaches any index in O(1).`,
      code: `(list-ref xs 999)   ; O(n): walks the chain
(vector-ref v 999)  ; O(1)`,
    },
    {
      title: 'Mutable hashes update in place',
      body: `\`hash-set!\` inserts a key, and \`hash-update!\` applies a function to the existing value - both change a \`make-hash\` table directly.`,
      code: `(define h (make-hash))
(hash-set! h 'a 1)
(hash-update! h 'a add1)
(hash-ref h 'a)   ; 2`,
    },
    {
      title: 'Hash key order is unspecified',
      body: `Hash tables order entries by hashing, which Racket makes no promises about. Sort the keys yourself when order matters.`,
      code: `(hash-keys (hash "b" 2 "a" 1))                   ; some order
(sort (hash-keys (hash "b" 2 "a" 1)) string<?)   ; '("a" "b")`,
    },
  ],
  'racket-stdlib-tour': [
    {
      title: 'In this lesson',
      body: `The standard library is huge, but a few functions carry most day-to-day work - and each has a sharp edge worth knowing before it bites.`,
    },
    {
      title: 'quotient, remainder, modulo differ by sign',
      body: `\`quotient\` truncates toward zero. \`remainder\` takes the dividend's sign, \`modulo\` the divisor's - which is why modulo is preferred for wrapping indexes.`,
      code: `(quotient -7 3)   ; -2: truncates toward zero
(remainder -7 3)  ; -1: sign of the dividend
(modulo -7 3)     ; 2: sign of the divisor`,
    },
    {
      title: 'Ports are the I/O stream',
      body: `Ports are the uniform I/O stream: a file, a string or the terminal all become a port you read from or write to. \`open-input-string\` wraps text in one, and \`read-line\` returns a line without its newline or \`eof\` at the end.`,
      code: `(define in (open-input-string "alpha\\nbeta\\n"))
(read-line in)   ; "alpha"
(read-line in)   ; "beta"`,
    },
    {
      title: 'JSON becomes hashes with symbol keys',
      body: `\`string->jsexpr\` parses JSON text: objects become hash tables keyed by symbols, so \`'n\` finds the field \`"n"\`. \`json->string\` goes back.`,
      code: `(require json)
(string->jsexpr "{\\"n\\": 3}")   ; hash with 'n
(json->string (hasheq 'n 3))    ; "{\\"n\\":3}"`,
    },
    {
      title: '#rx builds a regexp value',
      body: `\`regexp-match?\` answers a boolean, while \`regexp-match\` returns the matched strings (with groups). A \`#rx\` literal compiles the pattern ahead of time.`,
      code: `(regexp-match? #rx"^[0-9]+$" "123")   ; #t
(regexp-match #rx"[0-9]+" "a12")     ; '("12")`,
    },
  ],
};
