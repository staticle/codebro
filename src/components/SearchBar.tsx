/** The app-wide search row: the shared field plus any trailing chrome. */
import { Box, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { ProblemSearchField } from './problem-filters';

export default function SearchBar({
  value,
  onChange,
  placeholder,
  width = { xs: '100%', sm: 320 },
  sx,
  children,
}: {
  value: string;
  onChange(value: string): void;
  placeholder?: string;
  width?: number | string | Partial<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number | string>>;
  sx?: SxProps<Theme>;
  children?: ReactNode;
}) {
  // minWidth 0, not flexShrink 0: as a flex item the row must be able to
  // shrink below max-content so trailing chrome (topic pills) stays inside
  // the viewport and scrolls within its own container.
  const row: SxProps<Theme> = {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    flexWrap: 'wrap',
    minWidth: 0,
  };
  return (
    <Box sx={(sx ? [row, sx] : [row]) as SxProps<Theme>}>
      <Box sx={{ width, flexShrink: 0 }}>
        <ProblemSearchField
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      </Box>
      {children}
    </Box>
  );
}