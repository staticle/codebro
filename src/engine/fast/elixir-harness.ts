import { entryName } from '../driver';
import type { ParamSpec, ValueType } from '../driver';
import type { HarnessCase } from './protocol';

/** Printed by the setup script once the user's modules are compiled. */
export const ELIXIR_SETUP_MARKER = '__CODEBRO_SETUP__';
/** Printed by each per-case script with its JSON result. */
export const ELIXIR_RESULT_MARKER = '__CODEBRO_RESULT__';

/** Setup outcome: which modules the user's code defined, or why it failed. */
export interface ElixirSetupRecord {
  ok: boolean;
  modules?: string[];
  error?: string;
}

/** One case's result, printed by the harness after the user function runs. */
export interface ElixirCaseRecord {
  caseId?: string;
  ok: boolean;
  actual?: unknown;
  error?: string;
  stdout?: string;
}

interface ElixirCaseInput {
  testCase: HarnessCase;
  functionName: string;
  /** Modules defined by earlier runs, most recent first. */
  modules: string[];
  /** The problem's return type; node returns are encoded back to array form. */
  returns?: ValueType;
  /** The problem's parameter types; node arguments convert to atom-keyed maps. */
  params?: ParamSpec[];
}

/**
 * Converts a JSON-decoded node argument to the atom-keyed map shape the harness
 * encoder and the template's `@type` declaration describe.
 */
function nodeArgConversion(params: ParamSpec[] | undefined): string {
  const indexes = (params ?? [])
    .map((param, index) => (param.type === 'ListNode' || param.type === 'TreeNode' ? index : -1))
    .filter((index) => index >= 0);
  if (!indexes.length) return '';
  const updates = indexes
    .map((index) => `codebro_args = List.update_at(codebro_args, ${index}, &codebro_atomize.(codebro_atomize, &1))`)
    .join('\n');
  // The walker takes itself as its first argument: an Elixir anonymous function
  // cannot reference the variable it is being bound to.
  return `codebro_atomize = fn atomize, value ->
  if is_map(value) do
    Map.new(value, fn {key, item} ->
      {(if key in ["val", "next", "left", "right"], do: String.to_atom(key), else: key), atomize.(atomize, item)}
    end)
  else
    value
  end
end
${updates}`;
}

/**
 * Encodes a returned value for comparison: node structures walk back to their
 * array form, everything else passes through the JSON-able value.
 */
function outputEncoder(returns: ValueType | undefined): string {
  if (returns === 'ListNode') {
    return `fn codebro_value ->
  walk = fn walk, node, acc ->
    if is_map(node), do: walk.(walk, node[:next], [node[:val] | acc]), else: Enum.reverse(acc)
  end
  walk.(walk, codebro_value, [])
end`;
  }
  if (returns === 'TreeNode') {
    return `fn codebro_value ->
  if is_map(codebro_value) do
    levels = fn levels, queue, acc ->
      case :queue.out(queue) do
        {:empty, _} ->
          acc

        {{:value, node}, rest} ->
          next = if is_map(node), do: :queue.in(node[:right], :queue.in(node[:left], rest)), else: rest
          head = if is_map(node), do: [node[:val] | acc], else: [nil | acc]
          levels.(levels, next, head)
      end
    end

    values = Enum.reverse(levels.(levels, :queue.from_list([codebro_value]), []))
    values |> Enum.reverse() |> Enum.drop_while(&(&1 == nil)) |> Enum.reverse()
  else
    []
  end
end`;
  }
  return 'codebro_jsonable';
}

interface ElixirSetupInput {
  code: string;
  functionName: string;
  /** Argument counts used by the problem's cases, for module discovery. */
  arities: number[];
}

/** Base64 of the UTF-8 bytes; safe inside an Elixir double-quoted string. */
function base64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

/**
 * Formats an Elixir error as text. The stacktrace is passed in because
 * `__STACKTRACE__` is only available inside a rescue/catch clause.
 */
function errorTextHelper(): string {
  return `codebro_error_text = fn codebro_kind, codebro_reason, codebro_stack ->
  try do
    Exception.format(codebro_kind, codebro_reason, codebro_stack)
  rescue
    _ -> inspect({codebro_kind, codebro_reason})
  end
end`;
}

/**
 * Encodes a payload variable as base64 JSON and prints it behind a marker.
 * The worker reads records from the VM's tty instead of the eval return
 * value, so payloads survive even when a return value would be truncated.
 */
function emitMarker(marker: string, payload: string): string {
  return `codebro_encoded =
  try do
    :base64.encode(Jason.encode!(${payload}))
  rescue
    _ -> :base64.encode(Jason.encode!(%{"ok" => false, "error" => inspect(${payload})}))
  end

IO.puts("${marker}" <> codebro_encoded)`;
}

/**
 * Builds the setup script: it evaluates the user's Elixir source (base64
 * embedded so a syntax error is a caught exception, not a wedged VM), then
 * reports the modules it defined that export the problem function.
 */
export function buildElixirSetup({ code, functionName, arities }: ElixirSetupInput): string {
  const entry = entryName('elixir', functionName);
  // Stored solutions carry the entry point alone; the harness synthesizes the
  // module wrapper so the same source evaluates bare or with its own module.
  const source = /^\s*defmodule\b/.test(code) ? code : `defmodule Solution do\n${code}\nend`;
  return `Code.compiler_options(ignore_module_conflict: true)
codebro_source = :base64.decode("${base64(source)}")

${errorTextHelper()}

codebro_names =
  [${JSON.stringify(entry)}]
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
      |> Enum.filter(fn codebro_module ->
        Enum.any?(codebro_names, fn codebro_name ->
          Enum.any?(codebro_arities, fn codebro_arity ->
            function_exported?(codebro_module, codebro_name, codebro_arity)
          end)
        end)
      end)
      |> Enum.map(&Atom.to_string/1)
    %{"ok" => true, "modules" => codebro_modules}
  rescue
    codebro_error ->
      %{"ok" => false, "error" => codebro_error_text.(:error, codebro_error, __STACKTRACE__)}
  catch
    codebro_kind, codebro_reason ->
      %{"ok" => false, "error" => codebro_error_text.(codebro_kind, codebro_reason, __STACKTRACE__)}
  end

${emitMarker(ELIXIR_SETUP_MARKER, 'codebro_setup')}
`;
}

/**
 * Builds one case script. It finds the user's module exporting the problem
 * function (by atom, camelCase or snake_case), calls it with the parsed args
 * while capturing stdout through a StringIO group leader, and prints a result
 * marker that the worker parses.
 */
export function buildElixirCase({ testCase, functionName, modules, returns, params }: ElixirCaseInput): string {
  const entry = entryName('elixir', functionName);
  const payload = base64(JSON.stringify({ caseId: testCase.caseId, args: testCase.args }));
  return `codebro_case = :base64.decode("${payload}") |> Jason.decode!()
codebro_case_id = codebro_case["caseId"]
codebro_args = codebro_case["args"]
codebro_arity = length(codebro_args)

${nodeArgConversion(params)}

${errorTextHelper()}

codebro_names =
  [${JSON.stringify(entry)}]
  |> Enum.flat_map(fn codebro_name -> [codebro_name, Macro.underscore(codebro_name)] end)
  |> Enum.uniq()
  |> Enum.map(&String.to_atom/1)

codebro_find = fn codebro_modules ->
  Enum.find_value(codebro_modules, fn codebro_module ->
    Enum.find_value(codebro_names, fn codebro_name ->
      if function_exported?(codebro_module, codebro_name, codebro_arity) do
        {codebro_module, codebro_name}
      end
    end)
  end)
end

codebro_jsonable = fn codebro_value ->
  try do
    Jason.encode!(codebro_value)
    codebro_value
  rescue
    _ -> inspect(codebro_value)
  end
end

codebro_output = ${outputEncoder(returns)}

codebro_text = fn codebro_text ->
  if String.valid?(codebro_text), do: codebro_text, else: inspect(codebro_text)
end

{:ok, codebro_io} = StringIO.open("")
codebro_group_leader = Process.group_leader()
Process.group_leader(self(), codebro_io)

codebro_outcome =
  try do
    codebro_match =
      codebro_find.(${JSON.stringify(modules)} |> Enum.map(&String.to_atom/1)) ||
        codebro_find.(:code.all_loaded() |> Enum.map(&elem(&1, 0)))

    case codebro_match do
      nil ->
        %{"ok" => false, "error" => "Could not find ${functionName}/" <> Integer.to_string(codebro_arity) <> " in your code. Define it inside a defmodule, for example: defmodule Solution do ... end"}
      {codebro_module, codebro_name} ->
        codebro_value = apply(codebro_module, codebro_name, codebro_args)
        %{"ok" => true, "actual" => codebro_output.(codebro_value)}
    end
  rescue
    codebro_error ->
      %{"ok" => false, "error" => codebro_error_text.(:error, codebro_error, __STACKTRACE__)}
  catch
    codebro_kind, codebro_reason ->
      %{"ok" => false, "error" => codebro_error_text.(codebro_kind, codebro_reason, __STACKTRACE__)}
  end

Process.group_leader(self(), codebro_group_leader)
{_, codebro_stdout} = StringIO.contents(codebro_io)
codebro_outcome = codebro_outcome |> Map.put("caseId", codebro_case_id) |> Map.put("stdout", codebro_text.(codebro_stdout))

${emitMarker(ELIXIR_RESULT_MARKER, 'codebro_outcome')}
`;
}
