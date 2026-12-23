// Debugger bridge over Yaegi's interp.Debugger for the wasm DAP backend.
//
// Go code running in the wasm worker calls the JS `yaegiDebug.onStop` hook when
// the debugger stops. That hook is synchronous: the DAP backend serves the
// stop's inspection requests from the shared mailbox and returns the resume
// command as the hook's return value. Inspection requests re-enter Go through
// the functions below while the stopped goroutine waits inside the JS call, so
// they only read the paused frame and never block on channels or locks.
package main

import (
	"context"
	"reflect"
	"strconv"
	"syscall/js"

	"github.com/traefik/yaegi/interp"
)

// maxChildren caps the children returned for one container.
const maxChildren = 200

// debugSession is one compiled program and its debugger. State belongs to the
// session, not to a global, so a superseded session winding down cannot read
// the state of the next one.
type debugSession struct {
	interp  *interp.Interpreter
	program *interp.Program
	dbg     *interp.Debugger
	cancel  context.CancelFunc

	// The event currently being served and the frames it produced.
	event  *interp.DebugEvent
	frames []*interp.DebugFrame

	// Variable references handed to the DAP client for this stop.
	scopeRefs map[int]*interp.DebugFrameScope
	valueRefs map[int]reflect.Value
	nextRef   int

	// Breakpoints requested before the program started. Yaegi can only resolve
	// them once genRun has generated the exec closures, which happens inside
	// Execute after the first debug event, so they are applied on entry.
	pendingLines []int
	started      bool
	applied      bool

	terminated bool
}

// current is the session the JS API talks to (the last compiled program).
var current *debugSession

// debugWindow is `window` (the worker global), where the JS hook lives.
var debugWindow js.Value

func addDebugBridge(window js.Value) {
	debugWindow = window
	window.Set("yaegiDebug", map[string]interface{}{
		"compile":        js.FuncOf(debugCompile),
		"run":            js.FuncOf(debugRun),
		"setBreakpoints": js.FuncOf(debugSetBreakpoints),
		"stack":          js.FuncOf(debugStack),
		"scopes":         js.FuncOf(debugScopes),
		"variables":      js.FuncOf(debugVariables),
		"expand":         js.FuncOf(debugVariables),
		"evaluate":       js.FuncOf(debugEvaluate),
		"terminate":      js.FuncOf(debugTerminate),
	})
}

func (s *debugSession) purge() {
	s.frames = nil
	s.scopeRefs = map[int]*interp.DebugFrameScope{}
	s.valueRefs = map[int]reflect.Value{}
	s.nextRef = 0
}

func (s *debugSession) addScope(scope *interp.DebugFrameScope) int {
	s.nextRef++
	s.scopeRefs[s.nextRef] = scope
	return s.nextRef
}

func (s *debugSession) addValue(value reflect.Value) int {
	s.nextRef++
	s.valueRefs[s.nextRef] = value
	return s.nextRef
}

func (s *debugSession) shutdown() {
	s.terminated = true
	if s.cancel != nil {
		s.cancel()
	}
	if s.dbg != nil {
		s.dbg.Terminate()
	}
	s.purge()
	s.event = nil
}

/* ------------------------------- JS results ------------------------------- */

func debugSuccess() map[string]interface{} {
	return map[string]interface{}{"success": true}
}

func debugFailure(message string) map[string]interface{} {
	return map[string]interface{}{"success": false, "error": message}
}

/* ------------------------------- lifecycle ------------------------------- */

func debugCompile(this js.Value, args []js.Value) interface{} {
	if len(args) != 1 {
		return debugFailure("compile requires exactly one argument (Go source code)")
	}
	if current != nil {
		current.shutdown()
	}
	i := newInterpreter()
	program, err := i.Compile(args[0].String())
	if err != nil {
		return debugFailure(err.Error())
	}
	ctx, cancel := context.WithCancel(context.Background())
	s := &debugSession{
		interp:  i,
		program: program,
		cancel:  cancel,
	}
	s.purge()
	s.dbg = i.Debug(ctx, program, s.handleEvent, &interp.DebugOptions{GoRoutineStartAt1: true})
	current = s
	return debugSuccess()
}

func debugRun(this js.Value, args []js.Value) interface{} {
	s := current
	if s == nil || s.dbg == nil {
		return debugFailure("no compiled Go program")
	}
	s.started = true
	// Step to the entry event instead of continuing: the first event runs
	// after genRun generated the exec closures, which SetBreakpoints needs.
	go func() {
		defer func() { _ = recover() }()
		_ = s.dbg.Step(1, interp.DebugEntry)
	}()
	value, err := s.dbg.Wait()
	if s.terminated {
		return debugSuccess()
	}
	if err != nil {
		if panicErr, ok := err.(interp.Panic); ok {
			return debugFailure(panicErr.Error() + "\n" + string(panicErr.Stack))
		}
		return debugFailure(err.Error())
	}
	output := ""
	if value.IsValid() {
		output = formatValue(value)
	}
	return map[string]interface{}{"success": true, "output": output}
}

func debugTerminate(this js.Value, args []js.Value) interface{} {
	if current != nil {
		current.shutdown()
	}
	return debugSuccess()
}

/* ------------------------------ stop handling ----------------------------- */

func (s *debugSession) handleEvent(event *interp.DebugEvent) {
	switch event.Reason() {
	case interp.DebugEnterGoRoutine, interp.DebugExitGoRoutine:
		return
	case interp.DebugTerminate:
		s.event = nil
		return
	case interp.DebugEntry:
		// The program has not executed yet; resolve the breakpoints the client
		// set before the run and start without showing the entry as a stop.
		s.applyPendingBreakpoints()
		go func() {
			defer func() { _ = recover() }()
			_ = s.dbg.Continue(event.GoRoutine())
		}()
		return
	}

	s.event = event
	s.purge()

	reason := "pause"
	switch event.Reason() {
	case interp.DebugBreak:
		reason = "breakpoint"
	case interp.DebugStepInto:
		reason = "stepInto"
	case interp.DebugStepOver:
		reason = "stepOver"
	case interp.DebugStepOut:
		reason = "stepOut"
	case interp.DebugEntry:
		reason = "entry"
	}

	command := s.stop(reason)
	s.event = nil
	s.purge()
	if s.terminated {
		return
	}

	id := event.GoRoutine()
	go func() {
		// Terminate closes the resume channel; a resume racing it must not
		// take the program down with a send-on-closed panic.
		defer func() { _ = recover() }()
		switch command {
		case "next":
			_ = s.dbg.Step(id, interp.DebugStepOver)
		case "stepIn":
			_ = s.dbg.Step(id, interp.DebugStepInto)
		case "stepOut":
			_ = s.dbg.Step(id, interp.DebugStepOut)
		default:
			_ = s.dbg.Continue(id)
		}
	}()
}

/** Calls the synchronous JS stop hook and returns its resume command. */
func (s *debugSession) stop(reason string) string {
	hook := debugWindow.Get("yaegiDebug").Get("onStop")
	if hook.Type() != js.TypeFunction {
		return "continue"
	}
	result := hook.Invoke(reason, s.event.GoRoutine())
	if result.Type() != js.TypeString {
		return "continue"
	}
	return result.String()
}

/* ------------------------------ breakpoints ------------------------------ */

func debugSetBreakpoints(this js.Value, args []js.Value) interface{} {
	s := current
	if s == nil || s.dbg == nil || s.program == nil {
		return debugFailure("no compiled Go program")
	}
	if len(args) != 1 || args[0].Type() != js.TypeObject {
		return debugFailure("setBreakpoints requires an array of line numbers")
	}
	lines := args[0]
	count := lines.Length()
	requested := make([]int, count)
	for i := 0; i < count; i++ {
		requested[i] = lines.Index(i).Int()
	}
	if !s.started || !s.applied {
		// SetBreakpoints walks the CFG and needs the exec closures Execute
		// generates; store the request and answer from the line numbers.
		s.pendingLines = requested
		answered := make([]interface{}, count)
		for i, line := range requested {
			answered[i] = map[string]interface{}{"line": line, "valid": line > 0, "actualLine": line}
		}
		return map[string]interface{}{"success": true, "breakpoints": answered}
	}
	return s.resolveBreakpoints(requested)
}

func (s *debugSession) resolveBreakpoints(lines []int) map[string]interface{} {
	requests := make([]interp.BreakpointRequest, len(lines))
	for i, line := range lines {
		requests[i] = interp.LineBreakpoint(line)
	}
	results := s.dbg.SetBreakpoints(interp.ProgramBreakpointTarget(s.program), requests...)
	answered := make([]interface{}, len(results))
	for i, result := range results {
		answered[i] = map[string]interface{}{
			"line":       lines[i],
			"valid":      result.Valid,
			"actualLine": result.Position.Line,
		}
	}
	return map[string]interface{}{"success": true, "breakpoints": answered}
}

func (s *debugSession) applyPendingBreakpoints() {
	if s.applied {
		return
	}
	s.applied = true
	if len(s.pendingLines) > 0 {
		s.resolveBreakpoints(s.pendingLines)
	}
}

/* ------------------------------- inspection ------------------------------ */

func debugStack(this js.Value, args []js.Value) interface{} {
	s := current
	if s == nil || s.event == nil {
		return map[string]interface{}{"success": true, "frames": []interface{}{}}
	}
	frames := s.event.Frames(0, s.event.FrameDepth())
	s.frames = frames
	answered := make([]interface{}, 0, len(frames))
	for i, frame := range frames {
		position := frame.Position()
		answered = append(answered, map[string]interface{}{
			"id":     i + 1,
			"name":   frame.Name(),
			"file":   position.Filename,
			"line":   position.Line,
			"column": position.Column,
		})
	}
	return map[string]interface{}{"success": true, "frames": answered}
}

func debugScopes(this js.Value, args []js.Value) interface{} {
	s := current
	if s == nil || s.event == nil {
		return debugFailure("the program is not stopped")
	}
	frameID := 0
	if len(args) > 0 {
		frameID = args[0].Int()
	}
	if frameID < 1 || frameID > len(s.frames) {
		return debugFailure("unknown frame " + strconv.Itoa(frameID))
	}
	scopes := s.frames[frameID-1].Scopes()
	answered := make([]interface{}, 0, len(scopes))
	for _, scope := range scopes {
		name := "Locals"
		if scope.IsClosure() {
			name = "Closure"
		}
		answered = append(answered, map[string]interface{}{
			"name":               name,
			"presentationHint":   "locals",
			"expensive":          false,
			"variablesReference": s.addScope(scope),
		})
	}
	return map[string]interface{}{"success": true, "scopes": answered}
}

func debugVariables(this js.Value, args []js.Value) interface{} {
	s := current
	if s == nil {
		return debugFailure("no Go program")
	}
	reference := 0
	if len(args) > 0 {
		reference = args[0].Int()
	}
	if scope, ok := s.scopeRefs[reference]; ok {
		variables := scope.Variables()
		answered := make([]interface{}, 0, len(variables))
		for _, variable := range variables {
			answered = append(answered, s.describe(variable.Name, variable.Value))
		}
		return map[string]interface{}{"success": true, "variables": answered}
	}
	if value, ok := s.valueRefs[reference]; ok {
		return map[string]interface{}{"success": true, "variables": s.children(value)}
	}
	return debugFailure("unknown variable reference " + strconv.Itoa(reference))
}

func debugEvaluate(this js.Value, args []js.Value) interface{} {
	s := current
	if s == nil || s.event == nil {
		return debugFailure("the program is not stopped")
	}
	if len(args) < 1 {
		return debugFailure("evaluate requires an expression")
	}
	expression := args[0].String()
	frameID := 0
	if len(args) > 1 && args[1].Type() == js.TypeNumber {
		frameID = args[1].Int()
	}
	if frameID < 1 || frameID > len(s.frames) {
		frameID = 1
	}
	if frameID <= len(s.frames) {
		for _, scope := range s.frames[frameID-1].Scopes() {
			for _, variable := range scope.Variables() {
				if variable.Name == expression {
					return map[string]interface{}{"success": true, "result": formatValue(variable.Value)}
				}
			}
		}
	}
	return debugFailure(
		"the Yaegi debugger bridge can read frame variables but cannot evaluate arbitrary " +
			"expressions in a stopped frame; inspect or expand the variables instead",
	)
}

/* --------------------------- variable rendering -------------------------- */

func (s *debugSession) describe(name string, value reflect.Value) map[string]interface{} {
	item := map[string]interface{}{
		"name":               name,
		"value":              formatValue(value),
		"variablesReference": 0,
	}
	if value.IsValid() {
		item["type"] = value.Type().String()
		if isExpandable(value) {
			item["variablesReference"] = s.addValue(value)
		}
	}
	return item
}

func (s *debugSession) children(value reflect.Value) []interface{} {
	answered := []interface{}{}
	if !value.IsValid() {
		return answered
	}
	switch value.Kind() {
	case reflect.Ptr, reflect.Interface:
		if !value.IsNil() {
			answered = append(answered, s.describe("*", value.Elem()))
		}
	case reflect.Slice, reflect.Array:
		for i := 0; i < value.Len() && i < maxChildren; i++ {
			answered = append(answered, s.describe("["+strconv.Itoa(i)+"]", value.Index(i)))
		}
	case reflect.Map:
		keys := value.MapKeys()
		for i, key := range keys {
			if i >= maxChildren {
				break
			}
			answered = append(answered, s.describe(formatValue(key), value.MapIndex(key)))
		}
	case reflect.Struct:
		typ := value.Type()
		for i := 0; i < value.NumField() && i < maxChildren; i++ {
			field := typ.Field(i)
			if field.PkgPath != "" {
				// Unexported fields cannot be expanded safely through reflect.
				continue
			}
			answered = append(answered, s.describe(field.Name, value.Field(i)))
		}
	}
	return answered
}

func isExpandable(value reflect.Value) bool {
	switch value.Kind() {
	case reflect.Ptr, reflect.Interface:
		return !value.IsNil()
	case reflect.Slice, reflect.Array:
		return value.Len() > 0
	case reflect.Map:
		return value.Len() > 0
	case reflect.Struct:
		return value.NumField() > 0
	}
	return false
}

// formatValue renders a reflect.Value through kind accessors only: values read
// from unexported fields cannot be passed to Interface().
func formatValue(value reflect.Value) string {
	if !value.IsValid() {
		return "nil"
	}
	switch value.Kind() {
	case reflect.Bool:
		return strconv.FormatBool(value.Bool())
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return strconv.FormatInt(value.Int(), 10)
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64, reflect.Uintptr:
		return strconv.FormatUint(value.Uint(), 10)
	case reflect.Float32, reflect.Float64:
		return strconv.FormatFloat(value.Float(), 'g', -1, 64)
	case reflect.Complex64, reflect.Complex128:
		return strconv.FormatComplex(value.Complex(), 'g', -1, 128)
	case reflect.String:
		return strconv.Quote(value.String())
	case reflect.Chan, reflect.Func:
		return value.Type().String()
	case reflect.Ptr:
		if value.IsNil() {
			return value.Type().String() + " nil"
		}
		return "*" + formatValue(value.Elem())
	case reflect.Interface:
		if value.IsNil() {
			return "nil"
		}
		return formatValue(value.Elem())
	case reflect.Slice:
		if value.IsNil() {
			return value.Type().String() + " nil"
		}
		return value.Type().String() + " len:" + strconv.Itoa(value.Len()) + " cap:" + strconv.Itoa(value.Cap())
	case reflect.Array:
		return value.Type().String() + " len:" + strconv.Itoa(value.Len())
	case reflect.Map:
		if value.IsNil() {
			return value.Type().String() + " nil"
		}
		return value.Type().String() + " len:" + strconv.Itoa(value.Len())
	case reflect.Struct:
		return value.Type().String()
	default:
		return value.Type().String()
	}
}
