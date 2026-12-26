/**
 * Per-operation text inputs, UBC style: a field beside the algorithm's buttons
 * rather than one shared numeric box. A blank field falls back to the spec's
 * baked demo input, so every operation still runs with nothing typed.
 */
import { Box, TextField, Typography } from '@mui/material';
import type { DsaField, DsaFieldValues } from '../../dsa/types';
import { colors } from '../../theme';

export function FieldInputs({
  fields,
  values,
  onChange,
}: {
  fields: DsaField[];
  values: DsaFieldValues;
  onChange(next: DsaFieldValues): void;
}) {
  if (fields.length === 0) return null;
  return (
    <Box sx={{ mb: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
      {fields.map((field) => (
        <Box key={field.id}>
          <Typography sx={{ fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase', color: colors.textMuted }}>
            {field.label}
          </Typography>
          <TextField
            size="small"
            fullWidth
            value={values[field.id] ?? ''}
            onChange={(event) => onChange({ ...values, [field.id]: event.target.value })}
            placeholder={field.placeholder}
            sx={{ '& .MuiInputBase-root': { fontSize: 12.5 } }}
          />
        </Box>
      ))}
    </Box>
  );
}