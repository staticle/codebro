/**
 * The archive-style footer: a dark blue-grey band of link columns,
 * a "back to the top" affordance and a wordmark row.
 */
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useRef } from 'react';
import { PROBLEMSET_PATH } from '../paths';

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Browse',
    links: [
      { label: 'Problems', href: PROBLEMSET_PATH },
      { label: 'Learning', href: '/learning' },
      { label: 'Notes', href: '/notes' },
      { label: 'Bookmarks', href: '/bookmarks' },
    ],
  },
  {
    title: 'Learning',
    links: [
      { label: 'Overview', href: '/learning' },
      { label: 'Courses', href: '/learning/courses' },
      { label: 'Lessons', href: '/learning/lessons' },
    ],
  },
];

/** Scrolls every scrollable ancestor of the footer back to the top. */
function backToTop(element: HTMLElement | null) {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight) node.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export default function AppFooter() {
  const navigate = useNavigate();
  const ref = useRef<HTMLElement | null>(null);
  return (
    <Box ref={ref} component="footer" sx={{ backgroundColor: '#45535b', color: '#ffffff' }}>
      <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 4 }, pt: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            onClick={() => backToTop(ref.current)}
            endIcon={<ArrowUpwardIcon sx={{ fontSize: 14 }} />}
            sx={{
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 400,
              textTransform: 'none',
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' },
            }}
          >
            Back to the top
          </Button>
        </Box>
        <Box sx={{ display: 'flex', gap: { xs: 4, sm: 10 }, pb: 3, flexWrap: 'wrap' }}>
          {COLUMNS.map((column) => (
            <Box key={column.title}>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: 500,
                  mb: 1.5,
                }}
              >
                {column.title}
              </Typography>
              {column.links.map((link) => (
                <Typography
                  key={link.label}
                  onClick={() => void navigate({ href: link.href })}
                  sx={{
                    fontSize: 13,
                    mb: 0.75,
                    cursor: 'pointer',
                    color: 'rgba(255, 255, 255, 0.87)',
                    '&:hover': { color: '#ffffff' },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>
        <Box
          sx={{
            borderTop: '1px solid rgba(255, 255, 255, 0.2)',
            py: 1.5,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography sx={{ fontSize: 18, fontWeight: 500 }}>codebro</Typography>
          <Typography
            sx={{
              fontSize: 11,
              color: 'rgba(255, 255, 255, 0.7)',
            }}
          >
            practice · learn · debug
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
