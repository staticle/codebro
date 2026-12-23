/**
 * The PHP side of the probe debugger.
 *
 * It is prepended to the program under debug (after its open tag), so it must
 * not shift line numbers: the text is collapsed to a single line before
 * insertion. The probe function runs in the user's scope, snapshots the
 * locals and call stack, and hands them to the JS hook registered on the
 * runtime's shared vrzno object. The hook blocks while the DAP session
 * inspects the stop and returns the resume command (or `terminate`).
 *
 * `__codebro_describe` produces a small JSON-friendly tree instead of raw
 * values: the JS side never has to see PHP objects, only their type, display
 * text and (depth-limited) children.
 */

const PREAMBLE_SOURCE = `
function __codebro_describe($value, $depth = 0) {
    $type = get_debug_type($value);
    $children = array();
    if (is_array($value)) {
        $display = 'array(' . count($value) . ')';
        if ($depth < 2) {
            $shown = 0;
            foreach ($value as $key => $child) {
                if ($shown++ >= 100) {
                    $children[] = array('name' => '...', 'type' => '', 'value' => 'truncated', 'children' => array());
                    break;
                }
                $item = __codebro_describe($child, $depth + 1);
                $item['name'] = (string) $key;
                $children[] = $item;
            }
        }
    } elseif (is_object($value)) {
        $display = get_class($value) . ' object';
        if ($depth < 2 && !($value instanceof \\Closure)) {
            $shown = 0;
            foreach ((array) $value as $key => $child) {
                if ($shown++ >= 100) {
                    break;
                }
                $item = __codebro_describe($child, $depth + 1);
                $item['name'] = (string) $key;
                $children[] = $item;
            }
        }
    } elseif (is_string($value)) {
        $display = "'" . (strlen($value) > 120 ? substr($value, 0, 120) . '...' : $value) . "'";
    } elseif (is_bool($value)) {
        $display = $value ? 'true' : 'false';
    } elseif ($value === null) {
        $display = 'null';
    } elseif (is_int($value) || is_float($value)) {
        $display = (string) $value;
    } else {
        $display = $type;
    }
    return array('name' => '', 'type' => $type, 'value' => $display, 'children' => $children);
}

function __codebro_snapshot($vars) {
    $out = array();
    foreach ($vars as $name => $value) {
        try {
            $item = __codebro_describe($value, 0);
        } catch (\\Throwable $error) {
            $item = array('name' => '', 'type' => 'error', 'value' => $error->getMessage(), 'children' => array());
        }
        $item['name'] = (string) $name;
        $out[] = $item;
    }
    return json_encode($out, JSON_PARTIAL_OUTPUT_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
}

function __codebro_frames($frames) {
    $out = array();
    foreach ($frames as $frame) {
        $class = $frame['class'] ?? '';
        $out[] = array(
            'name' => ($class !== '' ? $class . ($frame['type'] ?? '::') : '') . ($frame['function'] ?? 'main'),
            'file' => $frame['file'] ?? '',
            'line' => $frame['line'] ?? 0,
        );
    }
    return json_encode($out, JSON_PARTIAL_OUTPUT_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
}

function __codebro_bytes($text) {
    return array_values(unpack('C*', $text));
}

function __codebro_probe($line, $vars = null, $frames = null) {
    static $hook = null;
    if ($hook === null) {
        $hook = vrzno_shared('__codebro_hook');
    }
    $evaluate = null;
    if ($vars !== null) {
        $evaluate = function ($expression) use ($vars) {
            try {
                extract($vars, EXTR_SKIP);
                $value = eval('return ' . $expression . ';');
                return __codebro_bytes(json_encode(__codebro_describe($value, 0), JSON_PARTIAL_OUTPUT_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE));
            } catch (\\Throwable $error) {
                return __codebro_bytes(json_encode(array('name' => '', 'type' => 'error', 'value' => get_class($error) . ': ' . $error->getMessage(), 'children' => array())));
            }
        };
        if (isset($vars['this']) && is_object($vars['this'])) {
            $bound = \\Closure::bind($evaluate, $vars['this']);
            if ($bound !== null) {
                $evaluate = $bound;
            }
        } elseif (is_array($frames) && isset($frames[0]['object']) && is_object($frames[0]['object'])) {
            $self = $frames[0]['object'];
            $bound = \\Closure::bind($evaluate, $self, get_class($self));
            if ($bound !== null) {
                $evaluate = $bound;
            }
        }
    }
    $action = $hook($line, $vars === null ? null : __codebro_bytes(__codebro_snapshot($vars)), $frames === null ? null : __codebro_bytes(__codebro_frames($frames)), $evaluate);
    if ($action === 'terminate') {
        exit(0);
    }
    return $action === true;
}
`;

/** The preamble on one line, so inserting it never shifts the program's lines. */
export const PHP_PREAMBLE = PREAMBLE_SOURCE.replace(/\r?\n\s*/g, ' ').trim();
