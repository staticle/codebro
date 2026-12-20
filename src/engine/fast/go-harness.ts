import { entryName } from '../driver';
import type { HarnessCase } from './protocol';

interface GoHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

interface GoImport {
  alias?: string;
  path: string;
}

interface GoNames {
  json: string;
  fmt: string;
  reflect: string;
}

interface MergedImports {
  imports: GoImport[];
  names: GoNames;
}

/** Packages the generated harness itself needs, with their conventional names. */
const NEEDED_IMPORTS: { path: string; key: keyof GoNames }[] = [
  { path: 'encoding/json', key: 'json' },
  { path: 'fmt', key: 'fmt' },
  { path: 'reflect', key: 'reflect' },
];

/**
 * Packages LeetCode's Go environment makes available and solutions use without
 * importing (the doocs snippets often rely on it). They are added only when the
 * code references them, so unused imports never break a build.
 */
const COMMON_IMPORTS: { path: string; name: string }[] = [
  { path: 'bytes', name: 'bytes' },
  { path: 'container/heap', name: 'heap' },
  { path: 'container/list', name: 'list' },
  { path: 'container/ring', name: 'ring' },
  { path: 'math', name: 'math' },
  { path: 'math/bits', name: 'bits' },
  { path: 'slices', name: 'slices' },
  { path: 'sort', name: 'sort' },
  { path: 'strconv', name: 'strconv' },
  { path: 'strings', name: 'strings' },
  { path: 'unicode', name: 'unicode' },
  { path: 'unicode/utf8', name: 'utf8' },
];

export const CASE_MARKER = '__CODEBRO_CASE__';
export const RESULT_MARKER = '__CODEBRO_RESULT__';

/** LeetCode's node types, for problems that declare ListNode/TreeNode parameters. */
const GO_LIST_NODE = `type ListNode struct {
	Val  int
	Next *ListNode
}
`;

const GO_TREE_NODE = `type TreeNode struct {
	Val   int
	Left  *TreeNode
	Right *TreeNode
}
`;

/** Node types the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\btype\s+ListNode\b/.test(code) ? '' : GO_LIST_NODE;
  const treeNode = /\btype\s+TreeNode\b/.test(code) ? '' : GO_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/* --------------------------------- Import handling --------------------------------- */

function defaultImportName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

function parseImportSpec(text: string): GoImport | null {
  const match = /^\s*(?:(\.|_|[A-Za-z_][A-Za-z0-9_]*)\s+)?("(?:[^"\\]|\\.)*")/.exec(text);
  if (!match) return null;
  return { alias: match[1], path: JSON.parse(match[2]) as string };
}

function parseImportBlock(body: string): GoImport[] {
  const specs = body.split(/\r?\n|;/).map(parseImportSpec);
  return specs.filter((spec): spec is GoImport => spec !== null);
}

/** Removes the user's import declarations and returns them separately. */
function extractGoImports(code: string): { code: string; imports: GoImport[] } {
  const imports: GoImport[] = [];
  const withoutBlocks = code.replace(
    /^[ \t]*import[ \t]*\(([\s\S]*?)\)[^\n]*/gm,
    (_full: string, body: string) => {
      imports.push(...parseImportBlock(body));
      return '';
    },
  );
  const withoutLines = withoutBlocks.replace(
    /^[ \t]*import[ \t]+(?:(?:\.|_|[A-Za-z_][A-Za-z0-9_]*)[ \t]+)?("(?:[^"\\]|\\.)*")[^\n]*/gm,
    (full: string) => {
      const spec = parseImportSpec(full.replace(/^[ \t]*import[ \t]+/, ''));
      if (spec) imports.push(spec);
      return '';
    },
  );
  return { code: withoutLines, imports };
}

function mergeImports(userImports: GoImport[], code: string): MergedImports {
  const byPath = new Map<string, GoImport>();
  for (const spec of userImports) {
    if (!byPath.has(spec.path)) byPath.set(spec.path, spec);
  }
  for (const common of COMMON_IMPORTS) {
    if (byPath.has(common.path)) continue;
    if (new RegExp(`\\b${common.name}\\.[A-Z]`).test(code)) {
      byPath.set(common.path, { path: common.path });
    }
  }
  const names = { json: 'json', fmt: 'fmt', reflect: 'reflect' };
  for (const needed of NEEDED_IMPORTS) {
    const existing = byPath.get(needed.path);
    if (!existing) {
      byPath.set(needed.path, { path: needed.path });
      continue;
    }
    if (existing.alias === '_' || existing.alias === '.') {
      byPath.set(needed.path, { path: needed.path });
      continue;
    }
    names[needed.key] = existing.alias ?? defaultImportName(needed.path);
  }
  return { imports: [...byPath.values()], names };
}

function renderImport(spec: GoImport): string {
  const path = JSON.stringify(spec.path);
  return spec.alias && spec.alias !== defaultImportName(spec.path)
    ? `${spec.alias} ${path}`
    : path;
}

function renderImports(imports: GoImport[]): string {
  if (!imports.length) return '';
  return `import (\n${imports.map(renderImport).join('\n')}\n)\n`;
}

/* --------------------------------- Case literals --------------------------------- */

/** Go source literal for a JSON-parsed case argument (numbers stay float64). */
function goLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'nil';
  if (typeof value === 'number') return `float64(${String(value)})`;
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[]interface{}{${value.map(goLiteral).join(', ')}}`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    const body = entries.map(([key, entry]) => `${JSON.stringify(key)}: ${goLiteral(entry)}`);
    return `map[string]interface{}{${body.join(', ')}}`;
  }
  return 'nil';
}

function caseTable(cases: HarnessCase[]): string {
  const rows = cases
    .map(
      (testCase) =>
        `\t\t{CaseID: ${JSON.stringify(testCase.caseId)}, Args: []interface{}{${testCase.args
          .map(goLiteral)
          .join(', ')}}},`,
    )
    .join('\n');
  return `__codebroCases := []struct {
		CaseID string
		Args   []interface{}
	}{
${rows}
	}
`;
}

/* --------------------------------- Harness source --------------------------------- */

/** Converts one JSON value into the exact Go type a problem function expects. */
function conversionHelpers(names: GoNames): string {
  const intKinds = `${names.reflect}.Int, ${names.reflect}.Int8, ${names.reflect}.Int16, ${names.reflect}.Int32, ${names.reflect}.Int64`;
  const uintKinds = `${names.reflect}.Uint, ${names.reflect}.Uint8, ${names.reflect}.Uint16, ${names.reflect}.Uint32, ${names.reflect}.Uint64`;
  const numberKinds = `${intKinds}, ${uintKinds}, ${names.reflect}.Float32, ${names.reflect}.Float64`;
  return `
// reflect.Value.FieldByName returns one value; this helper keeps call sites short.
func __codebroField(value ${names.reflect}.Value, name string) ${names.reflect}.Value {
	return value.FieldByName(name)
}

func __codebroToValue(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	if raw == nil {
		return ${names.reflect}.Zero(target), nil
	}
	switch target.Kind() {
	case ${names.reflect}.Interface:
		return ${names.reflect}.ValueOf(raw), nil
	case ${names.reflect}.Ptr:
		if items, ok := raw.([]interface{}); ok && __codebroIsListNode(target) {
			return __codebroToList(items, target)
		}
		return __codebroToPointer(raw, target)
	case ${names.reflect}.Slice, ${names.reflect}.Array:
		return __codebroToSequence(raw, target)
	case ${names.reflect}.Map:
		return __codebroToMap(raw, target)
	case ${names.reflect}.Struct:
		return __codebroToStruct(raw, target)
	}
	return __codebroToScalar(raw, target)
}

func __codebroToPointer(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	inner, err := __codebroToValue(raw, target.Elem())
	if err != nil {
		return ${names.reflect}.Value{}, err
	}
	out := ${names.reflect}.New(target.Elem())
	out.Elem().Set(inner)
	return out, nil
}

// A linked-list node is a struct pointer with Val and a Next pointer to itself.
func __codebroIsListNode(target ${names.reflect}.Type) bool {
	if target.Kind() != ${names.reflect}.Ptr || target.Elem().Kind() != ${names.reflect}.Struct {
		return false
	}
	if _, ok := target.Elem().FieldByName("Val"); !ok {
		return false
	}
	next, ok := target.Elem().FieldByName("Next")
	return ok && next.Type == target
}

func __codebroToList(items []interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	valueField, _ := target.Elem().FieldByName("Val")
	head := ${names.reflect}.Zero(target)
	for index := len(items) - 1; index >= 0; index-- {
		value, err := __codebroToValue(items[index], valueField.Type)
		if err != nil {
			return ${names.reflect}.Value{}, ${names.fmt}.Errorf("list node %d: %w", index, err)
		}
		node := ${names.reflect}.New(target.Elem())
		__codebroField(node.Elem(), "Val").Set(value)
		__codebroField(node.Elem(), "Next").Set(head)
		head = node
	}
	return head, nil
}

func __codebroFromList(value ${names.reflect}.Value) interface{} {
	// An absent node is null, the way every other harness spells it; the
	// array form is only for a list that exists, so that a null answer from
	// this language matches a null answer from the rest.
	if value.Kind() == ${names.reflect}.Ptr && value.IsNil() {
		return nil
	}
	items := []interface{}{}
	for value.Kind() == ${names.reflect}.Ptr && !value.IsNil() {
		items = append(items, __codebroField(value.Elem(), "Val").Interface())
		value = __codebroField(value.Elem(), "Next")
	}
	return items
}

// A tree node is a struct pointer with Val, Left and Right pointers to itself.
func __codebroIsTreeNode(target ${names.reflect}.Type) bool {
	if target.Kind() != ${names.reflect}.Ptr || target.Elem().Kind() != ${names.reflect}.Struct {
		return false
	}
	if _, ok := target.Elem().FieldByName("Val"); !ok {
		return false
	}
	left, ok := target.Elem().FieldByName("Left")
	if !ok || left.Type != target {
		return false
	}
	right, ok := target.Elem().FieldByName("Right")
	return ok && right.Type == target
}

func __codebroFromTree(value ${names.reflect}.Value) interface{} {
	if value.Kind() == ${names.reflect}.Ptr && value.IsNil() {
		return nil
	}
	items := []interface{}{}
	queue := []${names.reflect}.Value{value}
	for head := 0; head < len(queue); head++ {
		node := queue[head]
		if node.Kind() != ${names.reflect}.Ptr || node.IsNil() {
			items = append(items, nil)
			continue
		}
		items = append(items, __codebroField(node.Elem(), "Val").Interface())
		queue = append(queue, __codebroField(node.Elem(), "Left"), __codebroField(node.Elem(), "Right"))
	}
	for len(items) > 0 && items[len(items)-1] == nil {
		items = items[:len(items)-1]
	}
	return items
}

func __codebroToSequence(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	items, ok := raw.([]interface{})
	if !ok {
		return __codebroFail(raw, target)
	}
	out, err := __codebroSequenceFor(target, len(items))
	if err != nil {
		return ${names.reflect}.Value{}, err
	}
	for index, item := range items {
		converted, err := __codebroToValue(item, target.Elem())
		if err != nil {
			return ${names.reflect}.Value{}, ${names.fmt}.Errorf("element %d: %w", index, err)
		}
		out.Index(index).Set(converted)
	}
	return out, nil
}

func __codebroSequenceFor(target ${names.reflect}.Type, length int) (${names.reflect}.Value, error) {
	if target.Kind() == ${names.reflect}.Array {
		if length != target.Len() {
			return ${names.reflect}.Value{}, ${names.fmt}.Errorf("expected %d elements for %s, got %d", target.Len(), target, length)
		}
		return ${names.reflect}.New(target).Elem(), nil
	}
	return ${names.reflect}.MakeSlice(target, length, length), nil
}

func __codebroToMap(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	object, ok := raw.(map[string]interface{})
	if !ok {
		return __codebroFail(raw, target)
	}
	out := ${names.reflect}.MakeMapWithSize(target, len(object))
	for key, item := range object {
		mapKey, err := __codebroToValue(key, target.Key())
		if err != nil {
			return ${names.reflect}.Value{}, ${names.fmt}.Errorf("key %q: %w", key, err)
		}
		mapValue, err := __codebroToValue(item, target.Elem())
		if err != nil {
			return ${names.reflect}.Value{}, ${names.fmt}.Errorf("value %q: %w", key, err)
		}
		out.SetMapIndex(mapKey, mapValue)
	}
	return out, nil
}

func __codebroToStruct(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	object, ok := raw.(map[string]interface{})
	if !ok {
		return __codebroFail(raw, target)
	}
	out := ${names.reflect}.New(target).Elem()
	for index := 0; index < target.NumField(); index++ {
		field := target.Field(index)
		item, found := object[field.Name]
		if !found {
			item, found = object[__codebroLowerFirst(field.Name)]
		}
		if !found || field.PkgPath != "" || !out.Field(index).CanSet() {
			continue
		}
		converted, err := __codebroToValue(item, field.Type)
		if err != nil {
			return ${names.reflect}.Value{}, ${names.fmt}.Errorf("field %s: %w", field.Name, err)
		}
		out.Field(index).Set(converted)
	}
	return out, nil
}

// JSON keys are lower camel case (val, next, left, right); Go fields are not.
func __codebroLowerFirst(name string) string {
	if name == "" {
		return name
	}
	first := name[0]
	if first >= 'A' && first <= 'Z' {
		first += 'a' - 'A'
	}
	return string(first) + name[1:]
}

func __codebroToScalar(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	out := ${names.reflect}.New(target).Elem()
	switch target.Kind() {
	case ${numberKinds}:
		if text, ok := raw.(string); ok && target.Kind() == ${names.reflect}.Uint8 {
			// LeetCode spells a char as a one-character string; go's char type is byte.
			chars := []rune(text)
			if len(chars) == 0 || chars[0] > 255 {
				return __codebroFail(raw, target)
			}
			out.SetUint(uint64(chars[0]))
			return out, nil
		}
		number, ok := raw.(float64)
		if !ok {
			return __codebroFail(raw, target)
		}
		switch target.Kind() {
		case ${intKinds}:
			out.SetInt(int64(number))
		case ${uintKinds}:
			out.SetUint(uint64(number))
		default:
			out.SetFloat(number)
		}
	case ${names.reflect}.String:
		text, ok := raw.(string)
		if !ok {
			return __codebroFail(raw, target)
		}
		out.SetString(text)
	case ${names.reflect}.Bool:
		flag, ok := raw.(bool)
		if !ok {
			return __codebroFail(raw, target)
		}
		out.SetBool(flag)
	default:
		return ${names.reflect}.Value{}, ${names.fmt}.Errorf("unsupported argument type %s", target)
	}
	return out, nil
}

func __codebroFail(raw interface{}, target ${names.reflect}.Type) (${names.reflect}.Value, error) {
	return ${names.reflect}.Value{}, __codebroTypeError(raw, target)
}

func __codebroTypeError(raw interface{}, target ${names.reflect}.Type) error {
	return ${names.fmt}.Errorf("cannot use %T as %s", raw, target)
}
`;
}

/** Runs every case, printing a marker before it and a JSON result marker after it. */
function executionHelpers(names: GoNames, functionName: string): string {
  return `
func __codebroInputs(target ${names.reflect}.Type, args []interface{}) ([]${names.reflect}.Value, error) {
	if target.NumIn() != len(args) {
		return nil, ${names.fmt}.Errorf("expected %d arguments, got %d", target.NumIn(), len(args))
	}
	inputs := make([]${names.reflect}.Value, len(args))
	for index := range args {
		converted, err := __codebroToValue(args[index], target.In(index))
		if err != nil {
			return nil, ${names.fmt}.Errorf("argument %d: %w", index, err)
		}
		inputs[index] = converted
	}
	return inputs, nil
}

func __codebroCall(function ${names.reflect}.Value, inputs []${names.reflect}.Value) []${names.reflect}.Value {
	if function.Type().IsVariadic() {
		return function.CallSlice(inputs)
	}
	return function.Call(inputs)
}

func __codebroSerialize(outputs []${names.reflect}.Value) string {
	if len(outputs) == 0 {
		return "null"
	}
	if len(outputs) == 1 {
		return __codebroJSON(__codebroOutput(outputs[0]))
	}
	values := make([]interface{}, len(outputs))
	for index, output := range outputs {
		values[index] = __codebroOutput(output)
	}
	return __codebroJSON(values)
}

func __codebroOutput(value ${names.reflect}.Value) interface{} {
	if value.IsValid() && __codebroIsListNode(value.Type()) {
		return __codebroFromList(value)
	}
	if value.IsValid() && __codebroIsTreeNode(value.Type()) {
		return __codebroFromTree(value)
	}
	return __codebroOutputValue(value)
}

// go's char type is byte, but JSON has no character; the other harnesses answer
// a char as a one-character string, so byte answers have to spell it that way.
func __codebroOutputValue(value ${names.reflect}.Value) interface{} {
	if !value.IsValid() {
		return nil
	}
	switch value.Kind() {
	case ${names.reflect}.Uint8:
		return string(rune(value.Uint()))
	case ${names.reflect}.Slice, ${names.reflect}.Array:
		elem := value.Type().Elem()
		if elem.Kind() == ${names.reflect}.Uint8 {
			chars := make([]string, value.Len())
			for index := 0; index < value.Len(); index++ {
				chars[index] = string(rune(value.Index(index).Uint()))
			}
			return chars
		}
		if elem.Kind() == ${names.reflect}.Slice || elem.Kind() == ${names.reflect}.Array {
			// json.Marshal would base64 a nested []byte; walk it element by element.
			items := make([]interface{}, value.Len())
			for index := 0; index < value.Len(); index++ {
				items[index] = __codebroOutputValue(value.Index(index))
			}
			return items
		}
		return value.Interface()
	case ${names.reflect}.Ptr:
		return __codebroOutputValue(value.Elem())
	}
	return value.Interface()
}

func __codebroJSON(value interface{}) string {
	text, err := ${names.json}.Marshal(value)
	if err != nil {
		fallback, _ := ${names.json}.Marshal(${names.fmt}.Sprint(value))
		return string(fallback)
	}
	return string(text)
}

func __codebroRun(function ${names.reflect}.Value, caseID string, args []interface{}) {
	record := map[string]interface{}{"caseId": caseID}
	defer func() {
		if recovered := recover(); recovered != nil {
			record["ok"] = false
			record["error"] = ${names.fmt}.Sprintf("%T: %v", recovered, recovered)
		}
		${names.fmt}.Println("${RESULT_MARKER}" + __codebroJSON(record))
	}()
	if function.Kind() != ${names.reflect}.Func {
		record["ok"] = false
		record["error"] = ${JSON.stringify(functionName)} + " is not a function"
		return
	}
	inputs, err := __codebroInputs(function.Type(), args)
	if err != nil {
		record["ok"] = false
		record["error"] = err.Error()
		return
	}
	record["ok"] = true
	record["actual"] = __codebroSerialize(__codebroCall(function, inputs))
}
`;
}

function mainFunction(names: GoNames, functionName: string, cases: HarnessCase[]): string {
  return `
func __codebroMain() {
	__codebroFunction := ${names.reflect}.ValueOf(${functionName})
${caseTable(cases)}	for _, __codebroCase := range __codebroCases {
		${names.fmt}.Println("${CASE_MARKER}" + __codebroCase.CaseID)
		__codebroRun(__codebroFunction, __codebroCase.CaseID, __codebroCase.Args)
	}
}
`;
}

/**
 * Builds the Go source evaluated by Yaegi: the user's declarations plus a driver
 * that calls `functionName` once per case with arguments converted to the exact
 * parameter types via reflection, printing per-case result markers.
 */
export function buildGoHarness({ code, functionName, cases }: GoHarnessInput): string {
  const entry = entryName('go', functionName);
  const source = code.replace(/^\s*package\s+[A-Za-z_][A-Za-z0-9_]*\s*;?/, '');
  const extracted = extractGoImports(source);
  const merged = mergeImports(extracted.imports, extracted.code);
  return [
    'package main',
    renderImports(merged.imports),
    extracted.code,
    nodeSource(extracted.code),
    conversionHelpers(merged.names),
    executionHelpers(merged.names, entry),
    mainFunction(merged.names, entry, cases),
  ].join('\n');
}
