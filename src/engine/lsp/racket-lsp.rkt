#lang racket

;;; The analysis loop behind codebro's wasm-hosted Racket language server.
;;;
;;; The Racket CS wasm runtime boots this file with `racket -u` and the worker
;;; (src/engine/lsp/racket-worker.ts) talks to it over stdin/stdout: one JSON
;;; request per line in, one marker-prefixed JSON response per line out.
;;;
;;; The shipped bundle has no racket-langserver (nor DrRacket's tool libraries),
;;; and module-level expansion or compilation on this runtime is pathological
;;; (minutes to hours, sometimes a crash), so the analysis stays top-level: each
;;; form is read and expanded on its own, never as a module. That still yields
;;; real read and macro-expansion errors with source locations, plus a
;;; conservative unbound-identifier pass over `(#%top . id)` references.

(require json)

;; The wasm runtime consumes lines starting with `\u0001CODEBRO ` (a space) as
;; its own protocol; this marker has a hyphen instead, so responses reach the
;; worker as ordinary program output.
(define RESULT-MARKER "\u0001CODEBRO-LSP ")

;; Bounds for one analysis: the editor's buffer is small, and a pathological
;; macro must not wedge the worker forever.
(define MAX-FORMS 400)
(define MAX-COMPLETIONS 250)
(define MAX-SNIPPET-LINES 8)

;;; ---------------------------------------------------------------------------
;;; Positions
;;;
;;; LSP positions are 0-based lines and UTF-16 code-unit offsets; Racket
;;; strings are indexed by characters. The two differ only for non-BMP chars.

(define (utf16-length char)
  (if (> (char->integer char) #xFFFF) 2 1))

;; UTF-16 offset of a character index inside one line.
(define (character->utf16 line index)
  (for/sum ([char (in-string line 0 (min index (string-length line)))])
    (utf16-length char)))

;; Character index of a UTF-16 offset inside one line.
(define (utf16->character line offset)
  (let loop ([index 0] [units 0])
    (cond
      [(or (>= units offset) (>= index (string-length line))) index]
      [else (loop (add1 index) (+ units (utf16-length (string-ref line index))))])))

;; Text lines; string-split of "" is empty, but the document is one empty line.
(define (lines-of text)
  (define lines (string-split text "\n"))
  (if (null? lines) (list "") lines))

;; Character offset of an LSP position in `text`.
(define (position->offset text line character)
  (define lines (lines-of text))
  (define clamped (min (or line 0) (sub1 (length lines))))
  (define before
    (for/sum ([one-line (in-list (take lines clamped))])
      (add1 (string-length one-line))))
  (+ before (utf16->character (list-ref lines clamped) (or character 0))))

;; LSP position of a character offset in `text`.
(define (offset->position text offset)
  (define clamped (max 0 (min offset (string-length text))))
  (define lines (lines-of (substring text 0 clamped)))
  (define last-line (last lines))
  (hash 'line (sub1 (length lines))
        'character (character->utf16 last-line (string-length last-line))))

;; The LSP range a srcloc covers in `text`. srclocs carry 0-based lines and
;; columns and 1-based positions; a missing field falls back to the start.
(define (srcloc->range srcloc text)
  (define line (or (srcloc-line srcloc) 0))
  (define column (or (srcloc-column srcloc) 0))
  (define start
    (if (srcloc-position srcloc)
        (sub1 (srcloc-position srcloc))
        (position->offset text line column)))
  (define span (or (srcloc-span srcloc) 0))
  (define end (if (positive? span) (+ start span) (add1 start)))
  (hash 'start (offset->position text start)
        'end (offset->position text end)))

;;; ---------------------------------------------------------------------------
;;; Diagnostics

(define (make-diagnostic range message)
  (hash 'range range 'severity 1 'source "racket" 'message message))

;; A syntax object's source location as a srcloc (syntax-srcloc is not in
;; every shipped Racket, so the fields are assembled here).
(define (syntax->srcloc stx)
  (define line (syntax-line stx))
  (define position (syntax-position stx))
  (and (or line position)
       (srcloc (syntax-source stx) line (syntax-column stx) position (syntax-span stx))))

;; The srclocs an exception points at, most specific first.
(define (exception-srclocs error)
  (cond
    [(exn:fail:syntax? error)
     (filter srcloc?
             (for/list ([expr (in-list (exn:fail:syntax-exprs error))])
               (syntax->srcloc expr)))]
    [(exn:fail:read? error) (filter srcloc? (exn:fail:read-srclocs error))]
    [else '()]))

;; One located error diagnostic from an exception; the top of the buffer when
;; the exception carries no srcloc.
(define (exception-diagnostic error text)
  (define srclocs (exception-srclocs error))
  (define message (if (exn? error) (exn-message error) (format "~a" error)))
  (make-diagnostic
   (if (null? srclocs)
       (hash 'start (hash 'line 0 'character 0) 'end (hash 'line 0 'character 1))
       (srcloc->range (car srclocs) text))
   message))

;;; ---------------------------------------------------------------------------
;;; Reading the document

;; A leading `#lang` line is blanked - offsets are preserved - so the rest
;; reads as top-level forms: reading it as a module is what makes expansion
;; pathological. The runner strips the same line before evaluating.
(define (strip-language-line text)
  (regexp-replace #rx"^[ \t]*#lang[^\n]*"
                  text
                  (lambda (match) (make-string (string-length match) #\space))))

;; Reads every top-level form, preserving source locations. Reading stops at
;; the first read error (the reader cannot resume reliably after one); that
;; error is returned as a diagnostic.
;; -> (values forms error-diagnostic-or-#f)
(define (read-document source text)
  (define in (open-input-string (strip-language-line text)))
  (port-count-lines! in)
  (let loop ([forms '()])
    (define result
      (with-handlers ([exn:fail? (lambda (error) error)])
        (read-syntax source in)))
    (cond
      [(eof-object? result) (values (reverse forms) #f)]
      [(exn? result) (values (reverse forms) (exception-diagnostic result text))]
      [else (loop (cons result forms))])))

;; The document's forms, dropping a read error: completion and hover work on
;; what could be read.
(define (read-forms text)
  (define-values (forms _error) (read-document 'document text))
  forms)

;;; ---------------------------------------------------------------------------
;;; Definitions

;; A name the document defines: for hover, definition, completion and the
;; unbound pass. `form-srcloc` covers the whole defining form for the hover.
(struct definition (name kind srcloc form-srcloc) #:transparent)

(define (make-definition name kind id form)
  (definition name kind (syntax->srcloc id) (syntax->srcloc form)))

;; Identifiers a define-like target introduces: `x`, or `(f args ...)` -> `f`.
(define (target-definitions target kind form)
  (cond
    [(identifier? target) (list (make-definition (syntax-e target) kind target form))]
    [(pair? (syntax-e target))
     (define head (car (syntax-e target)))
     (if (identifier? head) (list (make-definition (syntax-e head) kind head form)) '())]
    [else '()]))

;; Identifiers of a define-values target list.
(define (values-definitions target kind form)
  (cond
    [(identifier? target) (list (make-definition (syntax-e target) kind target form))]
    [(list? (syntax-e target))
     (append-map (lambda (id)
                   (if (identifier? id) (list (make-definition (syntax-e id) kind id form)) '()))
                 (syntax->list target))]
    [else '()]))

;; struct introduces the type name, its predicate and struct: descriptor, and
;; one accessor per field.
(define (struct-definitions form)
  (define parts (syntax->list form))
  (define name-id (and parts (> (length parts) 1) (cadr parts)))
  (cond
    [(not (identifier? name-id)) '()]
    [else
     (define name (syntax-e name-id))
     (define field-ids
       (and (> (length parts) 2)
            (list? (syntax-e (caddr parts)))
            (filter identifier? (syntax->list (caddr parts)))))
     (append
      (list (make-definition name 'struct name-id form)
            (make-definition (string->symbol (format "~a?" name)) 'struct name-id form)
            (make-definition (string->symbol (format "struct:~a" name)) 'struct name-id form))
      (for/list ([field (in-list field-ids)])
        (make-definition (string->symbol (format "~a-~a" name (syntax-e field)))
                         'field field form)))]))

;; Every definition in one form, nested ones included.
(define (form-definitions form)
  (define elements (syntax->list form))
  (define head (and (pair? elements) (identifier? (car elements)) (syntax-e (car elements))))
  (define own
    (cond
      [(and head (memq head '(define define/contract)) (> (length elements) 1))
       (target-definitions (cadr elements) 'value form)]
      [(and (eq? head 'define-values) (> (length elements) 1))
       (values-definitions (cadr elements) 'value form)]
      [(and (memq head '(define-syntax define-syntax-rule)) (> (length elements) 1))
       (values-definitions (cadr elements) 'syntax form)]
      [(eq? head 'struct) (struct-definitions form)]
      [else '()]))
  (append own (append-map form-definitions (if (pair? elements) (cdr elements) '()))))

(define (collect-definitions forms)
  (append-map form-definitions forms))

;; The document source of a form, capped for a hover.
(define (source-snippet srcloc text)
  (define start (and (srcloc-position srcloc) (sub1 (srcloc-position srcloc))))
  (define span (srcloc-span srcloc))
  (cond
    [(and start span (<= 0 start) (<= (+ start span) (string-length text)))
     (define lines (string-split (substring text start (+ start span)) "\n"))
     (define kept (take lines (min MAX-SNIPPET-LINES (length lines))))
     (string-join
      (append kept (if (< MAX-SNIPPET-LINES (length lines)) (list " ...") '()))
      "\n")]
    [else #f]))

(define (definition-hover def text)
  (hash 'contents
        (hash 'kind "markdown"
              'value (string-append "```racket\n"
                                    (or (source-snippet (definition-form-srcloc def) text)
                                        (format "~a" (definition-name def)))
                                    "\n```"))))

;; The first definition of `name`, document order.
(define (find-definition name definitions)
  (findf (lambda (def) (eq? (definition-name def) name)) definitions))

;;; ---------------------------------------------------------------------------
;;; Unbound references

;; The identifier of a `(#%top . id)` reference, or #f.
(define (top-reference stx)
  (define element (syntax-e stx))
  (and (pair? element)
       (identifier? (car element))
       (eq? (syntax-e (car element)) '#%top)
       (identifier? (cdr element))
       (cdr element)))

;; The syntax objects directly inside `stx`: list elements, pair halves and
;; vector items. The spine of a syntax list is a plain list, so it is walked
;; here rather than handed back to a function that expects syntax.
(define (syntax-children stx)
  (define element (syntax-e stx))
  (cond
    [(pair? element) (cons (car element) (syntax-tail-children (cdr element)))]
    [(vector? element) (vector->list element)]
    [else '()]))

(define (syntax-tail-children tail)
  (cond
    [(null? tail) '()]
    [(pair? tail) (cons (car tail) (syntax-tail-children (cdr tail)))]
    [(syntax? tail) (list tail)]
    [else '()]))

;; Every unbound reference in expanded syntax, as (identifier . srcloc).
(define (top-references expanded)
  (define reference (top-reference expanded))
  (cond
    [reference (list (cons (syntax-e reference) (syntax->srcloc reference)))]
    [else (append-map top-references (syntax-children expanded))]))

(define (unbound-diagnostics expanded defined namespace-symbols text)
  (for/list ([reference (in-list (top-references expanded))]
             #:when (and (not (set-member? defined (car reference)))
                         (not (memq (car reference) namespace-symbols))))
    (make-diagnostic (srcloc->range (cdr reference) text)
                     (format "unbound identifier: ~a" (car reference)))))

;; The first identifier of a form, when it is one.
(define (form-head form)
  (define element (syntax-e form))
  (and (pair? element) (identifier? (car element)) (syntax-e (car element))))

;; Forms whose expansion is pathological (modules) or could load code
;; (`require`); they are read and located but not expanded.
(define (expandable? form)
  (not (memq (form-head form)
             '(module module* module+ #%module-begin require #%require provide #%provide
               begin-for-syntax #%declare #%linklet declare))))

;; Diagnostics for one top-level form: expansion errors plus the conservative
;; unbound pass. `skip-unbound?` is set when the document requires or defines a
;; macro: a require can bind any name (and loading a missing module can hang),
;; and a macro can bind names in its arguments that we cannot see.
(define (form-diagnostics form text defined namespace-symbols skip-unbound?)
  (cond
    [(not (expandable? form)) '()]
    [else
     (define expanded
       (with-handlers ([exn:fail? (lambda (error) error)])
         (parameterize ([current-namespace analysis-namespace])
           (expand form))))
     (cond
       [(exn? expanded) (list (exception-diagnostic expanded text))]
       [skip-unbound? '()]
       [else (unbound-diagnostics expanded defined namespace-symbols text)])]))

;;; ---------------------------------------------------------------------------
;;; Requests

;; The namespace every form is expanded in: the whole `racket` language,
;; loaded once at boot. Lowering to `racket/base` would report ordinary names
;; (`for`, `match`, ...) as unbound.
(define analysis-namespace (make-base-namespace))
(parameterize ([current-namespace analysis-namespace])
  (namespace-require 'racket))

;; Every name the analysis namespace binds, sorted for stable completion.
(define (namespace-symbols)
  (sort (namespace-mapped-symbols analysis-namespace)
        (lambda (left right) (string<? (symbol->string left) (symbol->string right)))))

(define (analyze params)
  (define text (hash-ref params 'text ""))
  (define source (hash-ref params 'uri 'document))
  (define-values (forms read-error) (read-document source text))
  (define bounded (take forms (min MAX-FORMS (length forms))))
  (define definitions (collect-definitions bounded))
  (define defined (for/set ([def (in-list definitions)]) (definition-name def)))
  (define all-symbols (namespace-symbols))
  (define requires?
    (for/or ([form (in-list bounded)]) (memq (form-head form) '(require #%require))))
  ;; A macro defined in the document can bind names in its arguments, and we
  ;; expand it as a plain application (expansion never evaluates the
  ;; transformer): the unbound pass would report those names. Skip it then.
  (define defines-macro?
    (for/or ([def (in-list definitions)]) (eq? (definition-kind def) 'syntax)))
  (define skip-unbound? (or requires? defines-macro?))
  (define diagnostics
    (append
     (if read-error (list read-error) '())
     (append-map (lambda (form)
                   (form-diagnostics form text defined all-symbols skip-unbound?))
                 bounded)))
  (hash 'diagnostics diagnostics))

;;; Completion -----------------------------------------------------------------

;; A character that can appear in a Racket identifier we complete or hover.
(define (identifier-char? char)
  (regexp-match? #rx"[A-Za-z0-9_?!*+<>=/:~%&^-]" (string char)))

;; The identifier prefix ending at `offset`; completion filters on it.
(define (identifier-prefix text offset)
  (let loop ([start offset])
    (if (and (positive? start) (identifier-char? (string-ref text (sub1 start))))
        (loop (sub1 start))
        (substring text start offset))))

(define (completion params)
  (define text (hash-ref params 'text ""))
  (define offset
    (position->offset text (hash-ref params 'line 0) (hash-ref params 'character 0)))
  (define prefix (identifier-prefix text offset))
  (define document-names
    (remove-duplicates
     (for/list ([def (in-list (collect-definitions (read-forms text)))])
       (definition-name def))))
  (define all-symbols (namespace-symbols))
  (define (matches name) (string-prefix? (symbol->string name) prefix))
  (define items
    (append
     (for/list ([name (in-list document-names)] #:when (matches name))
       (hash 'label (symbol->string name) 'kind 3 'detail "defined in this document"))
     (for/list ([name (in-list all-symbols)] #:when (matches name))
       (hash 'label (symbol->string name) 'kind 6 'detail "Racket binding"))))
  (take items (min MAX-COMPLETIONS (length items))))

;;; Hover and definition -------------------------------------------------------

;; The identifier the offset is in or right after.
(define (identifier-at text offset)
  (define start
    (let loop ([index offset])
      (if (and (positive? index) (identifier-char? (string-ref text (sub1 index))))
          (loop (sub1 index))
          index)))
  (define end
    (let loop ([index offset])
      (if (and (< index (string-length text)) (identifier-char? (string-ref text index)))
          (loop (add1 index))
          index)))
  (if (= start end) #f (string->symbol (substring text start end))))

;; Whether a srcloc covers the character offset.
(define (srcloc-covers? srcloc offset)
  (and srcloc
       (srcloc-position srcloc)
       (<= (sub1 (srcloc-position srcloc)) offset)
       (< offset (+ (sub1 (srcloc-position srcloc)) (max 1 (or (srcloc-span srcloc) 0))))))

;; The top-level form the offset is in.
(define (containing-form forms offset)
  (findf (lambda (form) (srcloc-covers? (syntax->srcloc form) offset)) forms))

;; The innermost identifier of `stx` whose source location covers `offset`.
(define (identifier-in-syntax stx offset)
  (define candidates
    (let walk ([current stx])
      (append
       (if (and (identifier? current) (srcloc-covers? (syntax->srcloc current) offset))
           (list current)
           '())
       (append-map walk (syntax-children current)))))
  (define (span-of id) (or (syntax-span id) 0))
  (cond
    [(null? candidates) #f]
    [else (argmin span-of candidates)]))

;; What the expanded syntax at the position says the identifier is bound to.
(define (binding-description text offset)
  (define target (containing-form (read-forms text) offset))
  (cond
    [(not target) #f]
    [else
     (with-handlers ([exn:fail? (lambda (_error) #f)])
       (parameterize ([current-namespace analysis-namespace])
         (define expanded (expand target))
         (define id (identifier-in-syntax expanded offset))
         (define binding (and id (identifier-binding id)))
         (cond
           [(eq? binding 'lexical) "local binding"]
           [(list? binding)
            (format "bound in `~a` as `~a`"
                    (resolved-module-path-name (module-path-index-resolve (car binding)))
                    (cadr binding))]
           [else #f])))]))

(define (hover params)
  (define text (hash-ref params 'text ""))
  (define offset
    (position->offset text (hash-ref params 'line 0) (hash-ref params 'character 0)))
  (define name (identifier-at text offset))
  (and name
       (let ([def (find-definition name (collect-definitions (read-forms text)))])
         (cond
           [def (definition-hover def text)]
           [else
            (define description (binding-description text offset))
            (and description
                 (hash 'contents
                       (hash 'kind "markdown"
                             'value (format "```racket\n~a\n```\n\n~a" name description))))]))))

(define (definition-request params)
  (define text (hash-ref params 'text ""))
  (define offset
    (position->offset text (hash-ref params 'line 0) (hash-ref params 'character 0)))
  (define name (identifier-at text offset))
  (define def (and name (find-definition name (collect-definitions (read-forms text)))))
  (if def
      (list (hash 'uri (hash-ref params 'uri "file:///work/solution.rkt")
                  'range (srcloc->range (definition-srcloc def) text)))
      '()))

(define (dispatch request)
  (define method (hash-ref request 'method ""))
  (define params (hash-ref request 'params (hasheq)))
  (cond
    [(string=? method "analyze") (analyze params)]
    [(string=? method "completion") (completion params)]
    [(string=? method "hover") (hover params)]
    [(string=? method "definition") (definition-request params)]
    [else (hash 'error (format "unknown method: ~a" method))]))

;;; ---------------------------------------------------------------------------
;;; The command loop

(define (send! value)
  (display RESULT-MARKER)
  (display (jsexpr->string value))
  (newline)
  (flush-output))

(define (serve request)
  (define id (hash-ref request 'id #f))
  (define response
    (with-handlers ([(lambda (error) #t)
                     (lambda (error)
                       (hash 'id id
                             'error (if (exn? error) (exn-message error) (format "~a" error))))])
      (hash 'id id 'result (dispatch request))))
  (send! response))

;; A document can be larger than the runtime's stdin ring, so the worker sends
;; text in chunks and waits for each acknowledgement: this loop has consumed
;; the chunk before the next one is written.
(define pending-text "")

(define (handle-line line)
  (define message
    (with-handlers ([exn:fail? (lambda (_error) #f)])
      (string->jsexpr line)))
  (cond
    [(not (hash? message)) (send! (hash 'id #f 'error "unreadable request"))]
    [(hash-has-key? message 'text)
     (set! pending-text (string-append pending-text (hash-ref message 'data "")))
     (send! (hash 'ack (hash-ref message 'text 0)))]
    [else
     (define request
       (if (string=? pending-text "")
           message
           (hash-set message 'params
                     (hash-set (hash-ref message 'params (hasheq)) 'text pending-text))))
     (set! pending-text "")
     (serve request)]))

(let loop ()
  (define line (read-line))
  (unless (eof-object? line)
    (handle-line line)
    (loop)))
