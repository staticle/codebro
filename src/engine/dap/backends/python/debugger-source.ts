/**
 * The Python side of the wasm debug backend.
 *
 * Pyodide runs CPython in wasm, so `sys.settrace` is available and is the
 * whole debugger: the trace function checks breakpoints and step state, and
 * when it stops it calls the JS host through `__codebro_host_stopped`, which
 * blocks until the DAP client resumes the program. While blocked, the backend
 * answers inspection requests by calling the helper functions below, so every
 * frame, variable and evaluation stays in the interpreter that owns the frame.
 *
 * The module is compiled with its own filename (`<codebro-debug>`); the trace
 * function only traces frames from the program's file, so both the helpers and
 * the expressions evaluated in a frame stay invisible to it.
 *
 * Values cross the JS boundary as JSON strings: a Python dict returned to JS
 * would be a proxy with a lifetime to manage, and the DAP payloads are plain
 * JSON anyway. The DAP `variablesReference` space is owned here too - locals
 * scopes and expanded values get ids from one counter - so the JS side never
 * needs to know how references are laid out.
 */
export const DEBUGGER_SOURCE = String.raw`"""Debugger runtime for codebro's wasm Python backend."""

import json as _json
import sys as _sys
import traceback as _traceback

_MAX_VALUE_CHARS = 240
_MAX_CHILDREN = 200
_FIRST_REFERENCE = 1000

_state = {
    'filename': '',
    'code': None,
    'breakpoints': {},
    'step': None,
    'step_depth': 0,
    'stop_on_entry': False,
    'current_frame': None,
    'evaluating': False,
}
_frame_ids = {}
_locals_references = {}
_references = {}
_next_reference = [_FIRST_REFERENCE]


def __codebro_prepare(source, filename, stop_on_entry):
    _state['filename'] = filename
    _state['stop_on_entry'] = bool(stop_on_entry)
    line_count = source.count('\n') + 1
    try:
        _state['code'] = compile(source, filename, 'exec')
    except SyntaxError as error:
        return _json.dumps({
            'ok': False,
            'error': ''.join(_traceback.format_exception_only(type(error), error)).strip(),
        })
    return _json.dumps({'ok': True, 'lines': line_count})


def __codebro_set_breakpoints(spec):
    entries = _json.loads(spec)
    _state['breakpoints'] = {
        int(entry['line']): entry.get('condition') or None for entry in entries
    }
    return _json.dumps({'ok': True})


def __codebro_repr(value):
    try:
        text = repr(value)
    except BaseException:
        text = '<%s object>' % type(value).__name__
    if len(text) > _MAX_VALUE_CHARS:
        text = text[:_MAX_VALUE_CHARS - 3] + '...'
    return text


def __codebro_expandable(value):
    if isinstance(value, (str, bytes, bytearray)):
        return False
    if isinstance(value, (dict, list, tuple, set, frozenset)):
        return len(value) > 0
    return hasattr(value, '__dict__') and not callable(value)


def __codebro_new_reference(entry):
    reference = _next_reference[0]
    _next_reference[0] += 1
    _references[reference] = entry
    return reference


def __codebro_entry(name, value, frame_id, expression):
    expandable = __codebro_expandable(value)
    return {
        'name': name,
        'value': __codebro_repr(value),
        'type': type(value).__name__,
        'variablesReference': (
            __codebro_new_reference(('children', frame_id, expression)) if expandable else 0
        ),
        'evaluateName': expression,
    }


def __codebro_capture(frame):
    _frame_ids.clear()
    _locals_references.clear()
    _references.clear()
    _next_reference[0] = _FIRST_REFERENCE
    ordered = []
    current = frame
    while current is not None:
        if current.f_code.co_filename == _state['filename']:
            ordered.append(current)
        current = current.f_back
    for index, item in enumerate(ordered, 1):
        _frame_ids[index] = item
        _locals_references[index] = __codebro_new_reference(('locals', index))


def __codebro_scope(frame_id):
    reference = _locals_references.get(int(frame_id), 0)
    return _json.dumps({'name': 'Locals', 'variablesReference': reference})


def __codebro_frames():
    frames = []
    for index in sorted(_frame_ids):
        frame = _frame_ids[index]
        frames.append({
            'id': index,
            'name': frame.f_code.co_name,
            'line': frame.f_lineno,
        })
    return _json.dumps(frames)


def __codebro_locals(frame_id):
    frame = _frame_ids.get(int(frame_id))
    if frame is None:
        return '[]'
    entries = []
    for name in list(frame.f_locals.keys()):
        try:
            value = frame.f_locals[name]
        except BaseException:
            continue
        entries.append(__codebro_entry(str(name), value, int(frame_id), str(name)))
    return _json.dumps(entries)


def __codebro_children(frame_id, expression):
    frame = _frame_ids.get(frame_id)
    if frame is None:
        return '[]'
    try:
        value = __codebro_eval_in(frame, expression, 'eval')
    except BaseException:
        return '[]'
    entries = []
    if isinstance(value, dict):
        for key, item in list(value.items()):
            entries.append(__codebro_entry(str(key), item, frame_id, '%s[%r]' % (expression, key)))
    elif isinstance(value, (set, frozenset)):
        for index, item in enumerate(list(value)):
            entries.append(__codebro_entry(str(index), item, frame_id, 'list(%s)[%d]' % (expression, index)))
    elif isinstance(value, (list, tuple)):
        for index, item in enumerate(list(value)):
            entries.append(__codebro_entry(str(index), item, frame_id, '%s[%d]' % (expression, index)))
    else:
        for attribute in dir(value):
            if attribute.startswith('__'):
                continue
            try:
                item = getattr(value, attribute)
            except BaseException:
                continue
            entries.append(__codebro_entry(attribute, item, frame_id, '%s.%s' % (expression, attribute)))
    return _json.dumps(entries[:_MAX_CHILDREN])


def __codebro_variables(reference):
    entry = _references.get(int(reference))
    if entry is None:
        return '[]'
    if entry[0] == 'locals':
        return __codebro_locals(entry[1])
    return __codebro_children(entry[1], entry[2])


def __codebro_eval_in(frame, expression, mode):
    previous = _state['evaluating']
    _state['evaluating'] = True
    try:
        return eval(compile(expression, '<codebro-eval>', mode), frame.f_globals, frame.f_locals)
    finally:
        _state['evaluating'] = previous


def __codebro_evaluate(expression, frame_id):
    frame = _frame_ids.get(int(frame_id or 0))
    if frame is None:
        frame = _state['current_frame']
    if frame is None:
        return _json.dumps({'error': 'The debugger is not stopped in a frame'})
    resolved = 0
    for identifier, candidate in _frame_ids.items():
        if candidate is frame:
            resolved = identifier
            break
    try:
        value = __codebro_eval_in(frame, expression, 'eval')
    except SyntaxError:
        try:
            __codebro_eval_in(frame, expression, 'exec')
        except BaseException as error:
            return _json.dumps({'error': '%s: %s' % (type(error).__name__, error)})
        return _json.dumps({'result': '', 'type': 'NoneType', 'variablesReference': 0})
    except BaseException as error:
        return _json.dumps({'error': '%s: %s' % (type(error).__name__, error)})
    expandable = __codebro_expandable(value)
    return _json.dumps({
        'result': __codebro_repr(value),
        'type': type(value).__name__,
        'variablesReference': (
            __codebro_new_reference(('children', resolved, expression)) if expandable else 0
        ),
    })


def __codebro_condition(frame, condition):
    if not condition:
        return True
    try:
        return bool(__codebro_eval_in(frame, condition, 'eval'))
    except BaseException:
        return True


def __codebro_depth(frame):
    depth = 0
    while frame is not None:
        depth += 1
        frame = frame.f_back
    return depth


def __codebro_stop(frame, reason):
    _state['current_frame'] = frame
    __codebro_capture(frame)
    command = 'continue'
    try:
        command = __codebro_host_stopped(reason) or 'continue'
    except BaseException:
        command = 'continue'
    finally:
        _state['current_frame'] = None
        _frame_ids.clear()
        _locals_references.clear()
        _references.clear()
    if command == 'continue':
        _state['step'] = None
    elif command == 'next':
        _state['step'] = 'next'
        _state['step_depth'] = __codebro_depth(frame)
    elif command == 'stepIn':
        _state['step'] = 'in'
        _state['step_depth'] = __codebro_depth(frame)
    elif command == 'stepOut':
        _state['step'] = 'out'
        _state['step_depth'] = __codebro_depth(frame)


def __codebro_trace(frame, event, arg):
    if _state['evaluating']:
        return None
    if frame.f_code.co_filename != _state['filename']:
        return None
    if event == 'call':
        return __codebro_trace
    if event == 'return':
        if _state['current_frame'] is frame:
            _state['current_frame'] = None
        return __codebro_trace
    if event != 'line':
        return __codebro_trace
    line = frame.f_lineno
    reason = None
    if line in _state['breakpoints'] and __codebro_condition(frame, _state['breakpoints'][line]):
        reason = 'breakpoint'
    elif _state['stop_on_entry']:
        _state['stop_on_entry'] = False
        reason = 'entry'
    elif _state['step'] is not None:
        depth = __codebro_depth(frame)
        if _state['step'] == 'in':
            reason = 'step'
        elif _state['step'] == 'next' and depth <= _state['step_depth']:
            reason = 'step'
        elif _state['step'] == 'out' and depth < _state['step_depth']:
            reason = 'step'
    if reason is not None:
        __codebro_stop(frame, reason)
    return __codebro_trace


def __codebro_run():
    code = _state['code']
    if code is None:
        return _json.dumps({'ok': False, 'error': 'The Python program was not compiled'})
    module_globals = {
        '__name__': '__main__',
        '__file__': _state['filename'],
        '__builtins__': __builtins__,
    }
    previous = _sys.gettrace()
    _sys.settrace(__codebro_trace)
    try:
        exec(code, module_globals)
        return _json.dumps({'ok': True})
    except SystemExit as error:
        code_value = error.code
        return _json.dumps({
            'ok': True,
            'exit': True,
            'code': code_value if isinstance(code_value, int) else 0,
        })
    except BaseException:
        return _json.dumps({'ok': False, 'error': _traceback.format_exc()})
    finally:
        _sys.settrace(previous)
        _state['current_frame'] = None
        _state['step'] = None
        _frame_ids.clear()
        _locals_references.clear()
        _references.clear()
`;
