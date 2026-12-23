/**
 * Racket driver for the fast engine.
 *
 * The user's program and the driver are spliced into one `#lang racket`
 * program, evaluated in a fresh namespace per run (the runtime is a long-lived
 * Racket process). Each case is announced with a marker, called with JSON
 * arguments converted to Racket values, and reported as a JSON record on its
 * own marker line, so partial results survive a later case failing.
 */
import { entryName } from '../driver';
import type { HarnessCase } from './protocol';

/** A per-case record printed by the Racket driver. */
export interface RacketCaseRecord {
  caseId: string;
  ok: boolean;
  /** JSON text of the return value. */
  actual?: string;
  error?: string;
  stdout?: string;
  stderr?: string;
}

export const RACKET_CASE_MARKER = '__CODEBRO_CASE__';
export const RACKET_RESULT_MARKER = '__CODEBRO_RESULT__';

export interface RacketHarnessInput {
  functionName: string;
  cases: HarnessCase[];
}

/** Drops the `#lang` line: the program is spliced into the driver's module. */
function stripLanguageLine(code: string): string {
  return code.replace(/^\s*#lang[^\n]*\n?/, '');
}

/** Racket string literal; JSON escapes are valid Racket string escapes. */
function racketString(value: string): string {
  return JSON.stringify(value);
}

/**
 * Builds the program the runtime's command loop evaluates: the user's code
 * plus a driver that converts each case's JSON arguments, calls the entry
 * point and reports a JSON record per case.
 */
export function racketProgram({ functionName, cases }: RacketHarnessInput, code: string): string {
  const entry = entryName('racket', functionName);
  const payload = racketString(JSON.stringify(cases));
  return `${stripLanguageLine(code)}

(require json)

(define (__codebro-argument value)
  (cond
    [(vector? value) (map __codebro-argument (vector->list value))]
    [(hash? value) (for/hash ([(key item) (in-hash value)])
                     (values (if (string? key) (string->symbol key) key)
                             (__codebro-argument item)))]
    [else value]))

(define (__codebro-json value)
  (cond
    [(void? value) "null"]
    [(list? value) (string-append "[" (string-join (map __codebro-json value) ",") "]")]
    [(vector? value) (string-append "[" (string-join (map __codebro-json (vector->list value)) ",") "]")]
    [(hash? value) (string-append "{"
                                  (string-join
                                   (for/list ([(key item) (in-hash value)])
                                     (string-append (jsexpr->string (format "~a" key))
                                                    ":"
                                                    (__codebro-json item)))
                                   ",")
                                  "}")]
    [(symbol? value) (jsexpr->string (symbol->string value))]
    [(char? value) (jsexpr->string (string value))]
    [(boolean? value) (if value "true" "false")]
    [(and (number? value) (not (or (integer? value) (flonum? value))))
     (jsexpr->string (format "~a" value))]
    [(number? value) (format "~a" value)]
    [(string? value) (jsexpr->string value)]
    [else (jsexpr->string (format "~a" value))]))

(define (__codebro-run one-case)
  (displayln (string-append "${RACKET_CASE_MARKER}" (hash-ref one-case 'caseId)))
  (define out (open-output-string))
  (define err (open-output-string))
  (define record (hasheq 'caseId (hash-ref one-case 'caseId)))
  (define (note key value) (set! record (hash-set record key value)))
  (parameterize ([current-output-port out]
                 [current-error-port err])
    (with-handlers ([(lambda (error) #t)
                     (lambda (error)
                       (note 'ok #f)
                       (note 'error (if (exn? error) (exn-message error) (format "~a" error))))])
      (define value (apply ${entry} (hash-ref one-case 'args)))
      (note 'ok #t)
      (note 'actual (__codebro-json value))))
  (note 'stdout (get-output-string out))
  (define error-text (get-output-string err))
  (when (positive? (string-length error-text)) (note 'stderr error-text))
  (displayln (string-append "${RACKET_RESULT_MARKER}" (jsexpr->string record))))

(define __codebro-cases (__codebro-argument (string->jsexpr ${payload})))
(for ([__codebro-case __codebro-cases]) (__codebro-run __codebro-case))
`;
}

/**
 * Builds the form the runtime's command loop evaluates: a fresh namespace with
 * the full `racket` language, then the user program plus the driver.
 */
export function buildRacketForm(input: RacketHarnessInput, code: string): string {
  const program = racketProgram(input, code);
  return `(let ([__codebro-namespace (make-base-namespace)])
  (parameterize ([current-namespace __codebro-namespace])
    (namespace-require 'racket)
    (let ([__codebro-input (open-input-string ${racketString(program)})])
      (let loop ()
        (define __codebro-form (read __codebro-input))
        (unless (eof-object? __codebro-form)
          (eval __codebro-form)
          (loop))))))`;
}
