#lang racket/base
;;; Runtime support for Racket programs debugged by codebro's wasm backend.
;;;
;;; racket-instrument.rkt rewrites the program so every form goes through
;;; `codebro-frame` / `codebro-hit!` / `codebro-local!`. The guest adapter
;;; carried those reports over a loopback TCP socket; the wasm runtime has no
;;; TCP, so this file replaces the transport with the runtime's own
;;; stdin/stdout: reports are JSON lines prefixed with a control marker on
;;; stdout, and the debugger answers over stdin. Everything else (frames,
;;; locals, evaluation against captured locals) mirrors the guest prelude.

(require json)

(provide codebro-frame
         codebro-hit!
         codebro-local!
         codebro-send!)

;;; One activation record: the function name, the mutable local table and the
;;; line this frame is currently executing (or was entered at).
(struct frame (name locals line) #:mutable)

;;; Innermost frame first. `codebro-frame` parameterizes this list for the
;;; dynamic extent of a function body, so nested calls see the full stack.
(define current-frames (make-parameter '()))

;;; True while an Evaluate request runs, so a function called from the
;;; evaluated expression cannot re-enter the stop loop.
(define evaluating? (make-parameter #f))

;;; Control marker for messages on the program's own stdout. The byte is not
;;; printable, and JSON text never contains a raw newline, so one message is
;;; always one line.
(define CONTROL-MARKER "\u0001CODEBRO ")

(define (codebro-send! message)
  (display CONTROL-MARKER)
  (displayln (jsexpr->string message))
  (flush-output))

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
    [else (format "~a" value)]))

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

;;; Evaluate an expression against the paused frame's locals. This is a fresh
;;; namespace seeded with the captured values, not the lexical environment:
;;; enough for inspecting the program at a breakpoint without keeping every
;;; frame's continuation alive.
(define (evaluate-expression expression locals)
  (define namespace (make-base-namespace))
  (for ([(name value) (in-hash locals)])
    (namespace-set-variable-value!
     (if (symbol? name) name (string->symbol name))
     value #t namespace))
  (parameterize ([current-namespace namespace]
                 [evaluating? #t])
    (with-handlers ([(lambda (error) #t)
                     (lambda (error)
                       (format "error: ~a"
                               (if (exn? error) (exn-message error) error)))])
      (value->string (eval (read (open-input-string expression)))))))

;;; Report one hit point and wait for the debugger. Evaluate commands are
;;; answered in place and the wait continues; anything else resumes execution.
(define (codebro-hit! line)
  (unless (evaluating?)
    (serve-hit line)))

(define (serve-hit line)
  (define frames (current-frames))
  (when (pair? frames)
    (set-frame-line! (car frames) line))
  (codebro-send! (hasheq 'type "hit"
                         'line line
                         'frames (frames->jsexpr line)))
  (let loop ()
    (define command (read-line))
    (cond
      [(eof-object? command) (void)]
      ;; A stray newline (for example the one after the form that started
      ;; the program) is not a command; keep waiting for the debugger.
      [(and (string? command) (string=? command "")) (loop)]
      [(regexp-match? #rx"^\u0001EVAL " command)
       (define expression (substring command 6))
       (define value
         (if (pair? frames)
             (evaluate-expression expression (frame-locals (car frames)))
             "no frame"))
       (codebro-send! (hasheq 'type "evalResult" 'value value))
       (loop)]
      [else (void)])))
