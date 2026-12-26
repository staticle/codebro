/**
 * The DSA visualisations section: a catalogue browser and a per-structure
 * workspace pairing the step player with operations, tutorial and quiz.
 */
import { Box, Button, TextField, Typography, useMediaQuery } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useNavigate } from '@tanstack/react-router';
import { Panel, PanelGroup } from 'react-resizable-panels';
import { useMemo, useState, type ReactNode } from 'react';
import { DSA_CATEGORIES, DSA_SPECS, dsaSpecById } from '../dsa/catalog';
import { useDsaKeyboard, useDsaPlayer } from '../dsa/player';
import type { DsaFieldValues, DsaOptions, DsaSpec, DsaStep } from '../dsa/types';
import { parseNumbers } from '../dsa/types';
import { colors, theme } from '../theme';
import dsaHeroArt from '../assets/learn/dsa-hero.png';
import { BrowserList, EntryRow, HeroBand, HeroText, TopicSearchBar } from './BrowserPage';
import { LearnShell } from './LearnPage';
import { DsaCanvas } from './dsa/DsaCanvas';
import { FieldInputs } from './dsa/FieldInputs';
import { OptionGroups } from './dsa/OptionGroups';
import { PlayerControls } from './dsa/PlayerControls';
import { QuizPanel } from './dsa/QuizPanel';
import { TutorialPanel } from './dsa/TutorialPanel';
import MobileWorkspace from './MobileWorkspace';
import { PaneTabs, type PaneTab } from './PaneTabs';
import { useListFilters } from './problem-filters';
import ReadOnlyCode from './ReadOnlyCode';
import { ResizeHandle } from './SplitLayout';
import TopBar from './TopBar';

const WORKSPACE_TABS: readonly PaneTab<'operations' | 'tutorial' | 'quiz'>[] = [
  { id: 'operations', label: 'Operations', Icon: PlayArrowIcon },
  { id: 'tutorial', label: 'Tutorial', Icon: MenuBookIcon },
  { id: 'quiz', label: 'Quiz', Icon: HelpOutlineIcon },
];

function DsaRow({ spec, onOpen }: { spec: DsaSpec; onOpen(): void }) {
  return (
    <EntryRow
      icon={<SmartToyIcon sx={{ fontSize: 16, color: colors.textMuted, flexShrink: 0 }} />}
      title={spec.title}
      subtitle={`${spec.category} · ${spec.blurb}`}
      onOpen={onOpen}
    />
  );
}

function DsaBrowserBody() {
  const navigate = useNavigate();
  // The URL's `topic` param names the DSA category pill on this page.
  const { query, topic: category, update } = useListFilters();
  const specs = useMemo(() => {
    const term = query.trim().toLowerCase();
    return DSA_SPECS.filter(
      (spec) =>
        (!category || spec.category === category) &&
        (!term || spec.title.toLowerCase().includes(term) || spec.blurb.toLowerCase().includes(term)),
    );
  }, [category, query]);
  const counts = useMemo(
    () => DSA_CATEGORIES.map((name) => [name, DSA_SPECS.filter((spec) => spec.category === name).length] as [string, number]),
    [],
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <HeroBand image={dsaHeroArt}>
        <HeroText
          title="DSA visualisations"
          tagline={`Step through ${DSA_SPECS.length} structures - stacks, trees, heaps, graphs and sorting - one operation at a time, with tutorials and quizzes.`}
        />
      </HeroBand>
      <TopicSearchBar
        query={query}
        onQueryChange={(query) => update({ query })}
        placeholder="Search structures"
        topics={counts}
        active={category}
        onTopicChange={(label) => update({ topic: label })}
        allLabel="All"
      />
      <Box sx={{ flex: 1, minHeight: 0, px: { xs: 2, sm: 3 }, pb: 2 }}>
        <BrowserList>
          {specs.map((spec) => (
            <DsaRow
              key={spec.id}
              spec={spec}
              onOpen={() => void navigate({ to: '/learning/dsa/$structureId', params: { structureId: spec.id } })}
            />
          ))}
          {specs.length === 0 && (
            <Typography sx={{ p: 4, textAlign: 'center', fontSize: 12.5, color: colors.textMuted }}>
              No structures match.
            </Typography>
          )}
        </BrowserList>
      </Box>
    </Box>
  );
}

type WorkspaceTab = 'operations' | 'tutorial' | 'quiz';
type MobileTab = 'visualise' | WorkspaceTab;

const MOBILE_TABS: readonly { id: MobileTab; label: string; Icon: typeof PlayArrowIcon }[] = [
  { id: 'visualise', label: 'Visualise', Icon: SmartToyIcon },
  { id: 'operations', label: 'Operations', Icon: PlayArrowIcon },
  { id: 'tutorial', label: 'Tutorial', Icon: MenuBookIcon },
  { id: 'quiz', label: 'Quiz', Icon: HelpOutlineIcon },
];

type DsaDispatch = ReturnType<typeof useDsaPlayer>[1];

/** Inputs, operation buttons and the operation's code snippet. */
function OperationsPane({ spec, timeline, dispatch }: { spec: DsaSpec; timeline: DsaStep[]; dispatch: DsaDispatch }) {
  const [activeOp, setActiveOp] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [options, setOptions] = useState<DsaOptions>({});
  const [fields, setFields] = useState<DsaFieldValues>({});

  const run = (opId: string) => {
    const op = spec.operations.find((entry) => entry.id === opId);
    if (!op) return;
    setActiveOp(opId);
    const values = parseNumbers(input);
    dispatch({ type: 'run', steps: op.demo(values, timeline[timeline.length - 1].objects, options, fields) });
    // Release focus so the global space shortcut controls playback instead of
    // re-triggering the operation button.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  const currentOp = spec.operations.find((entry) => entry.id === activeOp);

  return (
    <Box sx={{ p: 2, overflowY: 'auto', flex: 1 }}>
      {spec.acceptsValues && (
        <TextField
          size="small"
          fullWidth
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Custom values, e.g. 42, 7, 19"
          sx={{ mb: 1.5, '& .MuiInputBase-root': { fontSize: 12.5 } }}
        />
      )}
      {spec.fields && <FieldInputs fields={spec.fields} values={fields} onChange={setFields} />}
      {spec.options && <OptionGroups groups={spec.options} options={options} onChange={setOptions} />}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {spec.operations.map((op) => (
          <Button
            key={op.id}
            size="small"
            variant={activeOp === op.id ? 'contained' : 'outlined'}
            onClick={() => run(op.id)}
            sx={{ fontSize: 12 }}
          >
            {op.label}
          </Button>
        ))}
      </Box>
      {currentOp && (
        <Box sx={{ mt: 2 }}>
          <ReadOnlyCode code={currentOp.code} language={currentOp.language ?? 'text'} lineNumbers={false} />
        </Box>
      )}
    </Box>
  );
}

function WorkspaceBody({ spec }: { spec: DsaSpec }) {
  const [state, dispatch] = useDsaPlayer(spec.initial);
  const [tab, setTab] = useState<WorkspaceTab>('operations');
  const [mobileTab, setMobileTab] = useState<MobileTab>('visualise');
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  useDsaKeyboard(dispatch);
  const operationsPane = <OperationsPane spec={spec} timeline={state.timeline} dispatch={dispatch} />;

  const sidePane = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <PaneTabs<WorkspaceTab> tabs={WORKSPACE_TABS} tab={tab} onChange={setTab} />
      {tab === 'operations' && operationsPane}
      {tab === 'tutorial' && <TutorialPanel id={spec.id} />}
      {tab === 'quiz' && <QuizPanel questions={spec.quiz} />}
    </Box>
  );

  const stagePane = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <DsaCanvas objects={state.timeline[state.index]?.objects ?? []} gestures={isMobile} />
      </Box>
      <PlayerControls state={state} dispatch={dispatch} />
    </Box>
  );

  const shell = (content: ReactNode) => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar active="learn" />
      <Box sx={{ flex: 1, minHeight: 0 }}>{content}</Box>
    </Box>
  );

  if (isMobile) {
    const paneContent: Record<MobileTab, ReactNode> = {
      visualise: stagePane,
      operations: operationsPane,
      tutorial: <TutorialPanel id={spec.id} />,
      quiz: <QuizPanel questions={spec.quiz} />,
    };
    return shell(
      <MobileWorkspace
        tab={mobileTab}
        onTabChange={(next) => setMobileTab(next)}
        panes={MOBILE_TABS.map(({ id, label, Icon }) => ({ id, label, Icon, content: paneContent[id] }))}
      />,
    );
  }

  return shell(
    <PanelGroup direction="horizontal" autoSaveId="codebro-dsa" style={{ height: '100%' }}>
      <Panel defaultSize={62} minSize={30} style={{ overflow: 'hidden' }}>
        {stagePane}
      </Panel>
      <ResizeHandle axis="x" />
      <Panel minSize={26} style={{ overflow: 'hidden' }}>
        {sidePane}
      </Panel>
    </PanelGroup>,
  );
}

export function DsaBrowserPage() {
  return (
    <LearnShell tab="dsa">
      <DsaBrowserBody />
    </LearnShell>
  );
}

export function DsaWorkspace({ structureId }: { structureId: string }) {
  const navigate = useNavigate();
  const spec = dsaSpecById(structureId);
  if (!spec) {
    return (
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
        <Typography variant="h6">No structure with the id "{structureId}".</Typography>
        <Button variant="contained" onClick={() => void navigate({ href: '/learning/dsa' })}>
          Back to structures
        </Button>
      </Box>
    );
  }
  return <WorkspaceBody key={spec.id} spec={spec} />;
}