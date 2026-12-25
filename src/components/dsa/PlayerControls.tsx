/** Transport row for the DSA player: play/pause, step, undo, speed, caption. */
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import LastPageIcon from '@mui/icons-material/LastPage';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import UndoIcon from '@mui/icons-material/Undo';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { SPEEDS, type DsaAction, type DsaPlayerState } from '../../dsa/player';
import { colors } from '../../theme';

export function PlayerControls({
  state,
  dispatch,
}: {
  state: DsaPlayerState;
  dispatch(action: DsaAction): void;
}) {
  const last = state.timeline.length - 1;
  const atStart = state.index === 0;
  const atEnd = state.index === last;
  // Rewind is a no-op once we sit on the first step of the current operation.
  const atOpStart = atStart || state.timeline[state.index].opId !== state.timeline[state.index - 1].opId;
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        px: 1.5,
        py: 1,
        borderTop: `1px solid ${colors.border}`,
        backgroundColor: colors.panel,
      }}
    >
      <Tooltip title="Skip back to operation start">
        <span>
          <IconButton size="small" aria-label="Skip back to operation start" disabled={atOpStart} onClick={() => dispatch({ type: 'rewind' })}>
            <FirstPageIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Step back (←)">
        <span>
          <IconButton size="small" aria-label="Step back" disabled={atStart} onClick={() => dispatch({ type: 'back' })}>
            <SkipPreviousIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Play / pause (space)">
        <IconButton size="small" aria-label="Play or pause" onClick={() => dispatch({ type: 'toggle' })} color="primary">
          {state.playing ? <PauseIcon sx={{ fontSize: 20 }} /> : <PlayArrowIcon sx={{ fontSize: 20 }} />}
        </IconButton>
      </Tooltip>
      <Tooltip title="Step forward (→)">
        <span>
          <IconButton size="small" aria-label="Step forward" disabled={atEnd} onClick={() => dispatch({ type: 'fwd' })}>
            <SkipNextIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Skip forward to end">
        <span>
          <IconButton size="small" aria-label="Skip forward to end" disabled={atEnd} onClick={() => dispatch({ type: 'end' })}>
            <LastPageIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Undo last operation (u)">
        <span>
          <IconButton size="small" aria-label="Undo last operation" disabled={atStart} onClick={() => dispatch({ type: 'undo' })}>
            <UndoIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Reset to the beginning (r)">
        <span>
          <IconButton size="small" aria-label="Reset to the beginning" disabled={atStart} onClick={() => dispatch({ type: 'reset' })}>
            <RestartAltIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span>
      </Tooltip>
      <Box sx={{ ml: 1, display: 'flex', gap: 0.5 }}>
        {SPEEDS.map((speed) => (
          <Box
            key={speed}
            component="button"
            onClick={() => dispatch({ type: 'speed', speed })}
            sx={{
              border: 'none',
              cursor: 'pointer',
              px: 0.75,
              py: 0.25,
              borderRadius: 999,
              fontSize: 11,
              backgroundColor: state.speed === speed ? colors.accent : 'transparent',
              color: state.speed === speed ? colors.onAccent : colors.textMuted,
            }}
          >
            {speed}×
          </Box>
        ))}
      </Box>
      <Typography
        data-testid="dsa-caption"
        sx={{
          ml: 'auto',
          fontSize: 12,
          color: colors.textSecondary,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '46%',
        }}
      >
        {state.timeline[state.index]?.caption}
        <Box component="span" data-testid="dsa-counter" sx={{ ml: 1, color: colors.textMuted }}>
          {state.index + 1}/{state.timeline.length}
        </Box>
      </Typography>
    </Box>
  );
}