/** The page chrome shared by the lesson, DSA and problem-library browsers. */
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { colors, cardShadow } from '../theme';
import SearchBar from './SearchBar';
import { TopicTags } from './TopicTags';

/** Blue gradient banner with decorative art, shared by the learning hub heroes. */
export function HeroBand({
  art,
  image,
  pb = 4.5,
  children,
}: {
  art?: ReactNode;
  image?: string;
  pb?: number;
  children: ReactNode;
}) {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        px: { xs: 2, sm: 4 },
        pt: { xs: 3.5, sm: 4.5 },
        pb,
        color: '#ffffff',
        // A generated backdrop replaces the gradient entirely; the flat gradient
        // stays the fallback for heroes without one.
        background: image
          ? `#01579b url(${image}) center / cover no-repeat`
          : 'linear-gradient(135deg, #01579b 0%, #1976d2 60%, #039be5 100%)',
      }}
    >
      {image ? null : (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            right: { xs: -40, md: 24 },
            top: '50%',
            transform: 'translateY(-50%)',
            width: { xs: 220, md: 420 },
            height: { xs: 150, md: 220 },
            pointerEvents: 'none',
            opacity: 0.95,
          }}
        >
          {art}
        </Box>
      )}
      {children}
    </Box>
  );
}

/** The title and tagline column inside a HeroBand. */
export function HeroText({ title, tagline }: { title: string; tagline: ReactNode }) {
  return (
    <Box sx={{ position: 'relative', maxWidth: 700 }}>
      <Typography sx={{ fontSize: { xs: 28, sm: 40 }, fontWeight: 400, lineHeight: 1.15 }}>{title}</Typography>
      <Typography sx={{ fontSize: 15, opacity: 0.9, mt: 1.5, maxWidth: 620, lineHeight: 1.6 }}>{tagline}</Typography>
    </Box>
  );
}

/** One clickable row in a browser list: icon, title, subtitle and trailing chrome. */
export function EntryRow({
  icon,
  title,
  subtitle,
  trailing,
  onOpen,
}: {
  icon: ReactNode;
  title: string;
  subtitle: ReactNode;
  trailing?: ReactNode;
  onOpen(): void;
}) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 2,
        py: 1.1,
        cursor: 'pointer',
        borderBottom: `1px solid ${colors.borderSubtle}`,
        '&:hover': { backgroundColor: colors.hover },
      }}
    >
      {icon}
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          sx={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {title}
        </Typography>
        <Typography sx={{ fontSize: 10.5, color: colors.textMuted }}>{subtitle}</Typography>
      </Box>
      {trailing}
    </Box>
  );
}

/** The search field with the topic pills riding alongside it. */
export function TopicSearchBar({
  query,
  onQueryChange,
  placeholder,
  topics,
  active,
  onTopicChange,
  allLabel,
}: {
  query: string;
  onQueryChange(query: string): void;
  placeholder: string;
  topics: [string, number][];
  active: string | null;
  onTopicChange(topic: string | null): void;
  allLabel: string;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        px: { xs: 2, sm: 3 },
        pt: 2,
        pb: 1.5,
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      <SearchBar width={{ xs: '100%', sm: 280 }} value={query} onChange={onQueryChange} placeholder={placeholder}>
        <TopicTags
          topics={topics}
          active={active}
          onSelect={onTopicChange}
          allLabel={allLabel}
          sx={{ px: 0, pb: 0, flex: 1, minWidth: 0 }}
        />
      </SearchBar>
    </Box>
  );
}

/** The scrolling panel that holds a browser's rows. */
export function BrowserList({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        height: '100%',
        overflowY: 'auto',
        borderRadius: '8px',
        backgroundColor: colors.panel,
        boxShadow: cardShadow,
      }}
    >
      {children}
    </Box>
  );
}