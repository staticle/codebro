/**
 * The navbar's daily notifications: the daily problem win, due reviews and a
 * streak at risk. Items are derived from the store on render; only the ids the
 * user has acknowledged are persisted, so nothing can go stale.
 */
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { Badge, Box, IconButton, Popover, Tooltip, Typography } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { currentStreak, dailyProblem } from '../learn/daily';
import { todayKey } from '../learn/day';
import { isDue } from '../learn/srs';
import type { ReviewState } from '../learn/types';
import { useAppStore } from '../state/store';
import { colors } from '../theme';

interface Notice {
  id: string;
  title: string;
  detail: string;
}

/** Everything worth telling the user about today. */
function noticesOf(
  activity: Record<string, number[]>,
  reviews: Record<string, ReviewState>,
  today: string,
): Notice[] {
  const notices: Notice[] = [];
  const daily = dailyProblem(today, PROBLEM_SUMMARIES);
  if (daily && (activity[today] ?? []).includes(daily.id)) {
    notices.push({
      id: `daily-win:${today}`,
      title: 'Daily problem solved',
      detail: `${daily.title} is done for today. Nice work.`,
    });
  }
  const due = Object.values(reviews).filter((review) => isDue(review, today)).length;
  if (due > 0) {
    notices.push({
      id: `reviews-due:${today}`,
      title: `${due} ${due === 1 ? 'review is' : 'reviews are'} due`,
      detail: 'Spaced repetition keeps solved problems from fading.',
    });
  }
  if (currentStreak(activity, today) > 0 && !(activity[today]?.length ?? 0)) {
    notices.push({
      id: `streak-risk:${today}`,
      title: 'Streak at risk',
      detail: 'Solve one problem today to keep your streak alive.',
    });
  }
  return notices;
}

export default function NotificationBell() {
  const activity = useAppStore((state) => state.activity);
  const reviews = useAppStore((state) => state.reviews);
  const seen = useAppStore((state) => state.seenNotifications);
  const markSeen = useAppStore((state) => state.markNotificationsSeen);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const today = todayKey();
  const notices = useMemo(() => noticesOf(activity, reviews, today), [activity, reviews, today]);
  const unread = notices.filter((notice) => !seen.includes(notice.id));

  // A live win while the app is open pops a tooltip-style alert once.
  const dailySolved = notices.some((notice) => notice.id.startsWith('daily-win:'));
  const wasSolved = useRef(dailySolved);
  const [liveWin, setLiveWin] = useState(false);
  useEffect(() => {
    if (dailySolved && !wasSolved.current) setLiveWin(true);
    wasSolved.current = dailySolved;
  }, [dailySolved]);

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          aria-label={`Notifications, ${unread.length} unread`}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1,
            color: unread.length ? colors.orange : colors.textSecondary,
            '&:hover': { color: colors.text, backgroundColor: colors.hover },
          }}
        >
          <Badge
            color="error"
            badgeContent={unread.length}
            sx={{ '& .MuiBadge-badge': { fontSize: 9, height: 15, minWidth: 15 } }}
          >
            {unread.length ? (
              <NotificationsActiveIcon sx={{ fontSize: 19 }} />
            ) : (
              <NotificationsNoneIcon sx={{ fontSize: 19 }} />
            )}
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => {
          markSeen(notices.map((notice) => notice.id));
          setAnchor(null);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: 320,
              p: 1.5,
              borderRadius: 2,
              backgroundColor: colors.panelAlt,
              border: `1px solid ${colors.border}`,
            },
          },
        }}
      >
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, mb: 1 }}>Notifications</Typography>
        {notices.length === 0 && (
          <Typography sx={{ fontSize: 12, color: colors.textMuted, py: 1 }}>
            Nothing needs attention right now.
          </Typography>
        )}
        {notices.map((notice) => (
          <Box
            key={notice.id}
            sx={{
              p: 1,
              mb: 0.75,
              borderRadius: 1,
              backgroundColor: seen.includes(notice.id) ? 'transparent' : 'rgba(255, 161, 22, 0.08)',
              border: `1px solid ${seen.includes(notice.id) ? colors.borderSubtle : 'rgba(255, 161, 22, 0.3)'}`,
            }}
          >
            <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>{notice.title}</Typography>
            <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.25 }}>
              {notice.detail}
            </Typography>
          </Box>
        ))}
      </Popover>
      {liveWin && (
        <Box
          role="status"
          onClick={() => setLiveWin(false)}
          sx={{
            position: 'fixed',
            top: 58,
            right: 16,
            zIndex: 10,
            px: 1.75,
            py: 1,
            borderRadius: 2,
            cursor: 'pointer',
            fontSize: 12.5,
            fontWeight: 600,
            color: colors.text,
            backgroundColor: colors.panelAlt,
            border: `1px solid ${colors.green}`,
            boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
          }}
        >
          🎉 Daily problem solved!
        </Box>
      )}
    </>
  );
}
