<?php
/**
 * codebro's PHP analyzer: one buffer in, one semantic model out.
 *
 * Runs inside the already-vendored php-wasm runtime with nikic/php-parser
 * written into the in-memory filesystem by the worker. The program parses the
 * buffer (collecting errors instead of throwing, so a broken buffer still
 * yields a partial AST), walks it once for declarations and uses, and prints
 * the answer for the requested task as one JSON line. All offsets are UTF-8
 * byte offsets into $source; the worker converts them to LSP's UTF-16
 * positions.
 *
 * php-wasm keeps one PHP process for every run, so functions and classes
 * declared by a run stay declared in the next one: the helpers are installed
 * once behind __codebro_php_ready and reused.
 *
 * The worker fills in __CODEBRO_SOURCE__ (base64), __CODEBRO_TASK__ and
 * __CODEBRO_POSITION__ (byte offset or -1).
 */
declare(strict_types=1);

if (!isset($GLOBALS['__codebro_php_ready'])) {
    $GLOBALS['__codebro_php_ready'] = true;

    spl_autoload_register(static function (string $class): void {
        $prefix = 'PhpParser\\';
        if (!str_starts_with($class, $prefix)) {
            return;
        }
        $path = '/php-parser/lib/PhpParser/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
        if (is_file($path)) {
            require $path;
        }
    });

    /** The last segment of a possibly namespaced name (\Foo\Bar -> Bar). */
    function shortName(string $name): string
    {
        $slash = strrpos($name, '\\');
        return $slash === false ? $name : substr($name, $slash + 1);
    }

    /**
     * Declarations and uses of one buffer, with byte offsets. A declaration
     * is a name binding site (a parameter, an assignment target, a function
     * name); a use is any reference to one.
     */
    final class CodebroModel extends PhpParser\NodeVisitorAbstract
    {
        /** @var list<array{name: string, kind: string, start: int, end: int}> */
        public array $declarations = [];

        /** @var list<array{name: string, kind: string, start: int, end: int}> */
        public array $uses = [];

        public function enterNode(PhpParser\Node $node): ?int
        {
            if ($node instanceof PhpParser\Node\Stmt\ClassLike && $node->name !== null) {
                $this->declare($node->name, 'class');
            } elseif ($node instanceof PhpParser\Node\Stmt\ClassMethod) {
                $this->declare($node->name, 'method');
                // `$this` is bound for the whole method body.
                $this->declarations[] = ['name' => 'this', 'kind' => 'variable', 'start' => $node->getStartFilePos(), 'end' => $node->getStartFilePos()];
            } elseif ($node instanceof PhpParser\Node\Stmt\Function_) {
                $this->declare($node->name, 'function');
            } elseif ($node instanceof PhpParser\Node\Stmt\Property) {
                foreach ($node->props as $prop) {
                    $this->declare($prop->name, 'property');
                }
            } elseif ($node instanceof PhpParser\Node\Param) {
                $this->declareTarget($node->var, 'param');
            } elseif ($node instanceof PhpParser\Node\Expr\Assign || $node instanceof PhpParser\Node\Expr\AssignOp || $node instanceof PhpParser\Node\Expr\AssignRef) {
                $this->declareTarget($node->var, 'variable');
            } elseif ($node instanceof PhpParser\Node\Stmt\Foreach_) {
                $this->declareTarget($node->keyVar, 'variable');
                $this->declareTarget($node->valueVar, 'variable');
            } elseif ($node instanceof PhpParser\Node\Stmt\Catch_) {
                $this->declareTarget($node->var, 'variable');
            } elseif ($node instanceof PhpParser\Node\Stmt\Global_) {
                foreach ($node->vars as $var) {
                    $this->declareTarget($var, 'variable');
                }
            } elseif ($node instanceof PhpParser\Node\Stmt\Static_) {
                foreach ($node->vars as $var) {
                    $this->declareTarget($var->var, 'variable');
                }
            }

            if ($node instanceof PhpParser\Node\Expr\Variable && is_string($node->name)) {
                $this->record($this->uses, $node, 'variable', $node->name);
            } elseif ($node instanceof PhpParser\Node\Expr\FuncCall && $node->name instanceof PhpParser\Node\Name) {
                $this->record($this->uses, $node->name, 'function', $node->name->toString());
            } elseif ($node instanceof PhpParser\Node\Expr\New_ && $node->class instanceof PhpParser\Node\Name) {
                $this->record($this->uses, $node->class, 'class', $node->class->toString());
            } elseif (($node instanceof PhpParser\Node\Expr\MethodCall || $node instanceof PhpParser\Node\Expr\NullsafeMethodCall) && $node->name instanceof PhpParser\Node\Identifier) {
                $this->record($this->uses, $node->name, 'method', $node->name->toString());
            } elseif ($node instanceof PhpParser\Node\Expr\StaticCall && $node->name instanceof PhpParser\Node\Identifier) {
                $this->record($this->uses, $node->name, 'method', $node->name->toString());
            }
            return null;
        }

        private function declare(PhpParser\Node $node, string $kind): void
        {
            $name = $node instanceof PhpParser\Node\Expr\Variable
                ? (is_string($node->name) ? $node->name : '')
                : (string) $node;
            if ($name !== '') {
                $this->record($this->declarations, $node, $kind, $name);
            }
        }

        /** Declares every variable in an assignment-like target (list() included). */
        private function declareTarget(?PhpParser\Node $target, string $kind): void
        {
            if ($target instanceof PhpParser\Node\Expr\Variable && is_string($target->name)) {
                $this->record($this->declarations, $target, $kind, $target->name);
            } elseif ($target instanceof PhpParser\Node\Expr\Array_ || $target instanceof PhpParser\Node\Expr\List_) {
                foreach ($target->items as $item) {
                    if ($item instanceof PhpParser\Node\ArrayItem) {
                        $this->declareTarget($item->value, $kind);
                    }
                }
            }
        }

        private function record(array &$entries, PhpParser\Node $node, string $kind, string $name): void
        {
            $entries[] = ['name' => $name, 'kind' => $kind, 'start' => $node->getStartFilePos(), 'end' => $node->getEndFilePos()];
        }
    }

    /**
     * The declaration a use refers to: the nearest one before it, or the
     * first one after (a call may precede the function's definition). A
     * variable use only matches variable-like declarations, so `$count` does
     * not resolve to `count()`.
     */
    function resolveDeclaration(array $declarations, array $use): ?array
    {
        $best = null;
        $first = null;
        foreach ($declarations as $declaration) {
            if (shortName($declaration['name']) !== shortName($use['name'])) {
                continue;
            }
            $variable = in_array($declaration['kind'], ['variable', 'param', 'property'], true);
            if ($variable !== ($use['kind'] === 'variable')) {
                continue;
            }
            if ($first === null || $declaration['start'] < $first['start']) {
                $first = $declaration;
            }
            if ($declaration['start'] <= $use['start'] && ($best === null || $declaration['start'] > $best['start'])) {
                $best = $declaration;
            }
        }
        return $best ?? $first;
    }

    /** The smallest declaration or use covering $position. */
    function occurrenceAt(array $entries, int $position): ?array
    {
        $best = null;
        foreach ($entries as $entry) {
            if ($entry['start'] > $position || $position > $entry['end']) {
                continue;
            }
            if ($best === null || ($entry['end'] - $entry['start']) < ($best['end'] - $best['start'])) {
                $best = $entry;
            }
        }
        return $best;
    }

    /** Completion items for the byte offset: variables after `$`, names otherwise. */
    function completions(array $declarations, string $source, int $position): array
    {
        $typed = $position > 0 ? substr($source, $position - 1, 1) : '';
        $items = [];
        foreach ($declarations as $declaration) {
            $kind = $declaration['kind'];
            if ($typed === '$') {
                if ($declaration['start'] >= $position) {
                    continue;
                }
                if (!in_array($kind, ['variable', 'param', 'property'], true)) {
                    continue;
                }
                $items[$declaration['name']] = 'variable';
                continue;
            }
            if ($kind === 'variable' || $kind === 'param') {
                $items['$' . $declaration['name']] = 'variable';
            } elseif (!isset($items[$declaration['name']])) {
                $items[$declaration['name']] = $kind;
            }
        }
        ksort($items);
        $result = [];
        foreach ($items as $label => $kind) {
            $result[] = ['label' => (string) $label, 'kind' => $kind];
        }
        return $result;
    }
}

$source = base64_decode('__CODEBRO_SOURCE__');
$task = '__CODEBRO_TASK__';
$position = __CODEBRO_POSITION__;

$parser = (new PhpParser\ParserFactory())->createForNewestSupportedVersion();
$handler = new PhpParser\ErrorHandler\Collecting();
$stmts = $parser->parse($source, $handler);

$errors = [];
foreach ($handler->getErrors() as $error) {
    $attributes = $error->getAttributes();
    $start = $attributes['startFilePos'] ?? 0;
    $end = $attributes['endFilePos'] ?? $start;
    $errors[] = ['message' => $error->getRawMessage(), 'start' => $start, 'end' => max($end, $start)];
}

$model = new CodebroModel();
if ($stmts !== null) {
    $traverser = new PhpParser\NodeTraverser();
    $traverser->addVisitor($model);
    $traverser->traverse($stmts);
}

$result = ['task' => $task, 'errors' => $errors];
if ($task === 'completion') {
    $result['items'] = completions($model->declarations, $source, $position);
} elseif ($task === 'hover' || $task === 'definition') {
    $occurrence = occurrenceAt([...$model->declarations, ...$model->uses], $position);
    $result['occurrence'] = $occurrence;
    $result['target'] = $occurrence === null ? null : resolveDeclaration($model->declarations, $occurrence);
}

echo '__CODEBRO_PHP__', json_encode($result, JSON_INVALID_UTF8_SUBSTITUTE), "\n";
