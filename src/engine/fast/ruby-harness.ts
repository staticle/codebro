import { entryName } from '../driver';
import type { HarnessCase } from './protocol';

interface RubyHarnessInput {
  functionName: string;
  cases: HarnessCase[];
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
export function buildRubyHarness({ functionName, cases }: RubyHarnessInput): string {
  const entry = entryName('ruby', functionName);
  const lookup =
    entry === functionName
      ? `:${entry}`
      : `respond_to?(:${entry}, true) ? :${entry} : :${functionName}`;
  const payload = JSON.stringify(JSON.stringify(cases));
  return `
require 'json'
require 'stringio'
__codebro_cases = JSON.parse(${payload})
__codebro_results = []
__codebro_cases.each do |__codebro_case|
  __codebro_out = StringIO.new
  __codebro_err = StringIO.new
  __codebro_saved = [$stdout, $stderr]
  $stdout, $stderr = __codebro_out, __codebro_err
  __codebro_record = { 'caseId' => __codebro_case['caseId'] }
  begin
    __codebro_value = send(${lookup}, *__codebro_case['args'])
    begin
      __codebro_record['actual'] = JSON.parse(JSON.generate(__codebro_value))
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
