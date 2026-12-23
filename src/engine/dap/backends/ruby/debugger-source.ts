/**
 * Ruby-side debugger evaluated inside the ruby.wasm instance.
 *
 * The JS backend evaluates this once at launch, then calls `run` with the
 * program. A TracePoint drives everything: every event updates the binding
 * stack, a line in the debugged file checks the breakpoint table and the
 * stepping mode, and a stop marshals frames, locals and bindings to JSON,
 * hands them to the JS hook (which blocks in `host.stopped`), and applies the
 * resume command the hook returns. While a stop is being served the trace is
 * disabled, so the nested `vm.eval` a DAP `evaluate` request performs cannot
 * re-enter the debugger.
 */
export const RUBY_DEBUGGER_SOURCE = `
require 'json'
require 'js'

module CodebroDebugger
  Frame = Struct.new(:binding, :path, :label, :line)

  class Session
    MAX_VALUE_LENGTH = 600

    def initialize(path, stop_on_entry)
      @path = path
      @breakpoints = {}
      @frames = []
      @mode = stop_on_entry ? :step : :run
      @entry = stop_on_entry
      @step_depth = 0
      @trace = nil
    end

    # Replaces the breakpoint table. Entries are { 'line' => n, 'condition' => s }.
    def apply_breakpoints(entries)
      updated = {}
      Array(entries).each do |entry|
        next unless entry.is_a?(Hash)
        line = entry['line'].to_i
        next if line <= 0
        updated[line] = entry['condition']
      end
      @breakpoints = updated
    end

    def run(source, breakpoints)
      apply_breakpoints(breakpoints)
      install
      @trace.enable
      begin
        eval(source, TOPLEVEL_BINDING, @path)
      rescue SystemExit
        nil
      ensure
        @trace.disable
      end
    end

    # Runs an expression in the binding of the stopped frame. Called through a
    # nested vm.eval from JS while the trace is blocked serving a stop.
    def evaluate(frame_index, expression)
      binding = ($__codebro_bindings || [])[frame_index.to_i] || ($__codebro_bindings || []).first
      return 'No frame is available to evaluate in.' unless binding
      render(binding.eval(expression))
    rescue Exception => error
      "#{error.class}: #{error.message}"
    end

    private

    def install
      @trace = TracePoint.new(:line, :call, :return, :b_call, :b_return) do |tp|
        @trace.disable
        begin
          handle(tp)
        ensure
          @trace.enable
        end
      end
    end

    def handle(tp)
      case tp.event
      when :call
        @frames << Frame.new(tp.binding, tp.path, tp.method_id.to_s, tp.lineno)
      when :b_call
        @frames << Frame.new(tp.binding, tp.path, "block in #{tp.method_id}", tp.lineno)
      when :return, :b_return
        @frames.pop
      when :line
        return unless tp.path == @path
        return unless stop_here?(tp)
        stop(tp)
      end
    end

    def stop_here?(tp)
      if @breakpoints.key?(tp.lineno)
        condition = @breakpoints[tp.lineno]
        return true if condition.nil? || condition.empty? || condition_holds?(condition, tp.binding)
      end
      return true if @mode == :step
      return false unless @mode == :next || @mode == :out
      depth = program_depth
      @mode == :next ? depth <= @step_depth : depth < @step_depth
    end

    # Frames of the program itself: the trace handler's own frames live in
    # another file.
    def program_depth
      caller_locations(0).count { |location| location.path == @path }
    end

    def condition_holds?(condition, binding)
      value = binding.eval(condition)
      value ? true : false
    rescue Exception
      false
    end

    def stop(tp)
      state = build_state(tp)
      reply = JSON.parse(JS.global.call(:__codebro_stop, JSON.generate(state)).to_s)
      apply_breakpoints(reply['breakpoints']) if reply.key?('breakpoints')
      depth = state['depth']
      case reply['command']
      when 'next'
        @mode = :next
        @step_depth = depth
      when 'stepIn'
        @mode = :step
      when 'stepOut'
        @mode = :out
        @step_depth = depth
      else
        @mode = :run
      end
      @entry = false
    rescue Exception
      @mode = :run
    end

    def build_state(tp)
      locations = caller_locations(0).select { |location| location.path == @path }
      bindings = []
      frames = locations.each_with_index.map do |location, index|
        binding = index.zero? ? tp.binding : binding_for(location)
        bindings << binding
        {
          'name' => location.label,
          'path' => location.path,
          'line' => location.lineno,
          'column' => 1,
          'locals' => binding ? local_entries(binding) : []
        }
      end
      $__codebro_bindings = bindings
      {
        'reason' => reason_for(tp),
        'depth' => locations.length,
        'frames' => frames
      }
    end

    def reason_for(tp)
      return 'breakpoint' if @breakpoints.key?(tp.lineno)
      return 'entry' if @entry
      'step'
    end

    def binding_for(location)
      label = location.label.to_s
      @frames.reverse_each do |frame|
        next unless frame.binding
        next unless label.include?(frame.label.to_s) || frame.label.to_s.include?(label)
        return frame.binding
      end
      nil
    end

    def local_entries(binding)
      binding.local_variables.filter_map do |name|
        text = name.to_s
        next if text.start_with?('__codebro')
        begin
          value = binding.local_variable_get(name)
          { 'name' => text, 'value' => render(value), 'type' => value.class.name }
        rescue Exception => error
          { 'name' => text, 'value' => "<#{error.class}>", 'type' => nil }
        end
      end
    end

    def render(value)
      text = value.inspect
      text.length > MAX_VALUE_LENGTH ? "#{text[0, MAX_VALUE_LENGTH]}..." : text
    rescue Exception
      "<uninspectable #{value.class}>"
    end
  end
end
`;
