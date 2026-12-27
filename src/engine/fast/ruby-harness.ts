import { entryName, usesNodeTypes } from '../driver';
import type { ParamSpec, ValueType } from '../driver';
import type { HarnessCase } from './protocol';

interface RubyHarnessInput {
  functionName: string;
  cases: HarnessCase[];
  /** The problem's parameter types; node arguments convert to node objects. */
  params?: ParamSpec[];
  /** The problem's return type; node returns convert back to array form. */
  returns?: ValueType;
}

/* --------------------------------- Node support --------------------------------- */

/** LeetCode's node classes, above the user's code so it can build them. */
export function rubyNodePrelude(code: string): string {
  const parts: string[] = [];
  if (!/\bclass\s+ListNode\b/.test(code)) {
    parts.push(`class ListNode
  attr_accessor :val, :next
  def initialize(val = nil, next_node = nil)
    @val = val
    @next = next_node
  end
end`);
  }
  if (!/\bclass\s+TreeNode\b/.test(code)) {
    parts.push(`class TreeNode
  attr_accessor :val, :left, :right
  def initialize(val = nil, left = nil, right = nil)
    @val = val
    @left = left
    @right = right
  end
end`);
  }
  return parts.join('\n\n');
}

/** The node converters: hash chains in, array forms out. */
const RUBY_NODE_HELPERS = `def __codebro_list_node(value)
  return nil if value.nil?
  ListNode.new(value['val'], __codebro_list_node(value['next']))
end

def __codebro_tree_node(value)
  return nil if value.nil?
  TreeNode.new(value['val'], __codebro_tree_node(value['left']), __codebro_tree_node(value['right']))
end

def __codebro_list_json(value)
  values = []
  while value.is_a?(ListNode)
    values << value.val
    value = value.next
  end
  values
end

def __codebro_tree_json(root)
  return [] unless root.is_a?(TreeNode)
  values = []
  queue = [root]
  until queue.empty?
    node = queue.shift
    if node.nil?
      values << nil
      next
    end
    values << node.val
    queue << node.left << node.right
  end
  values.pop while values.last.nil?
  values
end

def __codebro_output(value)
  return __codebro_list_json(value) if value.is_a?(ListNode)
  return __codebro_tree_json(value) if value.is_a?(TreeNode)
  value
end`;

/** One conversion line per node-typed parameter; empty when there are none. */
function rubyArgConversion(params: ParamSpec[] | undefined): string {
  const lines: string[] = [];
  (params ?? []).forEach((param, index) => {
    if (param.type === 'ListNode') {
      lines.push(`__codebro_args[${index}] = __codebro_list_node(__codebro_args[${index}])`);
    } else if (param.type === 'TreeNode') {
      lines.push(`__codebro_args[${index}] = __codebro_tree_node(__codebro_args[${index}])`);
    } else if (param.type === 'ListNode[]') {
      lines.push(`__codebro_args[${index}] = __codebro_args[${index}].map { |item| __codebro_list_node(item) }`);
    } else if (param.type === 'TreeNode[]') {
      lines.push(`__codebro_args[${index}] = __codebro_args[${index}].map { |item| __codebro_tree_node(item) }`);
    }
  });
  return lines.map((line) => `  ${line}`).join('\n');
}

/** A per-case record printed by the Ruby harness. */
export interface RubyCaseRecord {
  caseId: string;
  ok: boolean;
  actual?: unknown;
  error?: string;
  stdout?: string;
  stderr?: string;
}

/**
 * Builds the Ruby driver appended after the user's code. It calls the user's
 * method with the parsed arguments, capturing `$stdout`/`$stderr` per case with
 * StringIO, rescuing exceptions, and returns a JSON array as the value of the
 * final expression.
 */
export function buildRubyHarness({ functionName, cases, params, returns }: RubyHarnessInput): string {
  const entry = entryName('ruby', functionName);
  const lookup =
    entry === functionName
      ? `:${entry}`
      : `respond_to?(:${entry}, true) ? :${entry} : :${functionName}`;
  const payload = JSON.stringify(JSON.stringify(cases));
  const nodeUsage = usesNodeTypes(params, returns);
  const conversion = nodeUsage ? rubyArgConversion(params) : '';
  const output = nodeUsage ? '__codebro_output(__codebro_value)' : '__codebro_value';
  return `
require 'json'
require 'stringio'
${nodeUsage ? RUBY_NODE_HELPERS : ''}
__codebro_cases = JSON.parse(${payload})
__codebro_results = []
__codebro_cases.each do |__codebro_case|
  __codebro_out = StringIO.new
  __codebro_err = StringIO.new
  __codebro_saved = [$stdout, $stderr]
  $stdout, $stderr = __codebro_out, __codebro_err
  __codebro_record = { 'caseId' => __codebro_case['caseId'] }
  begin
    __codebro_args = __codebro_case['args']
${conversion}
    __codebro_value = send(${lookup}, *__codebro_args)
    begin
      __codebro_record['actual'] = JSON.parse(JSON.generate(${output}))
    rescue StandardError
      __codebro_record['actual'] = __codebro_value.inspect
    end
    __codebro_record['ok'] = true
  rescue Exception => __codebro_error
    __codebro_record['ok'] = false
    __codebro_record['error'] = "#{__codebro_error.class}: #{__codebro_error.message}"
  ensure
    $stdout, $stderr = __codebro_saved
    __codebro_record['stdout'] = __codebro_out.string
    __codebro_record['stderr'] = __codebro_err.string
  end
  __codebro_results << __codebro_record
end
JSON.generate(__codebro_results)
`;
}
