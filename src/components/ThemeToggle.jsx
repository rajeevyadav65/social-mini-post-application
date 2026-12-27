import { IconButton, Tooltip } from '@mui/material';
import DarkModeRoundedIcon from '@mui/icons-material/esm/DarkModeRounded.js';
import LightModeRoundedIcon from '@mui/icons-material/esm/LightModeRounded.js';
import { motion, AnimatePresence } from 'framer-motion';
import { useColorMode } from '../context/ColorModeContext';
import { brandTokens } from '../theme/theme';

/**
 * Animated moon/sun theme toggle echoing the TaskPlanet gold crescent icon.
 */
export default function ThemeToggle() {
  const { mode, toggleColorMode } = useColorMode();
  const isDark = mode === 'dark';

  return (
    <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <IconButton
        onClick={toggleColorMode}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        sx={{
          width: 38,
          height: 38,
          color: isDark ? brandTokens.gold : '#F59E0B',
          borderRadius: '50%',
          transition: 'background-color 0.2s ease, transform 0.2s ease',
          '&:hover': {
            backgroundColor: isDark
              ? 'rgba(250, 204, 21, 0.12)'
              : 'rgba(245, 158, 11, 0.12)',
          },
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={mode}
            initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {isDark ? (
              <DarkModeRoundedIcon sx={{ fontSize: 22 }} />
            ) : (
              <LightModeRoundedIcon sx={{ fontSize: 22 }} />
            )}
          </motion.span>
        </AnimatePresence>
      </IconButton>
    </Tooltip>
  );
}
