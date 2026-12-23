/**
 * Source snippets the BEAM debug backend evaluates inside AtomVM.
 *
 * The bundle is Popcorn's Elixir system: `Module.call(process, [action, code])`
 * evaluates `code` in the VM. Compilation and execution are separate calls so
 * breakpoints can be installed after the modules exist but before their code
 * runs; each call prints a marker line the backend parses from the runtime's
 * stdout, because AtomVM's `inspect/1` truncates long binaries.
 */

/** Result record of the compile step. */
export interface BeamSetupRecord {
  ok: boolean;
  modules?: string[];
  entry?: { module: string; function: string; arity: number } | null;
  error?: string;
}

/** Base64 of the UTF-8 bytes; safe inside a double-quoted string literal. */
function base64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

/* ------------------------------------ Elixir ------------------------------------ */

interface ElixirSetupInput {
  code: string;
  /** Problem entry point, when the session comes from a problem workspace. */
  functionName?: string;
  /** Argument counts of the problem's cases, for module discovery. */
  arities: number[];
}

/**
 * Compiles the user's Elixir source and reports the modules it defined plus
 * the module/function that matches the problem entry point. It runs at launch,
 * so the source's top-level code executes before any breakpoint is armed -
 * exactly like the fast runner's setup.
 */
export function elixirSetupScript({ code, functionName, arities }: ElixirSetupInput): string {
  const names = functionName ? [functionName] : [];
  return `Code.compiler_options(ignore_module_conflict: true)
codebro_source = :base64.decode("${base64(code)}")

codebro_names =
  ${JSON.stringify(names)}
  |> Enum.flat_map(fn codebro_name -> [codebro_name, Macro.underscore(codebro_name)] end)
  |> Enum.map(&String.to_atom/1)

codebro_arities = ${JSON.stringify(arities)}

codebro_setup =
  try do
    codebro_before = :code.all_loaded() |> Enum.map(&elem(&1, 0))
    _ = Code.eval_string(codebro_source)
    codebro_modules =
      :code.all_loaded()
      |> Enum.map(&elem(&1, 0))
      |> Enum.reject(&Enum.member?(codebro_before, &1))
    codebro_match =
      Enum.find_value(codebro_modules, fn codebro_module ->
        Enum.find_value(codebro_names, fn codebro_name ->
          Enum.find_value(codebro_arities, fn codebro_arity ->
            if function_exported?(codebro_module, codebro_name, codebro_arity) do
              %{
                "module" => Atom.to_string(codebro_module),
                "function" => Atom.to_string(codebro_name),
                "arity" => codebro_arity
              }
            end
          end)
        end)
      end)
    %{"ok" => true, "modules" => Enum.map(codebro_modules, &Atom.to_string/1), "entry" => codebro_match}
  rescue
    codebro_error ->
      %{"ok" => false, "error" => Exception.format(:error, codebro_error, __STACKTRACE__)}
  catch
    codebro_kind, codebro_reason ->
      %{"ok" => false, "error" => Exception.format(codebro_kind, codebro_reason, __STACKTRACE__)}
  end

:base64.encode(Jason.encode!(codebro_setup))
`;
}

/** Runs the user's source as a script (no problem workspace). */
export function elixirScriptSource(code: string): string {
  return `codebro_source = :base64.decode("${base64(code)}")
_ = Code.eval_string(codebro_source)
:ok
`;
}

/** Calls the problem entry point with the first case's arguments. */
export function elixirCallSource(entry: {
  module: string;
  function: string;
  args: unknown[];
}): string {
  const payload = base64(JSON.stringify(entry));
  return `codebro_payload = :base64.decode("${payload}") |> Jason.decode!()
codebro_module = String.to_existing_atom(codebro_payload["module"])
codebro_function = String.to_existing_atom(codebro_payload["function"])
_ = apply(codebro_module, codebro_function, codebro_payload["args"])
:ok
`;
}

/** Module names a source defines, as BEAM atoms ("Elixir.Name"). */
export function elixirModulesInSource(code: string): string[] {
  const names = new Set<string>();
  for (const match of code.matchAll(/defmodule\s+([A-Z][A-Za-z0-9_.]*)/g)) {
    names.add(`Elixir.${match[1]}`);
  }
  return [...names];
}

/* ------------------------------------ Erlang ------------------------------------ */

const ERLANG_ESCAPES: Record<string, string> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

/** Erlang string literal for arbitrary text. */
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
 * Erlang literal for a parsed JSON argument. Objects become
 * `maps:from_list/1` calls because the bundle's expression evaluator rejects
 * map literals.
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

/** Atom literal for a module or function name. */
function erlangAtom(name: string): string {
  return /^[a-z][a-zA-Z0-9_@]*$/.test(name)
    ? name
    : `'${name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** Calls an Erlang entry point with arguments. */
export function erlangCallSource(entry: {
  module: string;
  function: string;
  args: unknown[];
}): string {
  const args = entry.args.map(erlangLiteral).join(', ');
  return `apply(${erlangAtom(entry.module)}, ${erlangAtom(entry.function)}, [${args}]).`;
}

/** Module name an Erlang source declares, as a plain atom name. */
export function erlangModuleInSource(code: string): string | null {
  const match = /^\s*-\s*module\s*\(\s*'?([A-Za-z0-9_@.]+)'?\s*\)/m.exec(code);
  return match ? match[1] : null;
}

/** Parses the atom the eval bridge returns for a loaded Erlang module. */
export function parseErlangModuleReply(reply: unknown): string | null {
  const text = typeof reply === 'string' ? reply : String(reply ?? '');
  const match = /^:?'?([A-Za-z0-9_@.]+)'?$/.exec(text.trim());
  return match ? match[1] : null;
}
