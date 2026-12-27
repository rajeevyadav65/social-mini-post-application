import { useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import PersonOutlineRoundedIcon from '@mui/icons-material/esm/PersonOutlineRounded.js';
import AccountCircleOutlinedIcon from '@mui/icons-material/esm/AccountCircleOutlined.js';
import HelpOutlineRoundedIcon from '@mui/icons-material/esm/HelpOutlineRounded.js';
import LogoutRoundedIcon from '@mui/icons-material/esm/LogoutRounded.js';
import AppsRoundedIcon from '@mui/icons-material/esm/AppsRounded.js';
import { useAuth } from '../context/AuthContext';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from './NotificationCenter';

/**
 * Sticky TaskPlanet-style top app bar with bold "Social" heading on the left,
 * and points chip, wallet chip, notifications, animated theme toggle, and
 * level-badged avatar menu on the right.
 */
export default function AppHeader({
  title = 'Social',
  posts = [],
  onOpenProfileDrawer,
  onSelectPost,
  onNotify,
}) {
  const { user, points, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);
  const levelProgress = Math.min(100, Math.round((points % 500) / 5));

  const handleClose = () => setAnchorEl(null);

  const handleProfilePage = () => {
    handleClose();
    navigate('/profile');
  };

  const handleProfileDrawer = () => {
    handleClose();
    if (onOpenProfileDrawer) onOpenProfileDrawer();
    else navigate('/profile');
  };

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        height: 60,
        px: { xs: 1.5, sm: 2.5 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backdropFilter: 'blur(16px)',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark'
            ? 'rgba(11, 15, 30, 0.86)'
            : 'rgba(245, 247, 251, 0.88)',
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* Left: Page title */}
      <Typography
        component="h1"
        onClick={() => navigate('/')}
        sx={{
          fontSize: { xs: '1.25rem', sm: '1.4rem' },
          fontWeight: 800,
          letterSpacing: '-0.02em',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {title}
      </Typography>

      {/* Right: Coins, Wallet, Notifications, Theme Toggle, Avatar */}
      <Stack direction="row" alignItems="center" spacing={{ xs: 0.6, sm: 1 }}>
        {/* Gold points chip */}
        <Box
          onClick={handleProfileDrawer}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleProfileDrawer()}
          aria-label={`${points} reward points`}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            px: { xs: 0.9, sm: 1.2 },
            py: 0.45,
            borderRadius: 99,
            cursor: 'pointer',
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.06)'
                : 'rgba(15, 23, 42, 0.05)',
            border: (theme) => `1px solid ${theme.palette.divider}`,
            transition: 'transform 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)' },
          }}
        >
          <Typography
            className="tabular-nums"
            sx={{
              fontSize: { xs: '0.78rem', sm: '0.84rem' },
              fontWeight: 700,
              color: '#EF4444',
              lineHeight: 1,
            }}
          >
            {points}
          </Typography>
          <Box
            sx={{
              width: 19,
              height: 19,
              borderRadius: '50%',
              bgcolor: brandTokens.gold,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <StarRoundedIcon sx={{ fontSize: 13, color: '#0B0F1E' }} />
          </Box>
        </Box>

        {/* Wallet chip (hidden on very narrow 320px screens to prevent overflow) */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            px: 1.25,
            py: 0.5,
            borderRadius: 99,
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.06)'
                : 'rgba(15, 23, 42, 0.05)',
            border: (theme) => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography
            className="tabular-nums"
            sx={{ fontSize: '0.84rem', fontWeight: 700, lineHeight: 1 }}
          >
            ₹0.00
          </Typography>
        </Box>

        <NotificationCenter
          posts={posts}
          currentUser={user}
          onSelectPost={onSelectPost}
        />

        <ThemeToggle />

        {/* Avatar with green level badge matching screenshot */}
        <IconButton
          onClick={(e) => setAnchorEl(e.currentTarget)}
          aria-label="Open account menu"
          aria-controls={open ? 'account-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          sx={{ p: 0.25, position: 'relative' }}
        >
          <Box
            sx={{
              p: '2px',
              borderRadius: '50%',
              background: `conic-gradient(${brandTokens.green} ${levelProgress}%, rgba(255,255,255,0.18) 0)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                fontSize: '0.9rem',
                fontWeight: 800,
                background: getAvatarGradient(user?.username || 'User'),
                border: (theme) => `2px solid ${theme.palette.background.default}`,
              }}
            >
              {(user?.username || 'U').charAt(0).toUpperCase()}
            </Avatar>
          </Box>
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              bgcolor: brandTokens.green,
              color: '#052E16',
              fontSize: '0.52rem',
              fontWeight: 800,
              px: 0.45,
              lineHeight: 1.25,
              borderRadius: 99,
              border: '1px solid #0B0F1E',
            }}
          >
            {levelProgress}%
          </Box>
        </IconButton>

        <Menu
          id="account-menu"
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ sx: { mt: 1, minWidth: 235, py: 0.5 } }}
        >
          <Box sx={{ px: 2, py: 1.2 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {user?.username}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {user?.email}
            </Typography>
          </Box>
          <Divider sx={{ my: 0.5 }} />

          <MenuItem onClick={handleProfileDrawer} sx={{ py: 1.1, gap: 1 }}>
            <ListItemIcon sx={{ minWidth: 30 }}>
              <AccountCircleOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2" fontWeight={600}>
              Quick Profile Drawer
            </Typography>
          </MenuItem>

          <MenuItem onClick={handleProfilePage} sx={{ py: 1.1, gap: 1 }}>
            <ListItemIcon sx={{ minWidth: 30 }}>
              <PersonOutlineRoundedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2" fontWeight={600}>
              Full Profile Page
            </Typography>
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleClose();
              onNotify?.('Platform Listing directory coming soon!', 'info');
            }}
            sx={{ py: 1.1, gap: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <AppsRoundedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2">Platform Listing</Typography>
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleClose();
              onNotify?.('Help & Support portal coming soon!', 'info');
            }}
            sx={{ py: 1.1, gap: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <HelpOutlineRoundedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2">Help and Support</Typography>
          </MenuItem>

          <Divider sx={{ my: 0.5 }} />

          <MenuItem onClick={handleLogout} sx={{ py: 1.1, gap: 1, color: '#EF4444' }}>
            <ListItemIcon sx={{ minWidth: 30, color: '#EF4444' }}>
              <LogoutRoundedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2" fontWeight={600}>
              Sign Out
            </Typography>
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
}

AppHeader.propTypes = {
  title: PropTypes.string,
  posts: PropTypes.array,
  onOpenProfileDrawer: PropTypes.func,
  onSelectPost: PropTypes.func,
  onNotify: PropTypes.func,
};
