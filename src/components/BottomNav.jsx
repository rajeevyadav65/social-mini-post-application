import PropTypes from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, ButtonBase, Stack, Tooltip, Typography } from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/esm/HomeOutlined.js';
import AssignmentOutlinedIcon from '@mui/icons-material/esm/AssignmentOutlined.js';
import PublicRoundedIcon from '@mui/icons-material/esm/PublicRounded.js';
import EmojiEventsOutlinedIcon from '@mui/icons-material/esm/EmojiEventsOutlined.js';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/esm/ChatBubbleOutlineRounded.js';
import PersonOutlineRoundedIcon from '@mui/icons-material/esm/PersonOutlineRounded.js';
import AutoAwesomeRoundedIcon from '@mui/icons-material/esm/AutoAwesomeRounded.js';
import { brandTokens } from '../theme/theme';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', icon: HomeOutlinedIcon, path: '/home' },
  { key: 'tasks', label: 'Tasks', icon: AssignmentOutlinedIcon, path: '/tasks' },
  { key: 'social', label: 'Social', icon: PublicRoundedIcon, path: '/' },
  { key: 'leaderboard', label: 'Leader Board', icon: EmojiEventsOutlinedIcon, path: '/leaderboard' },
  { key: 'chat', label: 'Chat', icon: ChatBubbleOutlineRoundedIcon, path: '/chat' },
];

/**
 * Navigation shell — every destination routes cleanly:
 * - Mobile / tablet: fixed bottom bar
 * - Desktop (lg+): slim left navigation rail with Profile shortcut
 */
export default function BottomNav({ variant = 'mobile' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const isProfileRoute = pathname === '/profile';

  const isActive = (item) => {
    if (item.path === '/') return pathname === '/';
    return pathname.startsWith(item.path);
  };

  if (variant === 'rail') {
    return (
      <Box
        component="nav"
        aria-label="Primary navigation"
        sx={{
          position: 'sticky',
          top: 76,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
          py: 2,
          px: 1,
          borderRadius: 4,
          bgcolor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(21, 26, 48, 0.72)' : 'rgba(255, 255, 255, 0.85)',
          border: (theme) => `1px solid ${theme.palette.divider}`,
          backdropFilter: 'blur(12px)',
          height: 'fit-content',
        }}
      >
        <Box
          onClick={() => navigate('/home')}
          sx={{
            width: 42,
            height: 42,
            borderRadius: 3,
            background: brandTokens.purpleGradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            mb: 1,
            boxShadow: '0 8px 20px rgba(124, 58, 237, 0.35)',
          }}
        >
          <AutoAwesomeRoundedIcon sx={{ color: '#fff', fontSize: 22 }} />
        </Box>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Tooltip key={item.key} title={item.label} placement="right">
              <ButtonBase
                onClick={() => navigate(item.path)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                sx={{
                  width: 56,
                  py: 1.1,
                  borderRadius: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.4,
                  color: active ? brandTokens.blue : 'text.secondary',
                  bgcolor: active ? 'rgba(30, 136, 255, 0.14)' : 'transparent',
                  boxShadow: active ? '0 0 18px rgba(30, 136, 255, 0.22)' : 'none',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    color: active ? brandTokens.blue : 'text.primary',
                    bgcolor: active
                      ? 'rgba(30, 136, 255, 0.18)'
                      : (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(15,23,42,0.05)',
                  },
                }}
              >
                <Icon
                  sx={{
                    fontSize: 22,
                    color:
                      item.key === 'leaderboard' && active
                        ? brandTokens.gold
                        : 'inherit',
                  }}
                />
                <Typography
                  sx={{
                    fontSize: '0.62rem',
                    fontWeight: active ? 700 : 500,
                    lineHeight: 1.1,
                    textAlign: 'center',
                  }}
                >
                  {item.key === 'leaderboard' ? 'Board' : item.label}
                </Typography>
              </ButtonBase>
            </Tooltip>
          );
        })}

        <Tooltip title="Profile" placement="right">
          <ButtonBase
            onClick={() => navigate('/profile')}
            aria-label="Profile"
            aria-current={isProfileRoute ? 'page' : undefined}
            sx={{
              width: 56,
              py: 1.1,
              borderRadius: 3,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.4,
              mt: 0.5,
              color: isProfileRoute ? brandTokens.purpleEnd : 'text.secondary',
              bgcolor: isProfileRoute ? 'rgba(168, 85, 247, 0.16)' : 'transparent',
              boxShadow: isProfileRoute ? '0 0 18px rgba(168, 85, 247, 0.24)' : 'none',
              transition: 'all 0.2s ease',
              '&:hover': {
                color: isProfileRoute ? brandTokens.purpleEnd : 'text.primary',
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(15,23,42,0.05)',
              },
            }}
          >
            <PersonOutlineRoundedIcon sx={{ fontSize: 22 }} />
            <Typography sx={{ fontSize: '0.62rem', fontWeight: isProfileRoute ? 700 : 500 }}>
              Profile
            </Typography>
          </ButtonBase>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Box
      component="nav"
      aria-label="Bottom navigation"
      sx={{
        display: { xs: 'block', lg: 'none' },
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 95,
        backdropFilter: 'blur(16px)',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark'
            ? 'rgba(11, 15, 30, 0.92)'
            : 'rgba(255, 255, 255, 0.94)',
        borderTop: (theme) => `1px solid ${theme.palette.divider}`,
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-around"
        sx={{ maxWidth: 480, mx: 'auto', height: 60, px: 0.5 }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <ButtonBase
              key={item.key}
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              sx={{
                flex: 1,
                height: 54,
                borderRadius: 2.5,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.35,
                color: active ? brandTokens.blue : 'text.secondary',
                transition: 'color 0.2s ease',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  px: 1.3,
                  py: 0.25,
                  borderRadius: 99,
                  bgcolor: active ? 'rgba(30, 136, 255, 0.14)' : 'transparent',
                  boxShadow: active ? '0 0 14px rgba(30, 136, 255, 0.28)' : 'none',
                }}
              >
                <Icon
                  sx={{
                    fontSize: 22,
                    color: item.key === 'leaderboard' ? brandTokens.gold : 'inherit',
                  }}
                />
              </Box>
              <Typography
                noWrap
                sx={{
                  fontSize: '0.66rem',
                  fontWeight: active ? 700 : 500,
                  lineHeight: 1.1,
                }}
              >
                {item.label}
              </Typography>
            </ButtonBase>
          );
        })}
      </Stack>
    </Box>
  );
}

BottomNav.propTypes = {
  variant: PropTypes.oneOf(['mobile', 'rail']),
};
