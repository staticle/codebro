/** The search row shared by the Ultra and Notes lists. */
import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { ProblemSearchField } from './problem-filters';

export default function SearchBar({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange(value: string): void;
  children?: ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
      <Box sx={{ width: { xs: '100%', sm: 320 } }}>
        <ProblemSearchField value={value} onChange={onChange} />
      </Box>
      {children}
    </Box>
  );
}
