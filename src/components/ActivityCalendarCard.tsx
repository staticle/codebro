/**
 * The problemset's activity card: a MUI calendar with solved days marked, the
 * current/best streak and the problems solved on the selected day.
 */
import { Box, Typography, useMediaQuery } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { PickersDay, type PickersDayProps } from '@mui/x-date-pickers/PickersDay';
import dayjs, { type Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { useIsomorphicLayoutEffect } from '../hooks';
import { bestStreak, currentStreak, solvedOn } from '../learn/daily';
import { todayKey } from '../learn/day';
import { useAppStore } from '../state/store';
import { colors, theme } from '../theme';

/** A day cell with a dot when something was solved that day. */
function ActivityDay(props: PickersDayProps<Dayjs> & { solvedDays?: Set<string> }) {
  const { solvedDays, day, outsideCurrentMonth, ...other } = props;
  const active = !outsideCurrentMonth && solvedDays?.has(day.format('YYYY-MM-DD'));
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <PickersDay {...other} day={day} outsideCurrentMonth={outsideCurrentMonth} />
      {active && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 1,
            left: '50%',
            width: 4,
            height: 4,
            borderRadius: '50%',
            backgroundColor: colors.green,
            transform: 'translateX(-50%)',
          }}
        />
      )}
    </Box>
  );
}

export default function ActivityCalendarCard() {
  // The card reads today's date and the persisted activity log, so its markup
  // depends on when and where it loads: a prerendered snapshot (see
  // src/prerender.tsx) can never hydrate cleanly. Render the empty card first
  // (identical on the server and during hydration) and fill it in a layout
  // effect, before the browser paints, so nothing shifts.
  const [mounted, setMounted] = useState(false);
  useIsomorphicLayoutEffect(() => setMounted(true), []);
  // The card's column is hidden below lg, and the calendar is the heaviest
  // thing the home page renders: it only mounts where the card is visible.
  const visible = useMediaQuery(theme.breakpoints.up('lg'));
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: colors.panel,
        border: `1px solid ${colors.border}`,
      }}
    >
      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Activity</Typography>
      {mounted && visible && <ActivityCalendarCardBody />}
    </Box>
  );
}

function ActivityCalendarCardBody() {
  const activity = useAppStore((state) => state.activity);
  const solved = useAppStore((state) => state.solved);
  const [selected, setSelected] = useState<Dayjs>(dayjs());
  const [month, setMonth] = useState<Dayjs>(dayjs());
  const today = todayKey();
  const streak = currentStreak(activity, today);
  const best = useMemo(() => bestStreak(activity), [activity]);
  const solvedDays = useMemo(
    () => new Set(Object.keys(activity).filter((day) => (activity[day]?.length ?? 0) > 0)),
    [activity],
  );
  const dayKey = selected.format('YYYY-MM-DD');
  // MUI reserves six week rows; a five-week month would leave a blank row
  // above the footer, so the calendar is sized to the displayed month.
  const weeks = Math.ceil((month.startOf('month').day() + month.daysInMonth()) / 7);
  const problemsToday = solvedOn(activity, dayKey)
    .map((id) => PROBLEM_SUMMARIES.find((problem) => problem.id === id))
    .filter((problem): problem is NonNullable<typeof problem> => Boolean(problem));

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 0.5 }}>
        <Typography sx={{ fontSize: 24, fontWeight: 700, color: colors.accent }}>
          {streak}
        </Typography>
        <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
          day streak · best {best}
        </Typography>
      </Box>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateCalendar
          value={selected}
          onChange={(value) => value && setSelected(value)}
          onMonthChange={(value) => setMonth(value)}
          disableFuture
          showDaysOutsideCurrentMonth
          slots={{ day: ActivityDay }}
          slotProps={{ day: { solvedDays } as never }}
          sx={{
            // Left-aligned and sized to the day cells: a full-width calendar
            // would spread the week rows across the whole card, and the
            // picker's auto margins would centre the compact one.
            width: 'fit-content',
            margin: 0,
            height: 'auto',
            mt: 1,
            '& .MuiDayCalendar-weekDayLabel': { fontSize: 11, color: colors.textMuted },
            '& .MuiPickersDay-root': { fontSize: 11.5, margin: '0 1px' },
            '& .MuiPickersCalendarHeader-root': { mt: 0, mb: 0 },
            '& .MuiPickersCalendarHeader-label': { fontSize: 12.5 },
            // 40px per week row (36px day + the week row's vertical margins).
            '& .MuiDayCalendar-slideTransition': { minHeight: weeks * 40 },
          }}
        />
      </LocalizationProvider>
      <Box sx={{ mt: 1, borderTop: `1px solid ${colors.borderSubtle}`, pt: 1 }}>
        <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
          {dayKey === today ? 'Today' : selected.format('MMM D')} · {solvedOn(activity, dayKey).length}{' '}
          solved
        </Typography>
        {problemsToday.slice(0, 4).map((problem) => (
          <Typography
            key={problem.id}
            sx={{
              fontSize: 11.5,
              color: colors.textSecondary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              mt: 0.25,
            }}
          >
            · {problem.title}
          </Typography>
        ))}
        {problemsToday.length === 0 && solved.length > 0 && (
          <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.25 }}>
            Nothing solved this day.
          </Typography>
        )}
      </Box>
    </>
  );
}
