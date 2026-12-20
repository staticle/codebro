import AddIcon from '@mui/icons-material/Add';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CodeIcon from '@mui/icons-material/Code';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import TerminalIcon from '@mui/icons-material/Terminal';
import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  IconButton,
  OutlinedInput,
  Tooltip,
  Typography,
} from '@mui/material';
import { memo, useEffect, useState, type ElementType, type ReactNode } from 'react';
import { colors } from '../theme';
import type {
  CaseResult,
  CaseStatus,
  ConsoleLine,
  Problem,
  RunResult,
  TestCase,
} from '../types';

interface TestPanelProps {
  problem: Problem;
  cases: TestCase[];
  /** True while the problem's case pages are still loading in the background. */
  casesLoading?: boolean;
  activeCaseId: string;
  results?: RunResult;
  running: boolean;
  consoleLines: ConsoleLine[];
  /** The debugger dock, rendered as its own tab next to the test results. */
  debug: ReactNode;
  debugOpen: boolean;
  onDebugChange(open: boolean): void;
  onSelectCase(id: string): void;
  onAddCase(): void;
  onUpdateCase(testCase: TestCase): void;
  onRunCase(id: string): void;
}

type TestPanelTab = 'testcase' | 'result';

interface StatusMeta {
  label: string;
  color: string;
  Icon: ElementType;
}

const MONO = '"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';

const ROOT_SX = {
  height: '100%',
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: colors.panel,
  overflow: 'hidden',
} as const;

const TABS_SX = {
  height: 34,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'stretch',
  px: 1,
  borderBottom: `1px solid ${colors.border}`,
} as const;

const ARG_INPUT_SX = {
  height: 30,
  fontFamily: MONO,
  fontSize: 12,
  borderRadius: 1,
  backgroundColor: colors.editor,
  '& input': { py: 0.5, px: 1 },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.textMuted },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: colors.orange, borderWidth: 1 },
} as const;

const RUN_BUTTON_SX = {
  height: 26,
  px: 1.75,
  borderRadius: 1,
  fontSize: 12,
  backgroundColor: colors.panelAlt,
  color: colors.text,
  border: `1px solid ${colors.border}`,
  '&:hover': { backgroundColor: colors.hover },
  '&.Mui-disabled': { color: colors.textMuted },
} as const;

const CASE_META: Record<CaseStatus, StatusMeta> = {
  pass: { label: 'Passed', color: colors.green, Icon: CheckCircleIcon },
  fail: { label: 'Failed', color: colors.hard, Icon: CancelIcon },
  error: { label: 'Error', color: colors.hard, Icon: ErrorOutlineIcon },
  timeout: { label: 'Timeout', color: colors.medium, Icon: HourglassEmptyIcon },
};

const CONSOLE_COLORS: Record<ConsoleLine['method'], string> = {
  log: colors.textSecondary,
  warn: colors.medium,
  error: colors.hard,
  info: colors.blue,
  result: colors.green,
  debug: colors.textMuted,
};

const OVERALL_META: Record<CaseStatus, StatusMeta> = {
  pass: { label: 'Accepted', color: colors.green, Icon: CheckCircleIcon },
  fail: { label: 'Wrong Answer', color: colors.hard, Icon: CancelIcon },
  error: { label: 'Runtime Error', color: colors.hard, Icon: ErrorOutlineIcon },
  timeout: { label: 'Time Limit Exceeded', color: colors.medium, Icon: HourglassEmptyIcon },
};

function overallMeta(results: RunResult): StatusMeta {
  const meta = OVERALL_META[results.status];
  if (results.status === 'error' && results.compileError) return { ...meta, label: 'Compile Error' };
  return meta;
}

function PanelTab({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick(): void;
}) {
  return (
    <ButtonBase
      onClick={onClick}
      role="tab"
      aria-selected={active}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.6,
        px: 1.5,
        height: 34,
        fontSize: 12.5,
        fontWeight: 500,
        color: active ? colors.text : colors.textMuted,
        borderBottom: `2px solid ${active ? colors.orange : 'transparent'}`,
        '&:hover': { color: colors.text, backgroundColor: 'rgba(255, 255, 255, 0.03)' },
        '& svg': { fontSize: 15 },
      }}
    >
      {icon}
      {label}
    </ButtonBase>
  );
}

function ResultLine({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        fontFamily: MONO,
        fontSize: 11.5,
        lineHeight: 1.7,
      }}
    >
      <Box component="span" sx={{ minWidth: 60, flexShrink: 0, color: colors.textMuted }}>
        {label}:
      </Box>
      <Box
        component="span"
        sx={{ color: color ?? colors.textSecondary, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
      >
        {value}
      </Box>
    </Box>
  );
}

function ConditionalLine({
  show,
  label,
  value,
  color,
}: {
  show: boolean;
  label: string;
  value: string;
  color?: string;
}) {
  if (!show) return null;
  return <ResultLine label={label} value={value} color={color} />;
}

function DurationLabel({ durationMs }: { durationMs?: number }) {
  if (durationMs == null) return null;
  return (
    <Typography sx={{ fontSize: 10.5, color: colors.textMuted, fontFamily: MONO }}>
      {durationMs} ms
    </Typography>
  );
}

function CaseResultRow({ result, index }: { result: CaseResult; index: number }) {
  const meta = CASE_META[result.status];
  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: 1,
        backgroundColor: colors.panelAlt,
        border: `1px solid ${colors.borderSubtle}`,
        borderLeft: `3px solid ${meta.color}`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>Case {index + 1}</Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.4,
            color: meta.color,
            fontSize: 11.5,
            fontWeight: 600,
          }}
        >
          <meta.Icon sx={{ fontSize: 13 }} />
          {meta.label}
        </Box>
        <Box sx={{ flex: 1 }} />
        <DurationLabel durationMs={result.durationMs} />
      </Box>
      <ResultLine label="Input" value={result.input} />
      <ConditionalLine show={result.expected != null} label="Expected" value={result.expected ?? ''} />
      <ConditionalLine
        show={result.actual != null}
        label="Output"
        value={result.actual ?? ''}
        color={meta.color}
      />
      <ConditionalLine show={Boolean(result.stdout)} label="Stdout" value={result.stdout} />
      <ConditionalLine
        show={Boolean(result.stderr)}
        label="Stderr"
        value={result.stderr ?? ''}
        color={colors.hard}
      />
    </Box>
  );
}

function ConsoleBlock({ lines }: { lines: ConsoleLine[] }) {
  return (
    <Box>
      <Typography
        sx={{
          mb: 0.5,
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: 0.6,
          textTransform: 'uppercase',
          color: colors.textMuted,
        }}
      >
        Console
      </Typography>
      <Box
        sx={{
          maxHeight: 160,
          overflow: 'auto',
          p: 1,
          borderRadius: 1,
          backgroundColor: colors.bg,
          border: `1px solid ${colors.borderSubtle}`,
        }}
      >
        {lines.map((line) => (
          <Box
            key={line.id}
            sx={{ display: 'flex', gap: 0.75, fontFamily: MONO, fontSize: 11.5, lineHeight: 1.7 }}
          >
            <Box component="span" sx={{ flexShrink: 0, color: colors.textMuted }}>
              {line.method === 'result' ? '←' : '>'}
            </Box>
            <Box
              component="span"
              sx={{
                color: CONSOLE_COLORS[line.method],
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {line.text}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ResultBanner({ results }: { results: RunResult }) {
  const meta = overallMeta(results);
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 1,
        borderRadius: 1,
        backgroundColor: `${meta.color}1a`,
        border: `1px solid ${meta.color}55`,
      }}
    >
      <meta.Icon sx={{ fontSize: 18, color: meta.color }} />
      <Typography sx={{ fontSize: 13, fontWeight: 600, color: meta.color }}>
        {meta.label}
      </Typography>
      <Box sx={{ flex: 1 }} />
      <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
        {results.durationMs} ms
      </Typography>
    </Box>
  );
}

function CompileErrorBox({ error }: { error: string }) {
  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: 1,
        fontFamily: MONO,
        fontSize: 11.5,
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        color: colors.hard,
        backgroundColor: `${colors.hard}14`,
        border: `1px solid ${colors.hard}44`,
      }}
    >
      {error}
    </Box>
  );
}

function ResultsView({ results, consoleLines }: { results: RunResult; consoleLines: ConsoleLine[] }) {
  return (
    <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
      }}
    >
      <ResultBanner results={results} />
      {results.compileError && <CompileErrorBox error={results.compileError} />}
      {results.cases.map((result, index) => (
        <CaseResultRow key={result.caseId} result={result} index={index} />
      ))}
      {consoleLines.length > 0 && <ConsoleBlock lines={consoleLines} />}
    </Box>
  );
}

function EmptyResults() {
  return (
    <Box
      sx={{
        flex: 1,
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        textAlign: 'center',
        color: colors.textMuted,
      }}
    >
      <TerminalIcon sx={{ fontSize: 32, opacity: 0.5 }} />
      <Typography sx={{ fontSize: 12.5 }}>Run your code to see results</Typography>
    </Box>
  );
}

function CaseChip({
  index,
  active,
  onClick,
}: {
  index: number;
  active: boolean;
  onClick(): void;
}) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        flexShrink: 0,
        height: 26,
        px: 1,
        borderRadius: 1,
        fontFamily: MONO,
        fontSize: 11.5,
        color: active ? colors.text : colors.textMuted,
        backgroundColor: active ? colors.selected : 'transparent',
        border: `1px solid ${active ? colors.border : 'transparent'}`,
        '&:hover': { color: colors.text, backgroundColor: colors.hover },
      }}
    >
      Case {index}
    </ButtonBase>
  );
}

function AddCaseButton({ onAdd }: { onAdd(): void }) {
  return (
    <Tooltip title="Add test case">
      <IconButton
        size="small"
        onClick={onAdd}
        aria-label="Add test case"
        sx={{
          width: 24,
          height: 24,
          color: colors.textMuted,
          '& svg': { fontSize: 15 },
          '&:hover': { color: colors.text, backgroundColor: colors.hover },
        }}
      >
        <AddIcon />
      </IconButton>
    </Tooltip>
  );
}

function CaseTabs({
  cases,
  activeCaseId,
  onSelect,
  onAdd,
}: {
  cases: TestCase[];
  activeCaseId?: string;
  onSelect(id: string): void;
  onAdd(): void;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        pb: 0.5,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 0 },
      }}
    >
      {cases.map((testCase, index) => (
        <CaseChip
          key={testCase.id}
          index={index + 1}
          active={activeCaseId === testCase.id}
          onClick={() => onSelect(testCase.id)}
        />
      ))}
      <AddCaseButton onAdd={onAdd} />
    </Box>
  );
}

function ParameterField({
  name,
  type,
  value,
  onChange,
}: {
  name: string;
  type: string;
  value: string;
  onChange(value: string): void;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Typography
        component="label"
        htmlFor={`case-arg-${name}`}
        sx={{ minWidth: { xs: 52, sm: 64 }, flexShrink: 0, fontFamily: MONO, fontSize: 12, color: colors.textSecondary }}
      >
        {name} =
      </Typography>
      <OutlinedInput
        id={`case-arg-${name}`}
        size="small"
        fullWidth
        value={value}
        placeholder={type}
        onChange={(event) => onChange(event.target.value)}
        sx={ARG_INPUT_SX}
      />
    </Box>
  );
}

const STDIN_SX = {
  ...ARG_INPUT_SX,
  height: 'auto',
  alignItems: 'flex-start',
  fontFamily: MONO,
  fontSize: 11.5,
  '& textarea': { py: 0.75, px: 1, lineHeight: 1.55 },
} as const;

function RunCaseButton({ running, onRun }: { running: boolean; onRun(): void }) {
  return (
    <Button
      size="small"
      variant="contained"
      disableElevation
      disabled={running}
      onClick={onRun}
      startIcon={
        running ? (
          <CircularProgress size={11} sx={{ color: 'inherit' }} />
        ) : (
          <PlayArrowIcon sx={{ fontSize: '16px !important' }} />
        )
      }
      sx={RUN_BUTTON_SX}
    >
      Run
    </Button>
  );
}

function CaseEditor({
  problem,
  activeCase,
  running,
  onUpdateCase,
  onRunCase,
}: {
  problem: Problem;
  activeCase: TestCase;
  running: boolean;
  onUpdateCase(testCase: TestCase): void;
  onRunCase(id: string): void;
}) {
  const updateArg = (name: string, value: string) =>
    onUpdateCase({ ...activeCase, args: { ...activeCase.args, [name]: value } });
  const updateStdin = (stdin: string) => onUpdateCase({ ...activeCase, stdin });
  const hasStdin = Boolean(activeCase.stdin?.trim());

  return (
    <Box sx={{ mt: 1.25, display: 'flex', flexDirection: 'column', gap: 1 }}>
      {problem.params.map((param) => (
        <ParameterField
          key={param.name}
          name={param.name}
          type={param.type}
          value={activeCase.args[param.name] ?? ''}
          onChange={(value) => updateArg(param.name, value)}
        />
      ))}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 0.5 }}>
        <Typography sx={{ fontFamily: MONO, fontSize: 11.5, color: colors.textSecondary }}>
          stdin {hasStdin ? '(overrides the fields above)' : '(optional)'}
        </Typography>
        <OutlinedInput
          id="case-stdin"
          size="small"
          fullWidth
          multiline
          minRows={3}
          maxRows={10}
          value={activeCase.stdin ?? ''}
          placeholder={'One value per parameter, e.g.\nnums = [2,7,11,15]\ntarget = 9'}
          onChange={(event) => updateStdin(event.target.value)}
          sx={STDIN_SX}
        />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
        <RunCaseButton running={running} onRun={() => onRunCase(activeCase.id)} />
      </Box>
    </Box>
  );
}

type TestcaseViewProps = Pick<
  TestPanelProps,
  | 'problem'
  | 'cases'
  | 'casesLoading'
  | 'activeCaseId'
  | 'running'
  | 'onSelectCase'
  | 'onAddCase'
  | 'onUpdateCase'
  | 'onRunCase'
>;

function TestcaseView(props: TestcaseViewProps) {
  const activeCase =
    props.cases.find((testCase) => testCase.id === props.activeCaseId) ?? props.cases[0];

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
      <CaseTabs
        cases={props.cases}
        activeCaseId={activeCase?.id}
        onSelect={props.onSelectCase}
        onAdd={props.onAddCase}
      />
      {activeCase ? (
        <CaseEditor
          problem={props.problem}
          activeCase={activeCase}
          running={props.running}
          onUpdateCase={props.onUpdateCase}
          onRunCase={props.onRunCase}
        />
      ) : props.casesLoading ? (
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CircularProgress size={12} sx={{ color: colors.textMuted }} />
          <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
            Loading test cases…
          </Typography>
        </Box>
      ) : (
        <Typography sx={{ mt: 2, fontSize: 12, color: colors.textMuted }}>
          No test cases yet. Add one to get started.
        </Typography>
      )}
    </Box>
  );
}

function TestPanelFooter() {
  return (
    <Box
      sx={{
        height: 28,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1,
        borderTop: `1px solid ${colors.borderSubtle}`,
        backgroundColor: colors.panel,
      }}
    >
      <ButtonBase
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          height: 24,
          px: 0.75,
          borderRadius: 1,
          fontSize: 11.5,
          color: colors.textMuted,
          '&:hover': { color: colors.text, backgroundColor: colors.hover },
          '& svg': { fontSize: 14 },
        }}
      >
        <CodeIcon />
        Source
      </ButtonBase>
      <Tooltip title="Results are compared after normalizing whitespace.">
        <IconButton
          size="small"
          aria-label="About test results"
          sx={{
            width: 22,
            height: 22,
            color: colors.textMuted,
            '&:hover': { color: colors.text },
            '& svg': { fontSize: 14 },
          }}
        >
          <InfoOutlinedIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

function TestPanel(props: TestPanelProps) {
  const [tab, setTab] = useState<TestPanelTab>('testcase');
  // The store owns whether the debugger is open (the header button and the
  // dock's close button both drive it); the tab bar mirrors it, so closing the
  // debugger returns to the tab that was showing before.
  const active: TestPanelTab | 'debugger' = props.debugOpen ? 'debugger' : tab;

  useEffect(() => {
    if (props.results) setTab('result');
  }, [props.results]);

  useEffect(() => {
    setTab('testcase');
  }, [props.problem.id]);

  const selectTab = (next: TestPanelTab) => {
    setTab(next);
    if (props.debugOpen) props.onDebugChange(false);
  };

  return (
    <Box sx={ROOT_SX}>
      <Box role="tablist" sx={TABS_SX}>
        <PanelTab
          active={active === 'testcase'}
          icon={<CheckCircleOutlineIcon />}
          label="Testcase"
          onClick={() => selectTab('testcase')}
        />
        <PanelTab
          active={active === 'result'}
          icon={<CodeIcon />}
          label="Test Result"
          onClick={() => selectTab('result')}
        />
        <PanelTab
          active={active === 'debugger'}
          icon={<BugReportOutlinedIcon />}
          label="Debugger"
          onClick={() => props.onDebugChange(true)}
        />
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {active === 'debugger' ? (
          props.debug
        ) : active === 'testcase' ? (
          <TestcaseView {...props} />
        ) : props.results ? (
          <ResultsView results={props.results} consoleLines={props.consoleLines} />
        ) : (
          <EmptyResults />
        )}
      </Box>
      <TestPanelFooter />
    </Box>
  );
}

export default memo(TestPanel);
