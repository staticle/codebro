#lang racket/base
;;; Command loop for the wasm-hosted Racket debugger.
;;;
;;; The runtime boots as `racket -u /work/main.rkt`: this module reads one form
;;; at a time from stdin, evaluates it, and reports completion on the codebro
;;; control channel. The debugger sends one form at a time, so the stdin ring
;;; only ever carries that form or the answers a stopped program is waiting
;;; for (resume commands, Evaluate expressions).

(require (file "/work/racket-runtime.rkt"))

;; The module namespace of a `-u` program is not the REPL namespace: give
;; evaluated forms the ordinary racket/base bindings (parameterize,
;; dynamic-require, ...).
(define namespace (make-base-namespace))

(define (report-error error)
  (codebro-send! (hasheq 'type "formError"
                         'message (if (exn? error) (exn-message error) (format "~a" error)))))

(let loop ()
  (define form
    (with-handlers ([(lambda (error) #t) (lambda (error) (report-error error) eof)])
      (read (current-input-port))))
  (unless (eof-object? form)
    (with-handlers ([(lambda (error) #t) report-error])
      (parameterize ([current-namespace namespace])
        (eval form)))
    (codebro-send! (hasheq 'type "formDone"))
    (loop)))
