/**
 * The one horizontally scrollable pill row: a relative wrapper, a
 * hidden-scrollbar scroll container and grey edge fades that appear while
 * pills hide past either edge. The category and topic filter rows both render
 * through it so they cannot drift apart.
 */
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import type { ElementType, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { colors } from '../theme';
import { pillSx } from './pill';

/** Width of the background-colour fade that marks scrollable edges. */
const FADE_WIDTH = 72;

function edgeFade(side: 'left' | 'right'): SxProps<Theme> {
  // The row sits directly on the page background, so the edge shade is that
  // background dissolving to transparent: pills at a hidden edge fade into
  // the page instead of sitting under a grey wash.
  return {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: side === 'left' ? 0 : undefined,
    right: side === 'right' ? 0 : undefined,
    width: FADE_WIDTH,
    pointerEvents: 'none',
    background: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, ${colors.bg} 25%, transparent)`,
  };
}

/** Tracks which edges of a horizontally scrollable row still hide content. */
function useScrollEdges(deps: unknown[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      setEdges({
        left: el.scrollLeft > 1,
        right: el.scrollLeft < el.scrollWidth - el.clientWidth - 1,
      });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, deps);
  return { ref, edges };
}

/** One filter pill: optional icon, label and count badge. */
export function FilterPill({
  label,
  icon: Icon,
  count,
  active,
  onClick,
}: {
  label: string;
  icon?: ElementType;
  count?: number;
  active?: boolean;
  onClick(): void;
}) {
  return (
    <Box component="button" type="button" onClick={onClick} sx={pillSx(active === true)}>
      {Icon && <Icon sx={{ fontSize: 17 }} />}
      {label}
      {count !== undefined && (
        <Box
          component="span"
          sx={{ fontSize: 11, fontWeight: 600, color: active ? colors.onAccent : colors.textMuted }}
        >
          {count}
        </Box>
      )}
    </Box>
  );
}

export function PillRow({
  children,
  sx,
  deps = [],
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
  /** Re-checks the edges when this many rows of content change. */
  deps?: unknown[];
}) {
  const { ref, edges } = useScrollEdges(deps);
  const base: SxProps<Theme> = {
    position: 'relative',
    px: 3,
    pb: 1.5,
    flexShrink: 0,
    minWidth: 0,
  };
  return (
    <Box sx={(sx ? [base, sx] : [base]) as SxProps<Theme>}>
      <Box
        ref={ref}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          width: '100%',
          overflowX: 'auto',
          flexWrap: 'nowrap',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {children}
      </Box>
      {/* Fades stay mounted and cross-fade via opacity so reaching an edge
          dissolves the shade gradually instead of popping it away. */}
      <Box sx={{ ...edgeFade('left'), opacity: edges.left ? 1 : 0, transition: 'opacity 300ms ease' }} />
      <Box sx={{ ...edgeFade('right'), opacity: edges.right ? 1 : 0, transition: 'opacity 300ms ease' }} />
    </Box>
  );
}