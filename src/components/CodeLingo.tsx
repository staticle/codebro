/**
 * CodeLingo's learning path: Duolingo's unit banner + serpentine lesson path,
 * with a stats column for the streak, XP, hearts and the daily quest.
 *
 * Everything is derived from the static curriculum (`../data/codelingo`) and
 * the persisted CodeLingo slice of the app store, so the page needs no server.
 */
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BoltIcon from '@mui/icons-material/Bolt';
import CheckIcon from '@mui/icons-material/Check';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import StarIcon from '@mui/icons-material/Star';
import {
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { CODELINGO_TRACKS, REVIEW_LESSON_ID, trackForSlug, trackSlug } from '../data/codelingo';
import {
  activeLesson,
  CODELINGO_DAILY_GOAL,
  codeLingoStreak,
  lessonPercentage,
  missedChallengeCount,
  type CodeLingoLesson,
  type CodeLingoProgress,
  type CodeLingoTrack,
  type CodeLingoUnit,
} from '../learn/codelingo';
import { todayKey } from '../learn/day';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import { bounce, CODELINGO, CodeLingoMascot, threeD, trackAccent } from './codelingo-ui';
import { LANGUAGE_LOGO } from './language-logos';

// Borderless card elevation: a faint blue breath by default; the clickable
// track cards bloom into CARD_GLOW_STRONG on hover. The accent is a CSS
// variable, so tints mix from it.
const CARD_GLOW = '0 2px 8px -4px color-mix(in srgb, var(--cb-blue) 40%, transparent)';
const CARD_GLOW_STRONG =
  '0 10px 32px -12px color-mix(in srgb, var(--cb-blue) 58%, transparent), 0 4px 12px -6px color-mix(in srgb, var(--cb-blue) 34%, transparent)';

const CARD_SX: SxProps<Theme> = {
  p: 2.5,
  borderRadius: '8px',
  backgroundColor: colors.panel,
  boxShadow: CARD_GLOW,
};

/** The path's snake offset in pixels for a lesson index. */
function pathOffset(index: number): number {
  const cycle = index % 8;
  if (cycle <= 2) return cycle * 34;
  if (cycle <= 6) return (4 - cycle) * 34;
  return (cycle - 8) * 34;
}

/** The icon for a path node: lock, check, crown on the last lesson, or star. */
function iconFor(locked: boolean, completed: boolean, last: boolean) {
  if (locked) return LockOutlinedIcon;
  if (completed) return CheckIcon;
  return last ? EmojiEventsIcon : StarIcon;
}

/** The button's accessible name, which doubles as the state label. */
function labelFor(lesson: CodeLingoLesson, locked: boolean, completed: boolean): string {
  if (locked) return `Locked lesson: ${lesson.title}`;
  return completed ? `Practice lesson: ${lesson.title}` : `Start lesson: ${lesson.title}`;
}

/** The bouncing "Start" bubble above the current lesson. */
function StartBubble() {
  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        mb: 1.25,
        px: 1.5,
        py: 0.7,
        borderRadius: '999px',
        border: `2px solid ${colors.border}`,
        backgroundColor: colors.panel,
        color: CODELINGO.green,
        fontWeight: 800,
        fontSize: 11,
        letterSpacing: 0.8,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        animation: `${bounce} 1.2s ease-in-out infinite`,
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          border: '6px solid transparent',
          borderTopColor: colors.border,
        },
      }}
    >
      Start
    </Box>
  );
}

/** The round lesson button, wrapped in the current lesson's progress ring. */
function LessonCircle({
  lesson,
  icon: Icon,
  label,
  locked,
  current,
  completed,
  percentage,
  onOpen,
}: {
  lesson: CodeLingoLesson;
  icon: ReturnType<typeof iconFor>;
  label: string;
  locked: boolean;
  current: boolean;
  completed: boolean;
  percentage: number;
  onOpen(lesson: CodeLingoLesson): void;
}) {
  return (
    <Box sx={{ position: 'relative', width: current ? 92 : 66, height: current ? 92 : 66 }}>
      {current && (
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={92}
          thickness={5}
          sx={{
            color: CODELINGO.green,
            position: 'absolute',
            inset: 0,
            '& .MuiCircularProgress-circle': { strokeLinecap: 'round' },
            '& .MuiCircularProgress-circleDeterminate:first-of-type': { color: colors.border },
          }}
        />
      )}
      <Button
        aria-label={label}
        disabled={locked}
        onClick={() => onOpen(lesson)}
        sx={{
          position: 'absolute',
          inset: current ? '13px' : 0,
          minWidth: 0,
          p: 0,
          borderRadius: '50%',
          ...threeD(CODELINGO.green, CODELINGO.greenDark),
          '&.Mui-disabled': {
            backgroundColor: CODELINGO.locked,
            boxShadow: `0 4px 0 ${CODELINGO.lockedDark}`,
          },
        }}
      >
        <Icon
          sx={{
            fontSize: current ? 32 : 27,
            color: locked ? colors.textMuted : colors.onAccent,
            ...(completed && { strokeWidth: 3 }),
          }}
        />
      </Button>
    </Box>
  );
}

/** One lesson's place on the path: serpentine offset, locked/current/completed. */
function LessonNode({
  lesson,
  index,
  last,
  completed,
  current,
  percentage,
  onOpen,
}: {
  lesson: CodeLingoLesson;
  index: number;
  last: boolean;
  completed: boolean;
  current: boolean;
  percentage: number;
  onOpen(lesson: CodeLingoLesson): void;
}) {
  const locked = !completed && !current;
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        width: '100%',
        mt: index === 0 ? 6 : 2.5,
      }}
    >
      <Box sx={{ position: 'relative', transform: `translateX(${pathOffset(index)}px)` }}>
        {current && <StartBubble />}
        <LessonCircle
          lesson={lesson}
          icon={iconFor(locked, completed, last)}
          label={labelFor(lesson, locked, completed)}
          locked={locked}
          current={current}
          completed={completed}
          percentage={percentage}
          onOpen={onOpen}
        />
      </Box>
    </Box>
  );
}

/** The green unit header with the unit's Continue button. */
function UnitBanner({
  unit,
  order,
  current,
  onContinue,
}: {
  unit: CodeLingoUnit;
  order: number;
  current: boolean;
  onContinue(): void;
}) {
  const accent = trackAccent(unit.color);
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2.25,
        borderRadius: '12px',
        color: colors.text,
        // The accent is a CSS variable, so tints mix from it instead of
        // appending hex alpha suffixes.
        background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 12%, transparent), color-mix(in srgb, ${accent} 4%, transparent))`,
        border: `1px solid color-mix(in srgb, ${accent} 30%, transparent)`,
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 1.2, color: accent }}
        >
          UNIT {order}
        </Typography>
        <Typography sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>{unit.title}</Typography>
        <Typography sx={{ fontSize: 12.5, color: colors.textSecondary }}>
          {unit.description}
        </Typography>
      </Box>
      {current && (
        <Button
          onClick={onContinue}
          sx={{
            ...threeD(accent, `color-mix(in srgb, ${accent} 60%, transparent)`),
            flexShrink: 0,
            px: 2.5,
            height: 36,
            fontSize: 12,
            fontWeight: 700,
            borderRadius: '999px',
          }}
        >
          Continue
        </Button>
      )}
    </Box>
  );
}

/** One stat in the progress row. */
function Stat({
  icon,
  value,
  label,
  color,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
      <Box sx={{ display: 'flex', color, '& svg': { fontSize: 20 } }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.1 }}>{value}</Typography>
        <Typography sx={{ fontSize: 9.5, color: colors.textMuted, whiteSpace: 'nowrap' }}>
          {label}
        </Typography>
      </Box>
    </Box>
  );
}

/** Generated course-card art per track, keyed by bare file name. */
const TRACK_ART = Object.fromEntries(
  Object.entries(
    import.meta.glob('../assets/codelingo/*.{png,jpg,jpeg,webp}', {
      eager: true,
      import: 'default',
    }),
  ).map(([file, url]) => [file.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), url as string]),
) as Record<string, string>;

// Language tracks are keyed `lang-<id>`; the art files use the bare id.
const artFor = (trackId: string) =>
  TRACK_ART[trackId] ?? TRACK_ART[trackId.replace(/^lang-/, '')];

/** The course switcher: one card per track, like the Learn page's course cards. */
function TrackPicker({
  tracks,
  selectedId,
  completed,
  onSelect,
}: {
  tracks: CodeLingoTrack[];
  selectedId: string;
  completed: Set<string>;
  onSelect(trackId: string): void;
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
        gap: 1.5,
        mb: 2.5,
      }}
    >
      {tracks.map((track) => {
        const lessons = track.units.flatMap((unit) => unit.lessons);
        const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
        const selected = track.id === selectedId;
        const art = artFor(track.id);
        const logo = track.languageId ? LANGUAGE_LOGO[track.languageId] : undefined;
        return (
          <Box
            key={track.id}
            component="button"
            type="button"
            aria-label={`${track.title} track`}
            aria-pressed={selected}
            onClick={() => onSelect(track.id)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              textAlign: 'left',
              p: 0,
              cursor: 'pointer',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: colors.panel,
              boxShadow: CARD_GLOW,
              transition: 'box-shadow 180ms ease, transform 180ms ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: CARD_GLOW_STRONG,
              },
            }}
          >
            <Box
              sx={{
                height: 96,
                backgroundColor: '#e8f0fe',
                borderBottom: `1px solid ${colors.borderSubtle}`,
                display: 'grid',
                placeItems: 'center',
                overflow: 'hidden',
              }}
            >
              {art ? (
                <Box
                  component="img"
                  src={art}
                  alt=""
                  loading="lazy"
                  sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : logo ? (
                <Box
                  component="img"
                  src={logo}
                  alt=""
                  sx={{ width: 40, height: 40, display: 'block' }}
                />
              ) : (
                <CodeLingoMascot size={44} />
              )}
            </Box>
            <Box sx={{ px: 1.5, py: 1.25, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: colors.text }}>
                {track.title}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <LinearProgress
                    variant="determinate"
                    value={lessons.length ? (done / lessons.length) * 100 : 0}
                    sx={{
                      height: 6,
                      borderRadius: '999px',
                      backgroundColor: colors.border,
                      '& .MuiLinearProgress-bar': {
                        borderRadius: '999px',
                        backgroundColor: selected ? CODELINGO.blue : CODELINGO.green,
                      },
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: colors.textMuted }}>
                  {done}/{lessons.length}
                </Typography>
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

/** The right column: streak/XP/hearts, the daily quest and the mascot card. */
function StatsColumn({ progress }: { progress: CodeLingoProgress }) {
  const navigate = useNavigate();
  const today = todayKey();
  const streak = codeLingoStreak(progress, today);
  const todayXp = progress.dailyXp[today] ?? 0;
  const missed = missedChallengeCount(progress);
  return (
    <Box
      sx={{
        width: { xs: '100%', lg: 300 },
        flexShrink: 0,
        order: { xs: 1, lg: 2 },
        position: { lg: 'sticky' },
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      <Box sx={{ ...CARD_SX, display: 'flex', justifyContent: 'space-between', gap: 1 }}>
        <Stat icon={<LocalFireDepartmentIcon />} value={String(streak)} label="day streak" color={CODELINGO.gold} />
        <Stat icon={<BoltIcon />} value={String(progress.xp)} label="total XP" color={CODELINGO.gold} />
        <Stat icon={<FavoriteIcon />} value={String(progress.hearts)} label="hearts" color={CODELINGO.red} />
      </Box>

      <Box sx={CARD_SX}>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Daily quest</Typography>
        <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.25 }}>
          Earn {CODELINGO_DAILY_GOAL} XP today
        </Typography>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, (todayXp / CODELINGO_DAILY_GOAL) * 100)}
          sx={{
            height: 10,
            borderRadius: '999px',
            mt: 1.25,
            backgroundColor: colors.border,
            '& .MuiLinearProgress-bar': { backgroundColor: CODELINGO.gold },
          }}
        />
        <Typography sx={{ fontSize: 11, color: colors.textMuted, mt: 0.75 }}>
          {Math.min(todayXp, CODELINGO_DAILY_GOAL)} / {CODELINGO_DAILY_GOAL} XP
          {todayXp >= CODELINGO_DAILY_GOAL ? ' · complete!' : ''}
        </Typography>
      </Box>

      {missed > 0 && (
        <Box sx={CARD_SX}>
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Mistake review</Typography>
          <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.25 }}>
            {missed} {missed === 1 ? 'challenge' : 'challenges'} answered wrong, waiting to be
            retried.
          </Typography>
          <Button
            onClick={() => void navigate({ href: `/learning/courses/${REVIEW_LESSON_ID}` })}
            aria-label="Review mistakes"
            sx={{
              ...threeD(CODELINGO.blue, CODELINGO.blueDark),
              mt: 1.25,
              height: 34,
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            Review
          </Button>
        </Box>
      )}

      <Box
        sx={{
          ...CARD_SX,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          backgroundColor: colors.panelAlt,
        }}
      >
        <CodeLingoMascot size={60} />
        <Box>
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Five minutes a day</Typography>
          <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
            Finish a lesson to grow your streak and earn XP.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

/** The blue hero band shared by the courses overview and a track page. */
function CodeLingoHero({ track, heading }: { track: CodeLingoTrack; heading?: string }) {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        px: { xs: 2, sm: 4 },
        py: { xs: 3, sm: 3.5 },
        color: '#ffffff',
        background: 'linear-gradient(135deg, #01579b 0%, #1976d2 60%, #039be5 100%)',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          right: { xs: -20, md: 40 },
          top: '50%',
          transform: 'translateY(-50%)',
          opacity: 0.18,
          pointerEvents: 'none',
        }}
      >
        <svg viewBox="0 0 260 160" width="260" height="160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="80" r="70" fill="#fff" />
          <circle cx="70" cy="50" r="34" fill="#fff" />
          <circle cx="120" cy="120" r="24" fill="#fff" />
          <path d="M40 130 L80 90 L120 105 L170 55 L220 70" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="80" cy="90" r="7" fill="#fbbc05" />
          <circle cx="120" cy="105" r="7" fill="#fbbc05" />
          <circle cx="170" cy="55" r="7" fill="#fbbc05" />
          <circle cx="220" cy="70" r="9" fill="#8bd5a0" />
        </svg>
      </Box>
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 2, maxWidth: 1040, mx: 'auto' }}>
        <CodeLingoMascot size={110} />
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85 }}>
            Courses
          </Typography>
          <Typography sx={{ fontSize: { xs: 26, sm: 34 }, fontWeight: 400, lineHeight: 1.15 }}>
            {heading ?? 'CodeLingo'}
          </Typography>
          <Typography sx={{ fontSize: 14, opacity: 0.9, mt: 0.5, maxWidth: 620 }}>
            {track.description}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

const PAGE_ROW_SX: SxProps<Theme> = {
  display: 'flex',
  gap: 3,
  px: { xs: 2, sm: 3 },
  py: 2.5,
  alignItems: 'flex-start',
  flexWrap: { xs: 'wrap', lg: 'nowrap' },
  maxWidth: 1040,
  mx: 'auto',
};

const MAIN_COLUMN_SX: SxProps<Theme> = { flex: 1, minWidth: 300, order: { xs: 2, lg: 1 } };

/** The courses overview: track cards plus stats; unit paths live at /learn/courses/<slug>. */
export function CodeLingoCoursesPage() {
  const navigate = useNavigate();
  const progress = useAppStore((state) => state.codelingo);
  const selectTrack = useAppStore((state) => state.selectCodeLingoTrack);
  const track =
    CODELINGO_TRACKS.find((entry) => entry.id === progress.activeTrack) ?? CODELINGO_TRACKS[0];

  return (
    <Box>
      <CodeLingoHero track={track} />
      <Box sx={PAGE_ROW_SX}>
        <Box sx={MAIN_COLUMN_SX}>
          <TrackPicker
            tracks={CODELINGO_TRACKS}
            selectedId={track.id}
            completed={new Set(progress.completedLessons)}
            onSelect={(id) => {
              selectTrack(id);
              void navigate({ href: `/learning/courses/${trackSlug(id)}` });
            }}
          />
        </Box>
        <StatsColumn progress={progress} />
      </Box>
    </Box>
  );
}

/** One track's unit path plus the learner's stats, at /learning/courses/<slug>. */
export function CodeLingoTrackPage({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const progress = useAppStore((state) => state.codelingo);
  const track = trackForSlug(slug);
  const current = track ? activeLesson(track.units, progress) : undefined;
  const completed = new Set(progress.completedLessons);

  const open = (lesson: CodeLingoLesson): void => {
    void navigate({ href: `/learning/courses/${lesson.id}` });
  };

  if (!track) return <CodeLingoCoursesPage />;

  // The app shell clips overflow, so this page owns its scrolling like the
  // lesson page does.
  return (
    <Box sx={{ height: '100%', overflowY: 'auto' }}>
      <CodeLingoHero track={track} heading={track.title} />
      <Box sx={{ maxWidth: 1040, mx: 'auto', px: { xs: 2, sm: 3 }, pt: 2 }}>
        <Button
          size="small"
          startIcon={<ArrowBackIcon />}
          onClick={() => void navigate({ href: '/learning/courses' })}
          sx={{ color: colors.textSecondary, px: 1 }}
        >
          All courses
        </Button>
      </Box>
      <Box sx={PAGE_ROW_SX}>
        <Box sx={MAIN_COLUMN_SX}>
          {track.units.map((unit, unitIndex) => (
            <Box key={unit.id} sx={{ mb: 4 }}>
              <UnitBanner
                unit={unit}
                order={unitIndex + 1}
                current={unit.lessons.some((lesson) => lesson.id === current?.id)}
                onContinue={() => current && open(current)}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1 }}>
                {unit.lessons.map((lesson, index) => (
                  <LessonNode
                    key={lesson.id}
                    lesson={lesson}
                    index={index}
                    last={index === unit.lessons.length - 1}
                    completed={completed.has(lesson.id)}
                    current={lesson.id === current?.id}
                    percentage={lessonPercentage(progress, lesson)}
                    onOpen={open}
                  />
                ))}
              </Box>
            </Box>
          ))}
        </Box>
        <StatsColumn progress={progress} />
      </Box>
    </Box>
  );
}
