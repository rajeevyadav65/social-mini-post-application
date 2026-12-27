import { createTheme } from '@mui/material/styles';

/**
 * Shared design tokens matching the TaskPlanet Social visual language.
 * Dark mode is the default surface; Light mode mirrors the same accents cleanly.
 */
export const brandTokens = {
  blue: '#1E88FF',
  blueHover: '#1670D6',
  purpleStart: '#7C3AED',
  purpleEnd: '#A855F7',
  purpleGradient: 'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)',
  blueGradient: 'linear-gradient(135deg, #1E88FF 0%, #38BDF8 100%)',
  gold: '#FACC15',
  amber: '#F59E0B',
  green: '#22C55E',
  rose: '#F43F5E',
  darkBg: '#0B0F1E',
  darkBgElevated: '#0E1226',
  darkCard: '#151A30',
  darkBorder: 'rgba(255, 255, 255, 0.08)',
  lightBg: '#F5F7FB',
  lightCard: '#FFFFFF',
  lightBorder: 'rgba(15, 23, 42, 0.08)',
};

/**
 * Builds the MUI v5 theme for the requested color mode.
 * @param {'dark' | 'light'} mode
 */
export function getTheme(mode = 'dark') {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: brandTokens.purpleStart,
        light: brandTokens.purpleEnd,
        dark: '#6D28D9',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: brandTokens.blue,
        light: '#60A5FA',
        dark: brandTokens.blueHover,
        contrastText: '#FFFFFF',
      },
      success: {
        main: brandTokens.green,
      },
      warning: {
        main: brandTokens.gold,
      },
      error: {
        main: '#EF4444',
      },
      background: {
        default: isDark ? brandTokens.darkBg : brandTokens.lightBg,
        paper: isDark ? brandTokens.darkCard : brandTokens.lightCard,
      },
      text: {
        primary: isDark ? '#F1F5F9' : '#0F172A',
        secondary: isDark ? '#94A3B8' : '#475569',
      },
      divider: isDark ? brandTokens.darkBorder : brandTokens.lightBorder,
    },
    shape: {
      borderRadius: 16,
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.02em' },
      h2: { fontWeight: 800, letterSpacing: '-0.02em' },
      h3: { fontWeight: 700, letterSpacing: '-0.015em' },
      h4: { fontWeight: 700, letterSpacing: '-0.01em' },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600, fontSize: '0.95rem' },
      subtitle2: { fontWeight: 600, fontSize: '0.85rem' },
      body1: { fontSize: '0.9375rem', lineHeight: 1.55 },
      body2: { fontSize: '0.875rem', lineHeight: 1.5 },
      button: {
        textTransform: 'none',
        fontWeight: 600,
        letterSpacing: '0.01em',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? brandTokens.darkBg : brandTokens.lightBg,
            backgroundImage: isDark
              ? 'radial-gradient(ellipse at 50% 0%, rgba(124, 58, 237, 0.08) 0%, transparent 55%)'
              : 'none',
            backgroundAttachment: 'fixed',
            transition: 'background-color 0.3s ease, color 0.3s ease',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderRadius: 18,
            border: `1px solid ${isDark ? brandTokens.darkBorder : brandTokens.lightBorder}`,
            boxShadow: isDark
              ? '0 8px 30px rgba(0, 0, 0, 0.28)'
              : '0 4px 20px rgba(15, 23, 42, 0.05)',
            transition: 'background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.2s ease, transform 0.2s ease',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            border: `1px solid ${isDark ? brandTokens.darkBorder : brandTokens.lightBorder}`,
            boxShadow: isDark
              ? '0 8px 28px rgba(0, 0, 0, 0.26)'
              : '0 4px 18px rgba(15, 23, 42, 0.05)',
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '8px 16px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : brandTokens.lightBorder}`,
            backgroundColor: isDark ? '#141930' : '#FFFFFF',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : brandTokens.lightBorder}`,
            backgroundColor: isDark ? 'rgba(21, 26, 48, 0.96)' : '#FFFFFF',
            backdropFilter: 'blur(16px)',
            boxShadow: isDark
              ? '0 16px 40px rgba(0, 0, 0, 0.5)'
              : '0 12px 32px rgba(15, 23, 42, 0.12)',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: isDark ? 'rgba(11, 15, 30, 0.5)' : 'rgba(241, 245, 249, 0.7)',
            transition: 'background-color 0.2s ease, border-color 0.2s ease',
            '& fieldset': {
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)',
            },
            '&:hover fieldset': {
              borderColor: isDark ? 'rgba(168,85,247,0.45)' : 'rgba(124,58,237,0.45)',
            },
            '&.Mui-focused fieldset': {
              borderColor: brandTokens.purpleEnd,
              borderWidth: 1.5,
            },
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.07)',
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            borderRadius: 8,
            fontSize: '0.75rem',
            fontWeight: 500,
          },
        },
      },
    },
  });
}

/**
 * Deterministic avatar gradient for users without a photo URL.
 * @param {string} name
 * @returns {string}
 */
export function getAvatarGradient(name = 'User') {
  const palettes = [
    'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    'linear-gradient(135deg, #1E88FF 0%, #7C3AED 100%)',
    'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
    'linear-gradient(135deg, #10B981 0%, #1E88FF 100%)',
    'linear-gradient(135deg, #6366F1 0%, #A855F7 100%)',
    'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palettes[Math.abs(hash) % palettes.length];
}
