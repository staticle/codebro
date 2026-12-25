import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CodeIcon from '@mui/icons-material/Code';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import { Box, Button, IconButton, Tooltip } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { memo, type ReactNode } from 'react';
import { languageLabel } from '../languages';
import { colors } from '../theme';
import type { LanguageId, Problem } from '../types';
import NotificationBell from './NotificationBell';
import { ThemeModeToggle } from './TopBar';

interface HeaderProps {
  /** Absent when the app has no problem loaded. */
  problem?: Problem;
  onHome(): void;
  language: LanguageId;
  running: boolean;
  debugOpen: boolean;
  onRun(): void;
  onSubmit(): void;
  onToggleProblemList(): void;
  onPrev(): void;
  onNext(): void;
  onShuffle(): void;
  onToggleDebug(): void;
}

interface HeaderIconButtonProps {
  title: string;
  children: ReactNode;
  onClick?(): void;
  active?: boolean;
  /** Danger-toned icon (the debugger), instead of the accent/neutral pairing. */
  danger?: boolean;
  disabled?: boolean;
  sx?: SxProps<Theme>;
}

function HeaderIconButton({ title, children, onClick, active = false, danger = false, disabled = false, sx }: HeaderIconButtonProps) {
  return (
    <Tooltip title={title}>
      <Box component="span" sx={sx}>
        <IconButton
          size="small"
          onClick={onClick}
          disabled={disabled}
          aria-label={title}
          sx={{
            width: 32,
            height: 32,
            color: danger ? colors.hard : active ? colors.accent : colors.textSecondary,
            backgroundColor:
              danger && active
                ? `color-mix(in srgb, ${colors.hard} 10%, transparent)`
                : active
                  ? 'rgba(2, 119, 189, 0.08)'
                  : 'transparent',
            '& svg': { fontSize: 22 },
            '&:hover': { color: colors.text, backgroundColor: colors.hover },
            '&.Mui-disabled': { color: colors.textMuted },
          }}
        >
          {children}
        </IconButton>
      </Box>
    </Tooltip>
  );
}

type HeaderLeftProps = Pick<
  HeaderProps,
  'problem' | 'onHome' | 'onToggleProblemList' | 'onPrev' | 'onNext' | 'onShuffle'
>;

function HeaderLeft(props: HeaderLeftProps) {
  const hasProblem = Boolean(props.problem);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
      <Tooltip title="Problems">
        <IconButton
          onClick={props.onHome}
          aria-label="Back to problems"
          sx={{
            width: 34,
            height: 30,
            mx: { xs: 0.25, sm: 0.25 },
            '&:hover': { backgroundColor: colors.hover },
          }}
        >
          <CodeIcon sx={{ color: colors.accent, fontSize: 25 }} />
        </IconButton>
      </Tooltip>
      <Button
        size="small"
        onClick={props.onToggleProblemList}
        aria-label="Problem List"
        startIcon={<FormatListBulletedIcon sx={{ fontSize: '16px !important' }} />}
        endIcon={<KeyboardArrowDownIcon sx={{ fontSize: '16px !important' }} />}
        sx={{
          height: 30,
          px: 1,
          color: colors.textSecondary,
          fontWeight: 500,
          textTransform: 'none',
          '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 } },
          '& .MuiButton-endIcon': { display: { xs: 'none', sm: 'inline-flex' } },
          '&:hover': { color: colors.text, backgroundColor: colors.hover },
        }}
      >
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
          Problem List
        </Box>
      </Button>
      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.25 }}>
        <HeaderIconButton title="Previous problem" onClick={props.onPrev} disabled={!hasProblem}>
          <ChevronLeftIcon />
        </HeaderIconButton>
        <HeaderIconButton title="Next problem" onClick={props.onNext} disabled={!hasProblem}>
          <ChevronRightIcon />
        </HeaderIconButton>
        <HeaderIconButton title="Shuffle problem" onClick={props.onShuffle} disabled={!hasProblem}>
          <ShuffleIcon />
        </HeaderIconButton>
      </Box>
    </Box>
  );
}

type HeaderCenterProps = Pick<
  HeaderProps,
  'problem' | 'language' | 'running' | 'debugOpen' | 'onRun' | 'onSubmit' | 'onToggleDebug'
>;

function HeaderCenter(props: HeaderCenterProps) {
  const hasProblem = Boolean(props.problem);
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.75,
      }}
    >
      <HeaderIconButton
        title={props.debugOpen ? 'Close debugger' : 'Open debugger'}
        onClick={props.onToggleDebug}
        active={props.debugOpen}
        danger
        disabled={!hasProblem}
        sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
      >
        <BugReportOutlinedIcon />
      </HeaderIconButton>
      <HeaderIconButton
        title={`Run ${languageLabel(props.language)} code`}
        onClick={props.onRun}
        disabled={!hasProblem || props.running}
      >
        <PlayArrowOutlinedIcon />
      </HeaderIconButton>
      <Button
        variant="contained"
        size="small"
        disableElevation
        onClick={props.onSubmit}
        disabled={!hasProblem || props.running}
        startIcon={<CloudUploadOutlinedIcon sx={{ fontSize: 17 }} />}
        sx={{
          height: 28,
          px: 2.25,
          fontSize: 12.5,
          fontWeight: 600,
          textTransform: 'none',
          backgroundColor: colors.accent,
          color: colors.onAccent,
          '&:hover': { backgroundColor: colors.accent, filter: 'brightness(1.08)' },
          '&.Mui-disabled': {
            backgroundColor: 'color-mix(in srgb, var(--cb-accent) 45%, transparent)',
            color: 'var(--cb-on-accent)',
          },
        }}
      >
        Submit
      </Button>
    </Box>
  );
}

function Header(props: HeaderProps) {
  return (
    <Box
      component="header"
      aria-label={props.problem ? `Current problem: ${props.problem.title}` : 'No problem loaded'}
      sx={{
        height: 48,
        flexShrink: 0,
        // Sticky like the global top bar: whichever container scrolls, the
        // run/submit controls stay on screen.
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        px: { xs: 0.75, sm: 1.5 },
        backgroundColor: colors.panel,
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <HeaderLeft {...props} />
      <HeaderCenter {...props} />
      <ThemeModeToggle />
      <NotificationBell />
    </Box>
  );
}

export default memo(Header);
