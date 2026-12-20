/**
 * CodeLingo's learning path: Duolingo's unit banner + serpentine lesson path,
 * with a stats column for the streak, XP, hearts and the daily quest.
 *
 * Everything is derived from the static curriculum (`../data/codelingo`) and
 * the persisted CodeLingo slice of the app store, so the page needs no server.
 */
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
import { CODELINGO_TRACKS, REVIEW_LESSON_ID } from '../data/codelingo';
import {
  activeLesson,
  CODELINGO_DAILY_GOAL,
  codeLingoStreak,
  lessonPercentage,
  missedChallengeCount,
  type CodeLingoLesson,
  type CodeLingoTrack,
  type CodeLingoUnit,
} from '../learn/codelingo';
import { todayKey } from '../learn/day';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import { bounce, CODELINGO, CodeLingoMascot, threeD, trackAccent } from './codelingo-ui';
import { LANGUAGE_LOGO } from './language-logos';

const CARD_SX: SxProps<Theme> = {
  p: 1.75,
  borderRadius: 2,
  backgroundColor: colors.panel,
  border: `1px solid ${colors.border}`,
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
        p: 2,
        borderRadius: 2,
        color: colors.text,
        background: `linear-gradient(180deg, ${accent}26, ${accent}14)`,
        border: `1px solid ${accent}55`,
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
            ...threeD(accent, 'rgba(0, 0, 0, 0.45)'),
            flexShrink: 0,
            px: 2,
            height: 34,
            fontSize: 12,
            fontWeight: 800,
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

/** A track's mark: the language logo on a light chip, or the mascot for DSA. */
function TrackLogo({ track }: { track: CodeLingoTrack }) {
  const logo = track.languageId ? LANGUAGE_LOGO[track.languageId] : undefined;
  return (
    <Box
      sx={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        backgroundColor: colors.text,
        border: `1px solid ${colors.border}`,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      {logo ? (
        <Box component="img" src={logo} alt="" sx={{ width: 15, height: 15, display: 'block' }} />
      ) : (
        <CodeLingoMascot size={18} />
      )}
    </Box>
  );
}

/** The course switcher: the DSA roadmap and every language track, wrapped. */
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
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
      {tracks.map((track) => {
        const lessons = track.units.flatMap((unit) => unit.lessons);
        const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
        const selected = track.id === selectedId;
        return (
          <Button
            key={track.id}
            aria-label={`${track.title} track`}
            aria-pressed={selected}
            onClick={() => onSelect(track.id)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              height: 38,
              px: 1.1,
              borderRadius: 1,
              border: `2px solid ${selected ? CODELINGO.blue : colors.border}`,
              backgroundColor: selected ? CODELINGO.blueTint : colors.panel,
              color: selected ? CODELINGO.blue : colors.text,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: 12,
              '&:hover': {
                backgroundColor: selected ? 'rgba(107, 163, 250, 0.18)' : colors.panelAlt,
              },
            }}
          >
            <TrackLogo track={track} />
            {track.title}
            <Box
              component="span"
              sx={{ fontSize: 10, fontWeight: 600, color: colors.textMuted }}
            >
              {done}/{lessons.length}
            </Box>
          </Button>
        );
      })}
    </Box>
  );
}

/** The right column: streak/XP/hearts, the daily quest and the mascot card. */
function StatsColumn({
  streak,
  xp,
  hearts,
  todayXp,
  missed,
  onReview,
}: {
  streak: number;
  xp: number;
  hearts: number;
  todayXp: number;
  missed: number;
  onReview(): void;
}) {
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
        <Stat icon={<BoltIcon />} value={String(xp)} label="total XP" color={CODELINGO.gold} />
        <Stat icon={<FavoriteIcon />} value={String(hearts)} label="hearts" color={CODELINGO.red} />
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
            onClick={onReview}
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
        <CodeLingoMascot size={52} />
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

/** The CodeLingo tab: the course path plus the learner's stats. */
export function CodeLingoPath() {
  const navigate = useNavigate();
  const progress = useAppStore((state) => state.codelingo);
  const selectTrack = useAppStore((state) => state.selectCodeLingoTrack);
  const track =
    CODELINGO_TRACKS.find((entry) => entry.id === progress.activeTrack) ?? CODELINGO_TRACKS[0];
  const current = activeLesson(track.units, progress);
  const completed = new Set(progress.completedLessons);
  const today = todayKey();

  const open = (lesson: CodeLingoLesson): void => {
    void navigate({ href: `/learn/codelingo/${lesson.id}` });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 3,
        p: 2,
        alignItems: 'flex-start',
        flexWrap: { xs: 'wrap', lg: 'nowrap' },
        maxWidth: 1040,
        mx: 'auto',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 300, order: { xs: 2, lg: 1 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <CodeLingoMascot size={44} />
          <Box>
            <Typography sx={{ fontSize: 22, fontWeight: 800, lineHeight: 1.1 }}>CodeLingo</Typography>
            <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
              {track.description}
            </Typography>
          </Box>
        </Box>

        <TrackPicker
          tracks={CODELINGO_TRACKS}
          selectedId={track.id}
          completed={completed}
          onSelect={selectTrack}
        />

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

      <StatsColumn
        streak={codeLingoStreak(progress)}
        xp={progress.xp}
        hearts={progress.hearts}
        todayXp={progress.dailyXp[today] ?? 0}
        missed={missedChallengeCount(progress)}
        onReview={() => void navigate({ href: `/learn/codelingo/${REVIEW_LESSON_ID}` })}
      />
    </Box>
  );
}
