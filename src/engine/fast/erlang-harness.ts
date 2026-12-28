import { entryName } from '../driver';
import type { ParamSpec, ValueType } from '../driver';
import type { HarnessCase } from './protocol';

/** Marker printed by the Erlang harness before its external-term payload. */
export const ERLANG_RESULT_MARKER = '__CODEBRO_ERLANG_RESULT__';

/** Helper module compiled once into the VM instance. */
const ERLANG_HARNESS_MODULE = 'codebro_fast_harness';

/**
 * Erlang driver compiled once per worker. `run/4` compiles the user's module in
 * a watched child process (a stall there would otherwise wedge the VM), calls
 * the requested function once per case with the parsed arguments, captures
 * each case's stdout with a minimal IO device, and prints the records as an
 * Erlang external term format byte list. The worker decodes that list instead
 * of asking the VM for JSON: Erlang's own term encoding is exact for atoms,
 * tuples, maps and charlists. The trailing type atom tells the encoder whether
 * a returned node structure must walk back to its array form.
 */
export const ERLANG_HARNESS_SOURCE = `-module(codebro_fast_harness).
-export([run/4]).

run(Source, Function, Cases, Type) ->
    Result =
        case compile_source(Source) of
            {ok, Module} ->
                Records = [run_case(Module, Function, Id, Args, Type) || {Id, Args} <- Cases],
                {ok, Records};
            {error, Message} ->
                {error, Message}
        end,
    io:format("${ERLANG_RESULT_MARKER}~w~n", [binary_to_list(term_to_binary(Result))]).

compile_source(Source) ->
    Parent = self(),
    Pid = spawn(fun() -> Parent ! {self(), compile_module(Source)} end),
    receive
        {Pid, Result} -> Result
    after 25000 ->
        exit(Pid, kill),
        {error, <<"Compilation timed out.">>}
    end.

compile_module(Source) ->
    try
        {ok, Tokens, _EndLocation} = erl_scan:string(Source),
        Forms = split_forms(Tokens, [], []),
        Parsed = [parse_form(Form) || Form <- Forms],
        Options = [deterministic, return_errors, compressed, no_spawn_compiler_process, no_docs],
        case compile:noenv_forms(Parsed, Options) of
            {ok, Module, Binary} ->
                case code:load_binary(Module, "nofile", Binary) of
                    {module, Module} -> {ok, Module};
                    Error -> {error, iolist_to_binary(io_lib:format("~p", [Error]))}
                end;
            {error, Errors, Warnings} ->
                {error, iolist_to_binary(io_lib:format("~p", [{Errors, Warnings}]))}
        end
    catch
        Class:Reason:_Stack ->
            {error, iolist_to_binary(io_lib:format("~p:~p", [Class, Reason]))}
    end.

parse_form(Tokens) ->
    case erl_parse:parse_form(Tokens) of
        {ok, Form} -> Form;
        {error, Error} -> throw(Error)
    end.

split_forms([], [], Acc) -> lists:reverse(Acc);
split_forms([], Current, Acc) -> lists:reverse([lists:reverse(Current) | Acc]);
split_forms([{dot, _} = Token | Rest], Current, Acc) ->
    split_forms(Rest, [], [lists:reverse([Token | Current]) | Acc]);
split_forms([Token | Rest], Current, Acc) ->
    split_forms(Rest, [Token | Current], Acc).

run_case(Module, Function, CaseId, Args, Type) ->
    Device = start_capture(),
    Previous = group_leader(),
    group_leader(Device, self()),
    Outcome =
        try
            {ok, encode_actual(Type, apply(Module, Function, Args))}
        catch
            Kind:Reason:_Stack ->
                {error, iolist_to_binary(io_lib:format("~p:~p", [Kind, Reason]))}
        end,
    group_leader(Previous, self()),
    Device ! {stop, self()},
    Output = receive {captured, Text} -> Text after 5000 -> <<>> end,
    record(CaseId, Outcome, Output).

record(CaseId, {ok, Value}, Output) ->
    #{<<"caseId">> => CaseId, <<"ok">> => true, <<"actual">> => Value, <<"stdout">> => Output};
record(CaseId, {error, Message}, Output) ->
    #{<<"caseId">> => CaseId, <<"ok">> => false, <<"error">> => Message, <<"stdout">> => Output}.

%% Node structures walk back to the array form the expected outputs use.
encode_actual(plain, Value) -> Value;
encode_actual(list_node, Value) -> list_values(Value, []);
encode_actual(list_tree, Value) -> tree_array(Value).

list_values(undefined, Acc) -> lists:reverse(Acc);
list_values(nil, Acc) -> lists:reverse(Acc);
list_values(#{val := V, next := Next}, Acc) -> list_values(Next, [V | Acc]).

tree_array(nil) -> [];
tree_array(undefined) -> [];
tree_array(Root) -> tree_trim(tree_walk([Root], [])).
tree_walk([], Acc) -> Acc;
tree_walk([undefined | Rest], Acc) -> tree_walk(Rest, [undefined | Acc]);
tree_walk([nil | Rest], Acc) -> tree_walk(Rest, [nil | Acc]);
tree_walk([#{val := V, left := L, right := R} | Rest], Acc) ->
    tree_walk(Rest ++ [L, R], [V | Acc]).
tree_trim(List) -> lists:reverse(tree_drop(lists:reverse(List))).
tree_drop([undefined | Tail]) -> tree_drop(Tail);
tree_drop([nil | Tail]) -> tree_drop(Tail);
tree_drop(Tail) -> Tail.

start_capture() ->
    spawn_link(fun() -> capture_loop([]) end).

capture_loop(Acc) ->
    receive
        {io_request, From, ReplyAs, Request} ->
            {Reply, Text} = handle_io(Request),
            From ! {io_reply, ReplyAs, Reply},
            capture_loop([Text | Acc]);
        {stop, From} ->
            From ! {captured, iolist_to_binary(lists:reverse(Acc))}
    end.

handle_io({put_chars, Chars}) -> {ok, Chars};
handle_io({put_chars, _Encoding, Chars}) -> {ok, Chars};
handle_io({put_chars, _Encoding, Module, Function, Args}) -> {ok, apply(Module, Function, Args)};
handle_io({get_line, _Encoding, _Prompt}) -> {eof, []};
handle_io({get_chars, _Encoding, _Prompt, _Count}) -> {eof, []};
handle_io({get_until, _Encoding, _Prompt, _Module, _Function, _Args}) -> {eof, []};
handle_io(_) -> {{error, enotsup}, []}.
`;

/** A per-case record decoded from the Erlang harness payload. */
export interface ErlangCaseRecord {
  caseId: string;
  ok: boolean;
  actual?: unknown;
  error?: string;
  stdout?: string;
}

const ERLANG_ESCAPES: Record<string, string> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

/** Erlang string literal for arbitrary text (octal escapes for other controls). */
function erlangString(value: string): string {
  const escaped = [...value].map((char) => {
    const escape = ERLANG_ESCAPES[char];
    if (escape) return escape;
    const code = char.codePointAt(0) ?? 0;
    return code < 32 ? `\\${code.toString(8).padStart(3, '0')}` : char;
  });
  return `"${escaped.join('')}"`;
}

/**
 * Erlang literal for a parsed JSON argument value. Objects become
 * `maps:from_list/1` calls instead of map literals: the guest expression
 * evaluator (AtomVM's `erl_parse`) rejects `#{...}` in evaluated expressions,
 * while the same literal compiles inside a module.
 */
function erlangLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'undefined';
  if (typeof value === 'boolean' || typeof value === 'number') return JSON.stringify(value);
  if (typeof value === 'string') return erlangString(value);
  if (Array.isArray(value)) return `[${value.map(erlangLiteral).join(', ')}]`;
  const entries = Object.entries(value as Record<string, unknown>).map(
    ([key, entry]) => `{${erlangString(key)}, ${erlangLiteral(entry)}}`,
  );
  return `maps:from_list([${entries.join(', ')}])`;
}

/**
 * Erlang literal for a node argument: maps with atom keys (`#{val => ...,
 * next => ...}`), the shape the encoder and the template's `-type` describe.
 * The chain's empty tail is `nil`, Erlang's own end-of-list marker.
 */
function erlangNodeLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'nil';
  if (typeof value !== 'object' || Array.isArray(value)) return erlangLiteral(value);
  const entries = Object.entries(value as Record<string, unknown>).map(
    ([key, entry]) => `{${key}, ${erlangNodeLiteral(entry)}}`,
  );
  return `maps:from_list([${entries.join(', ')}])`;
}

const BARE_ATOM = /^[a-z][a-zA-Z0-9_@]*$/;

/** Erlang atom, quoted only when the name is not a bare lowercase atom. */
function erlangAtom(name: string): string {
  if (BARE_ATOM.test(name)) return name;
  return `'${name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

interface HarnessCallOptions {
  source: string;
  functionName: string;
  cases: HarnessCase[];
  /** The return type: node returns walk back to array form in the harness. */
  returns?: ValueType;
  /** The problem's parameter types; node arguments become atom-keyed maps. */
  params?: ParamSpec[];
}

/** The harness encoder atom for a return type. */
function encoderType(returns: ValueType | undefined): string {
  if (returns === 'ListNode') return 'list_node';
  if (returns === 'TreeNode') return 'list_tree';
  return 'plain';
}

/** One case argument literal: node types get atom keys, the rest pass through. */
function caseArgument(arg: unknown, type: ParamSpec['type'] | undefined): string {
  if (type === 'ListNode' || type === 'TreeNode') return erlangNodeLiteral(arg);
  return erlangLiteral(arg);
}

/**
 * The module wrapper for a solution source. Stored solutions carry the entry
 * point alone; the harness synthesizes the module declaration and export so
 * the same source compiles whether it arrives bare or brings its own header.
 */
export function wrapErlangModule(source: string, functionName: string, arity: number): string {
  if (/^-(module|export)\b/.test(source.trimStart())) return source;
  const entry = entryName('erlang', functionName);
  return `-module(solution).\n-export([${entry}/${arity}]).\n\n${source}`;
}

/** The `eval_erlang` expression that compiles and runs one request. */
export function buildErlangHarnessCall({ source, functionName, cases, returns, params }: HarnessCallOptions): string {
  const entry = entryName('erlang', functionName);
  source = wrapErlangModule(source, functionName, params?.length ?? 0);
  const casePairs = cases
    .map((testCase) => {
      const args = testCase.args
        .map((arg, index) => caseArgument(arg, params?.[index]?.type))
        .join(', ');
      return `{${erlangString(testCase.caseId)}, [${args}]}`;
    })
    .join(', ');
  return `${ERLANG_HARNESS_MODULE}:run(${erlangString(source)}, ${erlangAtom(entry)}, [${casePairs}], ${encoderType(returns)}).`;
}

/* ------------------------------ Source handling ------------------------------ */

/** Skips a quoted Erlang string or atom, honoring backslash escapes. */
function skipQuoted(code: string, start: number, quote: string): number {
  let index = start + 1;
  while (index < code.length) {
    const char = code[index];
    if (char === '\\') {
      index += 2;
      continue;
    }
    index += 1;
    if (char === quote) return index;
  }
  return index;
}

/** Whether the last significant Erlang token is a form-terminating dot. */
function endsWithFormDot(code: string): boolean {
  let last = '';
  let index = 0;
  while (index < code.length) {
    const char = code[index];
    if (char === '%') {
      const newline = code.indexOf('\n', index);
      index = newline < 0 ? code.length : newline + 1;
      continue;
    }
    if (char === '"' || char === "'") {
      index = skipQuoted(code, index, char);
      last = char;
      continue;
    }
    if (char === '$') {
      index += 2;
      last = '$';
      continue;
    }
    if (!/\s/.test(char)) last = char;
    index += 1;
  }
  return last === '.';
}

/** Completes a truncated final form, which the AtomVM compiler cannot handle. */
export function normalizeErlangSource(code: string): string {
  return endsWithFormDot(code) ? code : `${code}\n.`;
}

/* ------------------------------ Term decoding ------------------------------ */

const ATOM_VALUES: Record<string, unknown> = { true: true, false: false, nil: null, undefined: null };

function decodeAtom(name: string): unknown {
  return Object.hasOwn(ATOM_VALUES, name) ? ATOM_VALUES[name] : name;
}

/** A list of printable character codes is an Erlang string; anything else stays a list. */
function normalizeList(values: unknown[]): unknown {
  const printable =
    values.length > 0 &&
    values.every(
      (value) => typeof value === 'number' && Number.isInteger(value) && value >= 32 && value <= 126,
    );
  return printable ? String.fromCharCode(...(values as number[])) : values;
}

class EtfReader {
  private offset = 0;

  constructor(private readonly bytes: number[]) {}

  readByte(): number {
    if (this.offset >= this.bytes.length) throw new Error('Unexpected end of the Erlang term payload.');
    const byte = this.bytes[this.offset];
    this.offset += 1;
    return byte;
  }

  readU16(): number {
    return (this.readByte() << 8) | this.readByte();
  }

  readU32(): number {
    return (
      ((this.readByte() << 24) | (this.readByte() << 16) | (this.readByte() << 8) | this.readByte()) >>>
      0
    );
  }

  readI32(): number {
    const value = this.readU32();
    return value > 0x7fffffff ? value - 0x100000000 : value;
  }

  readBytes(length: number): number[] {
    const slice = this.bytes.slice(this.offset, this.offset + length);
    if (slice.length !== length) throw new Error('Unexpected end of the Erlang term payload.');
    this.offset += length;
    return slice;
  }

  readText(length: number): string {
    return new TextDecoder().decode(Uint8Array.from(this.readBytes(length)));
  }

  readLatin1(length: number): string {
    return this.readBytes(length)
      .map((byte) => String.fromCharCode(byte))
      .join('');
  }

  readFloat(): number {
    const view = new DataView(new ArrayBuffer(8));
    for (let index = 0; index < 8; index += 1) view.setUint8(index, this.readByte());
    return view.getFloat64(0, false);
  }

  readBig(digits: number): unknown {
    const sign = this.readByte();
    let value = 0n;
    for (let index = 0; index < digits; index += 1) {
      value |= BigInt(this.readByte()) << BigInt(8 * index);
    }
    const signed = sign === 1 ? -value : value;
    return signed >= BigInt(Number.MIN_SAFE_INTEGER) && signed <= BigInt(Number.MAX_SAFE_INTEGER)
      ? Number(signed)
      : signed.toString();
  }

  readTerm(): unknown {
    const tag = this.readByte();
    const reader = TERM_READERS[tag];
    if (!reader) throw new Error(`Unsupported Erlang term tag ${tag}.`);
    return reader(this);
  }
}

function readTuple(reader: EtfReader, arity: number): unknown[] {
  return Array.from({ length: arity }, () => reader.readTerm());
}

/** One small handler per external term tag, so each function stays trivial. */
const TERM_READERS: Record<number, (reader: EtfReader) => unknown> = {
  97: (reader) => reader.readByte(), // SMALL_INTEGER_EXT
  98: (reader) => reader.readI32(), // INTEGER_EXT
  70: (reader) => reader.readFloat(), // NEW_FLOAT_EXT
  100: (reader) => decodeAtom(reader.readLatin1(reader.readU16())), // ATOM_EXT
  118: (reader) => decodeAtom(reader.readText(reader.readU16())), // ATOM_UTF8_EXT
  119: (reader) => decodeAtom(reader.readLatin1(reader.readByte())), // SMALL_ATOM_EXT
  115: (reader) => decodeAtom(reader.readText(reader.readByte())), // SMALL_ATOM_UTF8_EXT
  107: (reader) =>
    normalizeList(Array.from(reader.readLatin1(reader.readU16()), (char) => char.charCodeAt(0))), // STRING_EXT
  108: (reader) => {
    const elements = Array.from({ length: reader.readU32() }, () => reader.readTerm());
    const tail = reader.readTerm();
    return Array.isArray(tail) && tail.length === 0 ? normalizeList(elements) : [...elements, tail];
  }, // LIST_EXT
  106: () => [], // NIL_EXT
  109: (reader) => reader.readText(reader.readU32()), // BINARY_EXT
  104: (reader) => readTuple(reader, reader.readByte()), // SMALL_TUPLE_EXT
  105: (reader) => readTuple(reader, reader.readU32()), // LARGE_TUPLE_EXT
  116: (reader) => {
    const map: Record<string, unknown> = {};
    for (let index = reader.readU32(); index > 0; index -= 1) {
      const key = reader.readTerm();
      map[String(key)] = reader.readTerm();
    }
    return map;
  }, // MAP_EXT
  77: (reader) => {
    const length = reader.readU32();
    reader.readByte();
    return reader.readText(length);
  }, // BIT_BINARY_EXT
  111: (reader) => reader.readBig(reader.readByte()), // SMALL_BIG_EXT
  110: (reader) => reader.readBig(reader.readU32()), // LARGE_BIG_EXT
};

function toCaseRecord(value: unknown): ErlangCaseRecord {
  if (typeof value !== 'object' || value === null) {
    throw new Error('The Erlang harness returned a malformed case record.');
  }
  const record = value as Record<string, unknown>;
  return {
    caseId: String(record.caseId ?? ''),
    ok: record.ok === true,
    actual: record.actual,
    error: typeof record.error === 'string' ? record.error : undefined,
    stdout: typeof record.stdout === 'string' ? record.stdout : '',
  };
}

/** Decodes the harness's `[131, ...]` byte list into the printed term. */
export function parseErlangTermPayload(text: string): unknown {
  const numbers = text.match(/-?\d+/g);
  if (!numbers) throw new Error('The Erlang harness returned no term payload.');
  const bytes = numbers.map(Number);
  return new EtfReader(bytes[0] === 131 ? bytes.slice(1) : bytes).readTerm();
}

/** Per-case records from a `{ok, Records}` payload, or the harness's error. */
export function erlangCaseRecords(payload: unknown): ErlangCaseRecord[] {
  if (!Array.isArray(payload) || payload[0] !== 'ok') {
    const message = Array.isArray(payload) ? payload[1] : payload;
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
  }
  const records = payload[1];
  if (!Array.isArray(records)) throw new Error('The Erlang harness returned malformed case records.');
  return records.map(toCaseRecord);
}
