/**
 * The Elixir programs the BEAM runtime evaluates for analysis and completion.
 *
 * The document crosses into the VM as base64: it is a safe Elixir string
 * literal whatever quotes, heredocs or non-ASCII text the buffer contains.
 * Decoding uses Erlang's `:base64` because `Base.decode64!/1` hangs AtomVM.
 *
 * The Popcorn bridge only carries binaries faithfully (a list or map comes
 * back as its `inspect` text) and escapes quotes twice, so every program
 * prints one JSON string on stdout after `BEAM_RESULT_MARKER` instead:
 * `runtime-worker.ts` parses it into rows of numbers/strings.
 *
 * The analyzers use the compiler front ends that ship in `bundle.avm`
 * (Elixir 1.17.3 and the Erlang OTP 27 modules). Semantic compilation is
 * deliberately narrow: warning-producing compiles wedge AtomVM with no way to
 * interrupt them (see the hang table in `beam-worker.ts`), so:
 *
 * - Elixir buffers that define modules are parsed only. Plain expression
 *   buffers are evaluated, and only `CompileError` is reported (a runtime
 *   exception is not a compile diagnostic).
 * - Erlang modules get `erl_lint` (cheap and structured) and run the full
 *   `:compile.noenv_forms` only when lint is clean. A warning-producing
 *   Erlang compile was measured at ~10 s, so warnings never reach it.
 */
import { DiagnosticSeverity } from '../protocol';

/**
 * The VM prints its result on stdout after this marker. The Popcorn bridge
 * mangles quotes in returned binaries (it escapes them twice), while printed
 * text arrives verbatim, so the programs report through output - the same way
 * the fast runner's harness returns case records.
 */
export const BEAM_RESULT_MARKER = '@@beam-lsp@@';

/** Base64 of the UTF-8 text, for an Erlang `:base64.decode/1` literal. */
function base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** The severity numbers as they appear in the returned rows. */
const ERROR = DiagnosticSeverity.Error;
const WARNING = DiagnosticSeverity.Warning;

/**
 * Encodes rows of numbers and strings as JSON.
 *
 * It is written out because the VM has no guaranteed JSON module and the
 * values are fixed, tiny shapes. Control characters are dropped or escaped
 * first, so a compiler message with a newline cannot produce invalid JSON.
 */
const JSON_ROWS = `
encode = fn
  value when is_integer(value) ->
    Integer.to_string(value)

  value when is_binary(value) ->
    value =
      value
      |> String.to_charlist()
      |> Enum.filter(fn char -> char >= 32 or char in [9, 10, 13] end)
      |> List.to_string()
      |> String.replace("\\\\", "\\\\\\\\")
      |> String.replace("\\"", "\\\\\\"")
      |> String.replace("\\n", "\\\\n")
      |> String.replace("\\r", "\\\\r")
      |> String.replace("\\t", "\\\\t")

    "\\"" <> value <> "\\""
end

json_rows = fn rows ->
  "[" <> Enum.map_join(rows, ",", fn row -> "[" <> Enum.map_join(row, ",", encode) <> "]" end) <> "]"
end
`;

/**
 * Elixir: syntax errors from `Code.string_to_quoted/2` with line and column,
 * then compile-error diagnostics for expression buffers.
 */
export function elixirAnalysis(text: string): string {
  return `
text = :base64.decode("${base64(text)}")

diagnostic = fn line, column, length, message ->
  [line, column, column + max(length, 1), ${ERROR}, "elixir", message]
end

defines_module? = fn ast ->
  {_node, found} =
    Macro.prewalk(ast, false, fn
      {name, _meta, _args} = node, false
      when name in [:defmodule, :def, :defp, :defmacro, :defmacrop, :defguard, :defguardp] ->
        {node, true}

      node, found ->
        {node, found}
    end)

  found
end

diagnostics =
  try do
    case Code.string_to_quoted(text, columns: true) do
      {:ok, ast} ->
        if defines_module?.(ast) do
          []
        else
          try do
            _ = Code.eval_string(text)
            []
          rescue
            # Only compile errors are language-server diagnostics; a runtime
            # exception (undefined function, bad arithmetic, ...) is not.
            error in CompileError ->
              line = Map.get(error, :line) || 1
              [diagnostic.(line - 1, 0, 1, Exception.message(error))]

            _error ->
              []
          end
        end

      {:error, {meta, message, token}} ->
        line = Keyword.get(meta, :line, 1)
        column = Keyword.get(meta, :column, 1)
        token_text = to_string(token)
        message = IO.iodata_to_binary([message, token_text])
        [diagnostic.(line - 1, column - 1, String.length(token_text), message)]
    end
  rescue
    error ->
      [diagnostic.(0, 0, 1, "The Elixir analyzer failed: " <> Exception.message(error))]
  end

${JSON_ROWS}

IO.puts("${BEAM_RESULT_MARKER}" <> json_rows.(diagnostics))
:ok
`;
}

/**
 * Erlang: `erl_scan`/`erl_parse` for syntax, `erl_lint` for errors and
 * warnings, and the compiler only for a lint-clean module.
 */
export function erlangAnalysis(text: string): string {
  return `
text = :base64.decode("${base64(text)}")

diagnostic = fn line, column, message, severity ->
  [line, column, column + 1, severity, "erlang", message]
end

describe = fn module, description ->
  try do
    module.format_error(description) |> to_string()
  rescue
    _ -> inspect(description)
  end
end

location = fn
  meta when is_list(meta) -> Keyword.get(meta, :line, 1)
  line when is_integer(line) -> line
  _ -> 1
end

diagnostics =
  try do
    case :erl_scan.string(String.to_charlist(text)) do
      {:error, {meta, module, description}} ->
        [diagnostic.(location.(meta) - 1, 0, describe.(module, description), ${ERROR})]

      {:ok, tokens, _end} ->
        # A form ends at a dot token; the trailing partial form while typing is
        # dropped instead of being reported as a syntax error on every key.
        forms =
          Enum.chunk_while(
            tokens,
            [],
            fn
              {:dot, _} = token, acc -> {:cont, Enum.reverse([token | acc]), []}
              token, acc -> {:cont, [token | acc]}
            end,
            fn acc -> {:cont, acc} end
          )

        parsed = Enum.map(forms, fn form -> {:erl_parse.parse_form(form), form} end)

        parse_errors =
          for {{:error, {meta, module, description}}, _form} <- parsed do
            diagnostic.(location.(meta) - 1, 0, describe.(module, description), ${ERROR})
          end

        parsed_forms = for {{:ok, form}, _tokens} <- parsed, do: form

        if parse_errors != [] or parsed_forms == [] do
          parse_errors
        else
          {lint_errors, lint_warnings} =
            case :erl_lint.module(parsed_forms, []) do
              {:ok, warnings} -> {[], warnings}
              {:error, errors, warnings} -> {errors, warnings}
            end

          problems = fn groups, severity ->
            for {_file, entries} <- groups,
                {line, module, description} <- entries do
              diagnostic.(line - 1, 0, describe.(module, description), severity)
            end
          end

          lint = problems.(lint_errors, ${ERROR}) ++ problems.(lint_warnings, ${WARNING})

          # A warning-producing compile is the measured AtomVM hang: lint
          # already reported those warnings, so the compiler only sees a
          # clean module (285 ms) and never the slow warning path.
          if lint != [] do
            lint
          else
            options = [
              :return_errors,
              :return_warnings,
              :binary,
              :no_spawn_compiler_process,
              :no_docs,
              :deterministic
            ]

            case :compile.noenv_forms(parsed_forms, options) do
              {:ok, _module, _binary} ->
                []

              {:ok, _module, _binary, warnings} ->
                problems.(warnings, ${WARNING})

              {:error, errors, warnings} ->
                problems.(errors, ${ERROR}) ++ problems.(warnings, ${WARNING})

              other ->
                [diagnostic.(0, 0, "The Erlang compiler returned " <> inspect(other), ${ERROR})]
            end
          end
        end
    end
  rescue
    error ->
      [diagnostic.(0, 0, "The Erlang analyzer failed: " <> Exception.message(error), ${ERROR})]
  end

${JSON_ROWS}

IO.puts("${BEAM_RESULT_MARKER}" <> json_rows.(diagnostics))
:ok
`;
}

/**
 * Completion for both languages, from the modules the runtime has loaded.
 *
 * `word` is the text before the cursor (`Enum.ma`, `lists:`, `Map`). A module
 * prefix lists loaded modules; an exact module followed by `.` or `:` lists
 * its functions. Elixir modules answer `__info__(:functions)`, Erlang modules
 * `module_info(:exports)`. Rows are `[label, kind]`.
 */
export function completionProgram(word: string): string {
  return `
word = :base64.decode("${base64(word)}")

{module_part, function_part} =
  case String.split(word, [".", ":"], parts: 2) do
    [module, function] -> {module, function}
    [module] -> {module, ""}
  end

display = fn module ->
  module |> Atom.to_string() |> String.replace_prefix("Elixir.", "")
end

loaded = :code.all_loaded() |> Enum.map(fn {module, _file} -> module end)

items =
  try do
    if module_part == "" do
      []
    else
      modules =
        loaded
        |> Enum.map(fn module -> {module, display.(module)} end)
        |> Enum.filter(fn {_module, name} -> String.starts_with?(name, module_part) end)
        |> Enum.sort_by(fn {_module, name} -> name end)

      exact = Enum.find(modules, fn {_module, name} -> name == module_part end)

      wants_functions? =
        exact != nil and
          (function_part != "" or String.ends_with?(word, ".") or String.ends_with?(word, ":"))

      if wants_functions? do
        {module, _name} = exact

        functions =
          try do
            apply(module, :__info__, [:functions])
          rescue
            _ ->
              try do
                apply(module, :module_info, [:exports])
              rescue
                _ -> []
              end
          end

        functions
        |> Enum.reject(fn {name, _arity} -> name == :module_info end)
        |> Enum.uniq()
        |> Enum.filter(fn {name, _arity} ->
          String.starts_with?(Atom.to_string(name), function_part)
        end)
        |> Enum.sort()
        |> Enum.map(fn {name, arity} ->
          [Atom.to_string(name) <> "/" <> Integer.to_string(arity), 3]
        end)
      else
        modules
        |> Enum.take(100)
        |> Enum.map(fn {_module, name} -> [name, 9] end)
      end
    end
  rescue
    _error -> []
  end

${JSON_ROWS}

IO.puts("${BEAM_RESULT_MARKER}" <> json_rows.(items))
:ok
`;
}
