import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import CampaignRoundedIcon from '@mui/icons-material/esm/CampaignRounded.js';
import CardGiftcardRoundedIcon from '@mui/icons-material/esm/CardGiftcardRounded.js';
import ContentCopyRoundedIcon from '@mui/icons-material/esm/ContentCopyRounded.js';
import ShareRoundedIcon from '@mui/icons-material/esm/ShareRounded.js';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/esm/AccountBalanceWalletRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import PeopleAltRoundedIcon from '@mui/icons-material/esm/PeopleAltRounded.js';
import ChevronRightRoundedIcon from '@mui/icons-material/esm/ChevronRightRounded.js';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/esm/ChatBubbleOutlineRounded.js';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/esm/LocalFireDepartmentRounded.js';
import ScheduleRoundedIcon from '@mui/icons-material/esm/ScheduleRounded.js';
import AutoAwesomeRoundedIcon from '@mui/icons-material/esm/AutoAwesomeRounded.js';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { OFFERWALL_HIGHLIGHTS, TOP_ACTIVE_CREATORS } from '../data/communityData';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { toHandle } from '../utils/timeAgo';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';
import SpinWheelDialog from '../components/SpinWheelDialog';
import { getLevelInfo } from '../components/ProfileDrawer';

/**
 * Home hub inspired by TaskPlanet's command screen — reimagined with a cleaner
 * hierarchy, hourly interactive Spin Wheel, live referral link copy, Top 5 active
 * creators chat rail, and trending earning highlights.
 */
export default function Home() {
  const { user, points, addPoints } = useAuth();
  const navigate = useNavigate();

  const [spinOpen, setSpinOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [referralsCount, setReferralsCount] = useState(() => {
    try {
      return Number(localStorage.getItem('tp_referrals_count')) || 0;
    } catch {
      return 0;
    }
  });

  const notify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const referralCode = useMemo(() => {
    const base = (user?.username || 'CREATOR').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
    return `TP${base || 'PLANET'}`;
  }, [user]);

  const referralUrl = `${window.location.origin}/signup?ref=${referralCode}`;
  const levelInfo = getLevelInfo(points);

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      notify('Referral link copied! Share it to earn rewards.', 'success');
    } catch {
      notify(`Referral code ready: ${referralCode}`, 'info');
    }
  };

  const handleInviteNow = () => {
    handleCopyReferral();
    const next = referralsCount + 1;
    setReferralsCount(next);
    try {
      localStorage.setItem('tp_referrals_count', String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSpinReward = (value) => {
    addPoints(value);
    notify(`Spin complete! You earned +${value} pts`, 'success');
  };

  return (
    <Box sx={{ minHeight: '100vh', pb: { xs: 10, lg: 6 }, bgcolor: 'background.default' }}>
      <AppHeader title="Home" onNotify={notify} />

      <Box
        sx={{
          maxWidth: { xs: 480, md: 680, lg: 1120 },
          mx: 'auto',
          px: { xs: 1.5, sm: 2, lg: 3 },
          pt: 2,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '84px minmax(0, 1fr) 340px' },
          gap: { xs: 2, lg: 3 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
          <BottomNav variant="rail" />
        </Box>

        {/* Main Home column */}
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {/* Interactive Hourly Spin Banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Paper
              onClick={() => setSpinOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSpinOpen(true)}
              sx={{
                px: 2,
                py: 1.4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                cursor: 'pointer',
                background: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'linear-gradient(90deg, rgba(245, 158, 11, 0.16) 0%, #151A30 60%)'
                    : 'linear-gradient(90deg, rgba(245, 158, 11, 0.14) 0%, #FFFFFF 60%)',
                borderColor: 'rgba(245, 158, 11, 0.35)',
                '&:hover': { transform: 'translateY(-1px)' },
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2.5,
                    bgcolor: 'rgba(245, 158, 11, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <CampaignRoundedIcon sx={{ color: brandTokens.gold, fontSize: 20 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" fontWeight={800} noWrap>
                    Free Spin Every Hour
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap display="block">
                    Tap to spin the wheel and win up to +100 pts
                  </Typography>
                </Box>
              </Stack>
              <ChevronRightRoundedIcon sx={{ color: brandTokens.gold, flexShrink: 0 }} />
            </Paper>
          </motion.div>

          {/* Hero Invite & Earn Card */}
          <Paper
            sx={{
              overflow: 'hidden',
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(145deg, rgba(124, 58, 237, 0.2) 0%, #151A30 62%)'
                  : 'linear-gradient(145deg, rgba(124, 58, 237, 0.1) 0%, #FFFFFF 62%)',
            }}
          >
            <Box sx={{ p: { xs: 2.2, sm: 2.8 } }}>
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                justifyContent="space-between"
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.25, mb: 0.75 }}>
                    Invite Friends &amp; Earn Daily
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Share code{' '}
                    <Box
                      component="span"
                      sx={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontWeight: 700,
                        color: brandTokens.purpleEnd,
                      }}
                    >
                      {referralCode}
                    </Box>{' '}
                    and earn up to ₹500 per active referral.
                  </Typography>

                  <Stack direction="row" spacing={1.2} flexWrap="wrap" useFlexGap>
                    <Button
                      variant="contained"
                      startIcon={<ShareRoundedIcon sx={{ fontSize: 17 }} />}
                      onClick={handleInviteNow}
                      sx={{
                        borderRadius: 99,
                        px: 2.2,
                        background: brandTokens.purpleGradient,
                        color: '#fff',
                        fontWeight: 700,
                      }}
                    >
                      Invite Now
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<ContentCopyRoundedIcon sx={{ fontSize: 16 }} />}
                      onClick={handleCopyReferral}
                      sx={{
                        borderRadius: 99,
                        px: 2,
                        borderColor: 'divider',
                        color: 'text.primary',
                        fontWeight: 600,
                      }}
                    >
                      Copy Link
                    </Button>
                  </Stack>
                </Box>

                {/* Custom vector gift box echoing screenshot */}
                <Box
                  aria-hidden="true"
                  sx={{
                    width: { xs: 84, sm: 108 },
                    height: { xs: 84, sm: 108 },
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 4,
                    background: 'radial-gradient(circle, rgba(168,85,247,0.32) 0%, transparent 72%)',
                  }}
                >
                  <CardGiftcardRoundedIcon
                    sx={{
                      fontSize: { xs: 56, sm: 68 },
                      color: brandTokens.purpleEnd,
                      filter: 'drop-shadow(0 8px 18px rgba(124,58,237,0.5))',
                    }}
                  />
                </Box>
              </Stack>
            </Box>

            <Box
              onClick={() => navigate('/leaderboard')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/leaderboard')}
              sx={{
                px: 2.4,
                py: 1.35,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                borderTop: (theme) => `1px solid ${theme.palette.divider}`,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255,255,255,0.03)'
                    : 'rgba(15,23,42,0.025)',
                '&:hover': {
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.06)'
                      : 'rgba(15,23,42,0.05)',
                },
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <PeopleAltRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="subtitle2" fontWeight={700}>
                  View Referral Rankings
                </Typography>
              </Stack>
              <ChevronRightRoundedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
            </Box>
          </Paper>

          {/* 3-Column KPI Strip */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 1.5,
            }}
          >
            <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.75}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Wallet
                </Typography>
                <AccountBalanceWalletRoundedIcon sx={{ fontSize: 18, color: brandTokens.green }} />
              </Stack>
              <Typography
                variant="h6"
                fontWeight={800}
                className="tabular-nums"
                sx={{ color: brandTokens.green, fontSize: { xs: '1.05rem', sm: '1.25rem' } }}
              >
                ₹0.00
              </Typography>
            </Paper>

            <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.75}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Points
                </Typography>
                <StarRoundedIcon sx={{ fontSize: 19, color: brandTokens.gold }} />
              </Stack>
              <Typography
                variant="h6"
                fontWeight={800}
                className="tabular-nums"
                sx={{ color: brandTokens.gold, fontSize: { xs: '1.05rem', sm: '1.25rem' } }}
              >
                {points}
              </Typography>
            </Paper>

            <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.75}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Referrals
                </Typography>
                <PeopleAltRoundedIcon sx={{ fontSize: 18, color: brandTokens.blue }} />
              </Stack>
              <Typography
                variant="h6"
                fontWeight={800}
                className="tabular-nums"
                sx={{ color: brandTokens.blue, fontSize: { xs: '1.05rem', sm: '1.25rem' } }}
              >
                {referralsCount}
              </Typography>
            </Paper>
          </Box>

          {/* Creator Quick Card + Start Chat CTA */}
          <Paper
            sx={{
              p: 2,
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(124, 58, 237, 0.24) 0%, #151A30 68%)'
                  : 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, #FFFFFF 68%)',
              borderColor: 'rgba(168, 85, 247, 0.35)',
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    fontSize: '1.2rem',
                    fontWeight: 800,
                    background: getAvatarGradient(user?.username || 'User'),
                  }}
                >
                  {(user?.username || 'U').charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Typography variant="subtitle1" fontWeight={800}>
                      {user?.username}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        px: 0.8,
                        py: 0.15,
                        borderRadius: 99,
                        fontWeight: 700,
                        fontSize: '0.66rem',
                        color: brandTokens.purpleEnd,
                        bgcolor: 'rgba(168, 85, 247, 0.18)',
                      }}
                    >
                      Lv {levelInfo.level} · {levelInfo.tier}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    @{toHandle(user?.username)} · Click &amp; chat to earn quick tips
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="contained"
                endIcon={<ChevronRightRoundedIcon />}
                onClick={() => navigate('/chat')}
                sx={{
                  borderRadius: 99,
                  px: 2.4,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  background: brandTokens.purpleGradient,
                  color: '#fff',
                }}
              >
                Start Chat
              </Button>
            </Stack>
          </Paper>

          {/* Top 5 Active Creators horizontal strip */}
          <Paper sx={{ p: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
              <Box>
                <Typography variant="subtitle1" fontWeight={800}>
                  Top 5 Active Creators
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Chat with active members and swap daily strategy tips
                </Typography>
              </Box>
              <Button
                size="small"
                onClick={() => navigate('/chat')}
                endIcon={<ChevronRightRoundedIcon sx={{ fontSize: 16 }} />}
                sx={{ color: brandTokens.purpleEnd, fontWeight: 700, whiteSpace: 'nowrap' }}
              >
                See All
              </Button>
            </Stack>

            <Box
              className="no-scrollbar"
              sx={{
                display: 'flex',
                gap: 1.5,
                overflowX: 'auto',
                scrollSnapType: 'x mandatory',
                pb: 0.5,
              }}
            >
              {TOP_ACTIVE_CREATORS.map((creator) => (
                <Box
                  key={creator.id}
                  sx={{
                    minWidth: 112,
                    scrollSnapAlign: 'start',
                    p: 1.4,
                    borderRadius: 3.5,
                    textAlign: 'center',
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'rgba(255,255,255,0.035)'
                        : 'rgba(15,23,42,0.03)',
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Avatar
                    src={creator.avatar || undefined}
                    alt={creator.name}
                    imgProps={{
                      loading: 'lazy',
                      style: creator.cropScale ? { transform: 'scale(1.12)' } : undefined,
                    }}
                    sx={{
                      width: 48,
                      height: 48,
                      mx: 'auto',
                      mb: 0.9,
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      background: getAvatarGradient(creator.name),
                    }}
                  >
                    {creator.name.charAt(0)}
                  </Avatar>
                  <Typography variant="caption" fontWeight={700} noWrap display="block">
                    {creator.name.split(' ')[0]}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    display="block"
                    sx={{ fontSize: '0.68rem', mb: 1 }}
                  >
                    {creator.handle}
                  </Typography>
                  <Button
                    fullWidth
                    size="small"
                    startIcon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: 13 }} />}
                    onClick={() => navigate(`/chat?user=${creator.id}`)}
                    sx={{
                      borderRadius: 99,
                      py: 0.35,
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      bgcolor: 'rgba(124, 58, 237, 0.16)',
                      color: brandTokens.purpleEnd,
                      '&:hover': { bgcolor: 'rgba(124, 58, 237, 0.28)' },
                    }}
                  >
                    Chat
                  </Button>
                </Box>
              ))}
            </Box>
          </Paper>
        </Stack>

        {/* Right rail / mobile follow-up: Community Pulse + Trending Earning Offers */}
        <Stack spacing={2} sx={{ position: { lg: 'sticky' }, top: { lg: 76 } }}>
          <Paper sx={{ p: 2 }}>
            <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="space-between">
              <Stack direction="row" spacing={1} alignItems="center">
                <LocalFireDepartmentRoundedIcon sx={{ color: brandTokens.amber, fontSize: 22 }} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={800} className="tabular-nums">
                    344 members active today
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Growing community across 12 regions
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={0.4} alignItems="center">
                <ScheduleRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  12 AM
                </Typography>
              </Stack>
            </Stack>
          </Paper>

          {OFFERWALL_HIGHLIGHTS.map((offer) => (
            <Paper
              key={offer.id}
              sx={{
                p: 2.2,
                position: 'relative',
                overflow: 'hidden',
                borderColor: 'rgba(255,255,255,0.1)',
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.2}>
                <Stack direction="row" spacing={0.6} alignItems="center">
                  <AutoAwesomeRoundedIcon sx={{ fontSize: 16, color: brandTokens.gold }} />
                  <Typography variant="caption" fontWeight={800} sx={{ color: brandTokens.gold }}>
                    {offer.badge}
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  {offer.points}
                </Typography>
              </Stack>

              <Typography variant="subtitle1" fontWeight={800} mb={0.6}>
                {offer.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.84rem', mb: 2 }}>
                {offer.subtitle}
              </Typography>

              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate(offer.route)}
                sx={{
                  py: 1.05,
                  borderRadius: 2.5,
                  fontWeight: 700,
                  color: '#fff',
                  background: offer.gradient,
                  '&:hover': { filter: 'brightness(1.08)' },
                }}
              >
                {offer.cta}
              </Button>
            </Paper>
          ))}
        </Stack>
      </Box>

      <BottomNav variant="mobile" />

      <SpinWheelDialog
        open={spinOpen}
        onClose={() => setSpinOpen(false)}
        onReward={handleSpinReward}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3200}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 74, lg: 24 } }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2.5 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
