import { Box } from '@mui/material';
import { Outlet } from '@tanstack/react-router';

const SHELL_SX = {
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  '@supports (height: 100dvh)': { height: '100dvh' },
  overflow: 'hidden',
} as const;

/** The app shell: the routed page fills the viewport below the browser chrome. */
export default function App() {
  return (
    <Box sx={SHELL_SX}>
      <Outlet />
    </Box>
  );
}
