/**
 * The tab row shared by the problem pane and the lesson panel: icon-and-label
 * tabs with an accent underline, scrolling horizontally when they overflow.
 */
import { Box, ButtonBase } from '@mui/material';
import type { ElementType } from 'react';
import { colors } from '../theme';

export interface PaneTab<T extends string = string> {
  id: T;
  label: string;
  Icon: ElementType;
}

export function PaneTabs<T extends string>({
  tabs,
  tab,
  onChange,
}: {
  tabs: readonly PaneTab<T>[];
  tab: T;
  onChange(tab: T): void;
}) {
  return (
    <Box
      role="tablist"
      sx={{
        height: 38,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'stretch',
        px: 1,
        borderBottom: `1px solid ${colors.border}`,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 0 },
      }}
    >
      {tabs.map(({ id, label, Icon }) => (
        <ButtonBase
          key={id}
          role="tab"
          aria-selected={tab === id}
          onClick={() => {
            if (tab !== id) onChange(id);
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
            px: 1.5,
            height: 38,
            flexShrink: 0,
            fontSize: 12.5,
            fontWeight: 500,
            color: tab === id ? colors.text : colors.textMuted,
            borderBottom: `2px solid ${tab === id ? colors.accent : 'transparent'}`,
            transition: 'color 120ms',
            '&:hover': { color: colors.text, backgroundColor: colors.hover },
            '& svg': { fontSize: 15 },
          }}
        >
          <Icon />
          {label}
        </ButtonBase>
      ))}
    </Box>
  );
}