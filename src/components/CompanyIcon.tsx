import { Box } from '@mui/material';
import { COMPANY_ICONS } from '../data/company-icons.generated';
import { colors } from '../theme';

interface CompanyIconProps {
  company: string;
  size?: number;
}

/** A company's LeetCode logo, falling back to its initial on a colored tile. */
export default function CompanyIcon({ company, size = 20 }: CompanyIconProps) {
  const src = COMPANY_ICONS[company];
  const sx = { width: size, height: size, borderRadius: '4px', flexShrink: 0 } as const;
  if (!src) {
    return (
      <Box
        sx={{
          ...sx,
          display: 'grid',
          placeItems: 'center',
          backgroundColor: colors.panelAlt,
          color: colors.textSecondary,
          fontSize: size * 0.55,
          fontWeight: 700,
        }}
      >
        {company.charAt(0).toUpperCase()}
      </Box>
    );
  }
  return (
    <Box
      component="img"
      src={src}
      alt=""
      loading="lazy"
      sx={{ ...sx, objectFit: 'contain', backgroundColor: colors.strong }}
    />
  );
}
