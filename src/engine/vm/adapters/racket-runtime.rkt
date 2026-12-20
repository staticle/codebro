#lang racket
;;; Runtime support for programs instrumented by racket-instrument.rkt.
;;;
;;; The instrumented program requires this module. It opens a loopback TCP
;;; connection to codebro's DAP adapter, reports every hit point and blocks
;;; until the adapter says to continue. Without CODEBRO_RACKET_PORT (for
;;; example when running the instrumented file by hand) all hooks are no-ops,
;;; so the program behaves exactly like the original.

;; Debian's Racket package ships the `json` collection, not the newer
;; `racket/json` wrapper; both provide jsexpr->string and string->jsexpr.
(require json)

(provide codebro-frame
         codebro-hit!
         codebro-local!)

;;; One activation record: the function name, the mutable local table and the
;;; line this frame is currently executing (or was entered at).
(struct frame (name locals line) #:mutable)

;;; Innermost frame first. `codebro-frame` parameterizes this list for the
;;; dynamic extent of a function body, so nested calls see the full stack.
(define current-frames (make-parameter '()))

(define control-in #f)
(define control-out #f)

(define (codebro-frame name locals line thunk)
  (define record (frame name (make-hash locals) line))
  (parameterize ([current-frames (cons record (current-frames))])
    (thunk)))

(define (codebro-local! name value)
  (define frames (current-frames))
  (when (pair? frames)
    (hash-set! (frame-locals (car frames)) name value)))

;;; DAP values are strings; numbers and symbols print without decoration and
;;; strings print as-is, which is what the Variables panel shows.
(define (value->string value)
  (cond
    [(string? value) value]
    [else (~a value)]))

(define (frame->jsexpr record current-line top?)
  (hasheq 'name (symbol->string (frame-name record))
          'line (if top? current-line (frame-line record))
          'locals (for/hash ([(name value) (in-hash (frame-locals record))])
                    (values name (value->string value)))))

(define (frames->jsexpr line)
  (define frames (current-frames))
  (if (null? frames)
      '()
      (for/list ([record frames])
        (frame->jsexpr record line (eq? record (car frames))))))

(define (send-message message)
  (when control-out
    (write-string (string-append (jsexpr->string message) "\n") control-out)
    (flush-output control-out)))

(define (read-message)
  (define line (read-line control-in))
  (if (eof-object? line)
      (void)
      (with-handlers ([exn:fail? (lambda (_error) (void))])
        (string->jsexpr line))))

(define (message-ref message key default)
  (cond
    [(not (hash? message)) default]
    [(hash-has-key? message key) (hash-ref message key)]
    [(hash-has-key? message (symbol->string key))
     (hash-ref message (symbol->string key))]
    [else default]))

;;; Evaluate an expression against the paused frame's locals. This is a fresh
;;; namespace seeded with the captured values, not the lexical environment:
;;; enough for inspecting the program at a breakpoint without keeping every
;;; frame's continuation alive.
(define (evaluate-expression expression)
  (define frames (current-frames))
  (define namespace (make-base-namespace))
  (when (pair? frames)
    (for ([(name value) (in-hash (frame-locals (car frames)))])
      (namespace-set-variable-value!
       (if (symbol? name) name (string->symbol name))
       value #t namespace)))
  (with-handlers ([exn:fail? (lambda (error) (exn-message error))])
    (parameterize ([current-namespace namespace])
      (value->string (eval (read (open-input-string expression)))))))

;;; Report one hit point and wait for the adapter's command. An `evaluate`
;;; command is answered in place and the wait continues; anything else resumes
;;; execution.
(define (codebro-hit! line)
  (when control-out
    (let ([frames (current-frames)])
      (when (pair? frames)
        (set-frame-line! (car frames) line))
      (send-message (hasheq 'type "hit"
                            'line line
                            'frames (frames->jsexpr line)))
      (let loop ()
        (let ([message (read-message)])
          (when (hash? message)
            (let ([command (message-ref message 'command #f)])
              (cond
                [(equal? command "evaluate")
                 (send-message (hasheq 'type "evaluateResult"
                                       'id (message-ref message 'id #f)
                                       'value (evaluate-expression
                                               (message-ref message 'expression ""))))
                 (loop)]
                [else (void)]))))))))

;;; Connect to the adapter before the program body runs. The adapter starts
;;; the debuggee only after the DAP session is configured, then sends `start`;
;;; waiting here keeps the program from racing the breakpoints.
(define (codebro-connect!)
  (define port (getenv "CODEBRO_RACKET_PORT"))
  (when port
    (let-values ([(in out) (tcp-connect "127.0.0.1" (string->number port))])
      (set! control-in in)
      (set! control-out out)
      (send-message (hasheq 'type "ready"))
      (read-message))))

(codebro-connect!)
