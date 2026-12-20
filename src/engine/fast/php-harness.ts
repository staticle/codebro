import { entryName } from '../driver';
import type { HarnessCase } from './protocol';

interface PhpHarnessInput {
  functionName: string;
  cases: HarnessCase[];
}

/** A per-case record printed by the PHP harness. */
export interface PhpCaseRecord {
  caseId: string;
  ok: boolean;
  /** JSON text (or a var_export fallback) for the function's return value. */
  actual?: string;
  error?: string;
  stdout?: string;
  stderr?: string;
  durationMs?: number;
}

/** Escapes text for a single-quoted PHP string literal. */
function phpString(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/**
 * Normalizes user source into one open PHP block: it always starts with a PHP
 * tag and never closes it, so the harness appended afterwards still executes as
 * PHP instead of being printed as inline HTML.
 */
export function normalizePhpSource(code: string): string {
  const trimmed = code.trim();
  const opened = trimmed.startsWith('<?') ? trimmed : `<?php\n${trimmed}`;
  return opened.endsWith('?>') ? opened.slice(0, -2) : opened;
}

/**
 * Builds the PHP driver appended after the user's code. Each case is announced
 * with a marker, called with the parsed arguments, captured with output
 * buffering, and reported as a JSON record on its own marker line so partial
 * results survive a fatal error in a later case.
 */
export function buildPhpHarness({ functionName, cases }: PhpHarnessInput): string {
  const entry = entryName('php', functionName);
  return `
$__codebro_cases = json_decode(${phpString(JSON.stringify(cases))}, true);
foreach ($__codebro_cases as $__codebro_case) {
    echo "__CODEBRO_CASE__" . $__codebro_case['caseId'] . "\\n";
    $__codebro_record = array('caseId' => $__codebro_case['caseId']);
    $__codebro_level = ob_get_level();
    $__codebro_started = microtime(true);
    ob_start();
    try {
        $__codebro_callable = class_exists('Solution') && method_exists('Solution', ${phpString(entry)})
            ? array(new Solution(), ${phpString(entry)})
            : ${phpString(entry)};
        $__codebro_value = call_user_func_array($__codebro_callable, $__codebro_case['args']);
        $__codebro_record['ok'] = true;
        $__codebro_actual = json_encode($__codebro_value);
        $__codebro_record['actual'] = $__codebro_actual === false ? var_export($__codebro_value, true) : $__codebro_actual;
    } catch (Throwable $__codebro_error) {
        $__codebro_record['ok'] = false;
        $__codebro_record['error'] = get_class($__codebro_error) . ': ' . $__codebro_error->getMessage();
        $__codebro_record['stderr'] = (string) $__codebro_error;
    }
    $__codebro_stdout = '';
    while (ob_get_level() > $__codebro_level) {
        $__codebro_stdout = ob_get_clean() . $__codebro_stdout;
    }
    $__codebro_record['stdout'] = $__codebro_stdout;
    $__codebro_record['durationMs'] = (microtime(true) - $__codebro_started) * 1000;
    echo "__CODEBRO_RESULT__" . json_encode($__codebro_record) . "\\n";
}
`;
}
