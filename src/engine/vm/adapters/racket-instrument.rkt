#lang racket
;;; Instruments a Racket program for codebro's debugger.
;;;
;;; Reads the source with `read-syntax` (so every form keeps its original line
;;; number), rewrites function bodies and top-level forms with hit points, and
;;; writes a `#lang racket` file next to racket-runtime.rkt. Internal defines
;;; are hoisted into a `let` of unset variables and become `set!` steps, which
;;; lets a hit point sit on the define line without breaking Racket's rule that
;;; internal definitions precede expressions in a body.
;;;
;;; Usage: racket racket-instrument.rkt <source.rkt> <instrumented.rkt>

(require racket/list)

(struct define-info (kind name args body line) #:transparent)

(define (read-all-syntax file)
  (call-with-input-file file
    (lambda (in)
      (port-count-lines! in)
      ;; The programmatic reader rejects #lang unless both reader forms are
      ;; enabled; the source being debugged normally starts with #lang racket.
      (parameterize ([read-accept-lang #t]
                     [read-accept-reader #t])
        (let loop ([forms '()])
          (define form (read-syntax file in))
          (if (eof-object? form)
              (reverse forms)
              (loop (cons form forms))))))))

(define (head-symbol stx)
  (define parts (syntax->list stx))
  (and parts (pair? parts) (identifier? (car parts)) (syntax-e (car parts))))

(define (form-line stx)
  (define line (syntax-line stx))
  (if line line 1))

(define (module-body forms)
  (cond
    [(and (pair? forms) (eq? (head-symbol (car forms)) 'module))
     (let* ([parts (syntax->list (car forms))]
            [body (and parts (>= (length parts) 4) (list-ref parts 3))]
            [body-parts (and body (syntax->list body))])
       (if (and body-parts (eq? (head-symbol body) '#%module-begin))
           (cdr body-parts)
           (error "unsupported module form: expected #%module-begin")))]
    [else forms]))

(define (define-parts stx)
  (define parts (syntax->list stx))
  (and parts
       (>= (length parts) 3)
       (eq? (head-symbol stx) 'define)
       (let* ([target (list-ref parts 1)]
              [body (cddr parts)]
              [target-parts (syntax->list target)])
         (cond
           [(and target-parts (pair? target-parts) (identifier? (car target-parts)))
            (define-info 'function
                         (syntax-e (car target-parts))
                         (map syntax-e (cdr target-parts))
                         body
                         (form-line stx))]
           [(identifier? target)
            (define-info 'value (syntax-e target) '() body (form-line stx))]
           [else #f]))))

(define (internal-define-names forms)
  (filter values
          (for/list ([form forms])
            (let ([info (and (eq? (head-symbol form) 'define) (define-parts form))])
              (and info (define-info-name info))))))

(define (instrument-expr stx)
  (define parts (syntax->list stx))
  (cond
    [(and parts (>= (length parts) 3) (eq? (head-symbol stx) 'lambda))
     (let* ([arg-parts (syntax->list (list-ref parts 1))]
            [args (and arg-parts
                       (andmap identifier? arg-parts)
                       (map syntax-e arg-parts))])
       (if args
           `(lambda ,args
              (codebro-frame 'lambda
                             (list ,@(for/list ([arg args]) `(cons ',arg ,arg)))
                             ,(form-line stx)
                             (lambda ()
                               ,@(instrument-body (cddr parts)))))
           (syntax->datum stx)))]
    [else (syntax->datum stx)]))

(define (instrument-body forms)
  (define names (internal-define-names forms))
  (define steps (append* (map instrument-body-form forms)))
  (if (null? names)
      steps
      (list `(let ,(for/list ([name names]) `(,name #f))
               ,@steps))))

(define (instrument-body-form stx)
  (define info (and (eq? (head-symbol stx) 'define) (define-parts stx)))
  (define line (form-line stx))
  (cond
    [(and info (eq? (define-info-kind info) 'function))
     (let ([name (define-info-name info)]
           [args (define-info-args info)])
       (list
        `(codebro-hit! ,line)
        `(set! ,name
               (lambda ,args
                 (codebro-frame ',name
                                (list ,@(for/list ([arg args]) `(cons ',arg ,arg)))
                                ,line
                                (lambda ()
                                  ,@(instrument-body (define-info-body info))))))))]
    [(and info (eq? (define-info-kind info) 'value))
     (let ([name (define-info-name info)])
       (list
        `(codebro-hit! ,line)
        `(set! ,name ,(instrument-expr (car (define-info-body info))))
        `(codebro-local! ',name ,name)))]
    [else
     (list `(codebro-hit! ,line) (instrument-expr stx))]))

(define (instrument-top stx)
  (define info (and (eq? (head-symbol stx) 'define) (define-parts stx)))
  (define line (form-line stx))
  (cond
    [(and info (eq? (define-info-kind info) 'function))
     (let ([name (define-info-name info)]
           [args (define-info-args info)])
       (list
        `(define (,name ,@args)
           (codebro-frame ',name
                          (list ,@(for/list ([arg args]) `(cons ',arg ,arg)))
                          ,line
                          (lambda ()
                            ,@(instrument-body (define-info-body info)))))))]
    [(and info (eq? (define-info-kind info) 'value))
     (let ([name (define-info-name info)])
       (list
        `(define ,name
           (codebro-frame 'main '() ,line
                          (lambda ()
                            (codebro-hit! ,line)
                            ,(instrument-expr (car (define-info-body info))))))))]
    [(member (head-symbol stx)
             '(require provide struct module #%require #%provide))
     (list (syntax->datum stx))]
    [else
     (list
      `(codebro-frame 'main '() ,line
                      (lambda ()
                        (codebro-hit! ,line)
                        ,(instrument-expr stx))))]))

(define (main)
  (define args (current-command-line-arguments))
  (when (< (vector-length args) 2)
    (error "usage: racket-instrument.rkt <source.rkt> <instrumented.rkt>"))
  (define source (vector-ref args 0))
  (define target (vector-ref args 1))
  (define forms (read-all-syntax source))
  (define body (module-body forms))
  (define transformed (append* (map instrument-top body)))
  (call-with-output-file target
    (lambda (out)
      (displayln "#lang racket" out)
      (displayln "(require \"racket-runtime.rkt\")" out)
      ;; `write`, not `pretty-print`: the latter prints a list as quoted data
      ;; (`'(define ...)`), which would turn every instrumented form into a
      ;; literal instead of running it.
      (for ([form transformed])
        (write form out)
        (newline out)))
    #:exists 'replace))

(main)
