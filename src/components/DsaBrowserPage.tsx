/** The DSA visualisation browser: lists the catalogue without loading implementations. */
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { Box, Typography } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { DSA_CATALOG, DSA_CATEGORIES, type DsaSpecMeta } from '../dsa/catalog-meta';
import { colors } from '../theme';
import dsaHeroArt from '../assets/learn/dsa-hero.png';
import { BrowserList, EntryRow, HeroBand, HeroText, TopicSearchBar } from './BrowserPage';
import { LearnShell } from './LearnShell';
import { useListFilters } from './problem-filters';

function DsaRow({ spec, onOpen }: { spec: DsaSpecMeta; onOpen(): void }) {
  return (
    <EntryRow
      icon={<SmartToyIcon sx={{ fontSize: 16, color: colors.textMuted, flexShrink: 0 }} />}
      title={spec.title}
      subtitle={`${spec.category} · ${spec.blurb}`}
      onOpen={onOpen}
    />
  );
}

function DsaBrowserBody() {
  const navigate = useNavigate();
  // The URL's `topic` param names the DSA category pill on this page.
  const { query, topic: category, update } = useListFilters();
  const specs = useMemo(() => {
    const term = query.trim().toLowerCase();
    return DSA_CATALOG.filter(
      (spec) =>
        (!category || spec.category === category) &&
        (!term || spec.title.toLowerCase().includes(term) || spec.blurb.toLowerCase().includes(term)),
    );
  }, [category, query]);
  const counts = useMemo(
    () => DSA_CATEGORIES.map((name) => [name, DSA_CATALOG.filter((spec) => spec.category === name).length] as [string, number]),
    [],
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <HeroBand image={dsaHeroArt}>
        <HeroText
          title="DSA visualisations"
          tagline={`Step through ${DSA_CATALOG.length} structures - stacks, trees, heaps, graphs and sorting - one operation at a time, with tutorials and quizzes.`}
        />
      </HeroBand>
      <TopicSearchBar
        query={query}
        onQueryChange={(query) => update({ query })}
        placeholder="Search structures"
        topics={counts}
        active={category}
        onTopicChange={(label) => update({ topic: label })}
        allLabel="All"
      />
      <Box sx={{ flex: 1, minHeight: 0, px: { xs: 2, sm: 3 }, pb: 2 }}>
        <BrowserList>
          {specs.map((spec) => (
            <DsaRow
              key={spec.id}
              spec={spec}
              onOpen={() => void navigate({ to: '/learning/dsa/$structureId', params: { structureId: spec.id } })}
            />
          ))}
          {specs.length === 0 && (
            <Typography sx={{ p: 4, textAlign: 'center', fontSize: 12.5, color: colors.textMuted }}>
              No structures match.
            </Typography>
          )}
        </BrowserList>
      </Box>
    </Box>
  );
}

export function DsaBrowserPage() {
  return (
    <LearnShell tab="dsa">
      <DsaBrowserBody />
    </LearnShell>
  );
}
