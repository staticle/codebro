import { entryName, usesNodeTypes } from '../driver';
import type { ParamSpec, ValueType } from '../driver';
import type { HarnessCase } from './protocol';

interface PhpHarnessInput {
  functionName: string;
  cases: HarnessCase[];
  /** The user's source, so a class they define wins over the harness's. */
  code: string;
  /** The problem's parameter types; node arguments convert to node objects. */
  params?: ParamSpec[];
  /** The problem's return type; node returns convert back to array form. */
  returns?: ValueType;
}

/* --------------------------------- Node support --------------------------------- */

/**
 * LeetCode's node classes. They live in the harness after the user's code:
 * PHP early-binds unconditional top-level classes, so a method body defined
 * above still sees them, and the program keeps its single `<?php` open tag.
 */
function phpNodePrelude(code: string): string {
  const parts: string[] = [];
  if (!/\bclass\s+ListNode\b/.test(code)) {
    parts.push(`class ListNode {
    public $val;
    public $next;
    function __construct($val = null, $next = null) {
        $this->val = $val;
        $this->next = $next;
    }
}`);
  }
  if (!/\bclass\s+TreeNode\b/.test(code)) {
    parts.push(`class TreeNode {
    public $val;
    public $left;
    public $right;
    function __construct($val = null, $left = null, $right = null) {
        $this->val = $val;
        $this->left = $left;
        $this->right = $right;
    }
}`);
  }
  return parts.join('\n\n');
}

/** The node converters: array chains in, array forms out. */
const PHP_NODE_HELPERS = `function __codebro_list_node($value) {
    if ($value === null) return null;
    return new ListNode($value['val'], __codebro_list_node($value['next']));
}

function __codebro_tree_node($value) {
    if ($value === null) return null;
    return new TreeNode($value['val'], __codebro_tree_node($value['left']), __codebro_tree_node($value['right']));
}

function __codebro_list_json($value) {
    $values = [];
    while ($value instanceof ListNode) {
        $values[] = $value->val;
        $value = $value->next;
    }
    return $values;
}

function __codebro_tree_json($root) {
    if (!$root instanceof TreeNode) return [];
    $values = [];
    $queue = [$root];
    while ($queue) {
        $node = array_shift($queue);
        if (!$node instanceof TreeNode) {
            $values[] = null;
            continue;
        }
        $values[] = $node->val;
        $queue[] = $node->left;
        $queue[] = $node->right;
    }
    while ($values && end($values) === null) array_pop($values);
    return $values;
}

function __codebro_output($value) {
    if ($value instanceof ListNode) return __codebro_list_json($value);
    if ($value instanceof TreeNode) return __codebro_tree_json($value);
    return $value;
}`;

/** One conversion line per node-typed parameter; empty when there are none. */
function phpArgConversion(params: ParamSpec[] | undefined): string {
  const lines: string[] = [];
  (params ?? []).forEach((param, index) => {
    if (param.type === 'ListNode') {
      lines.push(`$__codebro_args[${index}] = __codebro_list_node($__codebro_args[${index}]);`);
    } else if (param.type === 'TreeNode') {
      lines.push(`$__codebro_args[${index}] = __codebro_tree_node($__codebro_args[${index}]);`);
    } else if (param.type === 'ListNode[]') {
      lines.push(`$__codebro_args[${index}] = array_map('__codebro_list_node', $__codebro_args[${index}]);`);
    } else if (param.type === 'TreeNode[]') {
      lines.push(`$__codebro_args[${index}] = array_map('__codebro_tree_node', $__codebro_args[${index}]);`);
    }
  });
  return lines.map((line) => `    ${line}`).join('\n');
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
export function buildPhpHarness({ functionName, cases, code, params, returns }: PhpHarnessInput): string {
  const entry = entryName('php', functionName);
  const nodeUsage = usesNodeTypes(params, returns);
  const conversion = nodeUsage ? phpArgConversion(params) : '';
  const output = nodeUsage ? '__codebro_output($__codebro_value)' : '$__codebro_value';
  const nodeSection = nodeUsage ? `${phpNodePrelude(code)}\n\n${PHP_NODE_HELPERS}\n` : '';
  return `
${nodeSection}$__codebro_cases = json_decode(${phpString(JSON.stringify(cases))}, true);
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
        $__codebro_args = $__codebro_case['args'];
${conversion}
        $__codebro_value = call_user_func_array($__codebro_callable, $__codebro_args);
        $__codebro_record['ok'] = true;
        $__codebro_actual = json_encode(${output});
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
