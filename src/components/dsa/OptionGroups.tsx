/**
 * Parameterised variants of a structure's demo, UBC-style: a B-tree's max
 * degree, union-find's union strategy. Rendered as compact radio rows above the
 * operation buttons; the spec's first choice of each group is the default.
 */
import { Box, Typography } from '@mui/material';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import type { DsaOptionGroup, DsaOptions } from '../../dsa/types';
import { optionChoice } from '../../dsa/types';
import { colors } from '../../theme';

export function OptionGroups({
  groups,
  options,
  onChange,
}: {
  groups: DsaOptionGroup[];
  options: DsaOptions;
  onChange(next: DsaOptions): void;
}) {
  if (groups.length === 0) return null;
  return (
    <Box sx={{ mb: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
      {groups.map((group) => (
        <Box key={group.id}>
          <Typography sx={{ fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase', color: colors.textMuted }}>
            {group.label}
          </Typography>
          <RadioGroup
            row
            value={optionChoice(options, group)}
            onChange={(event) => onChange({ ...options, [group.id]: event.target.value })}
          >
            {group.choices.map((choice) => (
              <FormControlLabel
                key={choice.id}
                value={choice.id}
                control={<Radio size="small" sx={{ py: 0.25, '& .MuiSvgIcon-root': { fontSize: 16 } }} />}
                label={<Typography sx={{ fontSize: 12.5, color: colors.textSecondary }}>{choice.label}</Typography>}
              />
            ))}
          </RadioGroup>
        </Box>
      ))}
    </Box>
  );
}