import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import EmojiEventsRoundedIcon from '@mui/icons-material/esm/EmojiEventsRounded.js';
import CardGiftcardRoundedIcon from '@mui/icons-material/esm/CardGiftcardRounded.js';
import QuizRoundedIcon from '@mui/icons-material/esm/QuizRounded.js';
import PeopleAltRoundedIcon from '@mui/icons-material/esm/PeopleAltRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import BoltRoundedIcon from '@mui/icons-material/esm/BoltRounded.js';
import RefreshRoundedIcon from '@mui/icons-material/esm/RefreshRounded.js';
import ArrowUpwardRoundedIcon from '@mui/icons-material/esm/ArrowUpwardRounded.js';
import ArrowDownwardRoundedIcon from '@mui/icons-material/esm/ArrowDownwardRounded.js';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/esm/WorkspacePremiumRounded.js';
import ScheduleRoundedIcon from '@mui/icons-material/esm/ScheduleRounded.js';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { LEADERBOARD_SEED } from '../data/communityData';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';

const BOARDS = [
  { key: 'main', label: 'Main', meta: '100K Users', icon: EmojiEventsRoundedIcon },
  { key: 'offerwall', label: 'Offerwall', meta: '100K Users', icon: CardGiftcardRoundedIcon },
  { key: 'quiz', label: 'Quiz', meta: '30K Users', icon: QuizRoundedIcon },
  { key: 'referral', label: 'Referral', meta: '20K Users', icon: PeopleAltRoundedIcon },
];

const PERIODS = [
  { key: 'daily', label: 'Daily', multiplier: 1 },
  { key: 'weekly', label: 'Weekly', multiplier: 3.4 },
  { key: 'monthly', label: 'Monthly', multiplier: 11.2 },
];

function getTimeUntilMidnight() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}h ${m}m ${s}s`;
}

/**
 * Leaderboard Arena with category & period tabs, live countdown clock,
 * elevated Top-3 podium, ranked list, and live user standing footer bar.
 */
export default function Leaderboard() {
  const { user, points } = useAuth();
  const navigate = useNavigate();

  const [board, setBoard] = useState('main');
  const [period, setPeriod] = useState('daily');
  const [countdown, setCountdown] = useState(() => getTimeUntilMidnight());
  const [refreshing, setRefreshing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    const id = setInterval(() => setCountdown(getTimeUntilMidnight()), 1000);
    return () => clearInterval(id);
  }, []);

  const notify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const periodObj = PERIODS.find((p) => p.key === period) || PERIODS[0];

  const rows = useMemo(() => {
    const base = LEADERBOARD_SEED[board] || LEADERBOARD_SEED.main;
    return base.map((entry) => ({
      ...entry,
      displayScore:
        board === 'referral'
          ? Math.round(entry.score * Math.max(1, periodObj.multiplier * 0.5))
          : Math.round(entry.score * periodObj.multiplier),
    }));
  }, [board, periodObj]);

  const podium = [rows[1], rows[0], rows[2]].filter(Boolean);
  const runners = rows.slice(3);

  // Estimate current user's live rank dynamically from AuthContext points
  const myRank = useMemo(() => {
    const higher = rows.filter((r) => r.displayScore > points).length;
    return higher + 1;
  }, [rows, points]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      notify('Rankings synced with your latest points.', 'success');
    }, 550);
  };

  const medalStyles = {
    1: { border: brandTokens.gold, bg: 'rgba(250, 204, 21, 0.12)', badge: brandTokens.gold, label: '#1' },
    2: { border: '#94A3B8', bg: 'rgba(148, 163, 184, 0.1)', badge: '#CBD5E1', label: '#2' },
    3: { border: '#D97706', bg: 'rgba(217, 119, 6, 0.1)', badge: '#F59E0B', label: '#3' },
  };

  return (
    <Box sx={{ minHeight: '100vh', pb: { xs: 10, lg: 6 }, bgcolor: 'background.default' }}>
      <AppHeader title="Leader Board" onNotify={notify} />

      <Box
        sx={{
          maxWidth: { xs: 480, md: 760, lg: 1080 },
          mx: 'auto',
          px: { xs: 1.5, sm: 2, lg: 3 },
          pt: 2,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '84px minmax(0, 1fr)' },
          gap: { xs: 2, lg: 3 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
          <BottomNav variant="rail" />
        </Box>

        <Stack spacing={2.2} sx={{ minWidth: 0 }}>
          {/* Board Switcher */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
              gap: 1.2,
            }}
          >
            {BOARDS.map((item) => {
              const Icon = item.icon;
              const active = board === item.key;
              return (
                <Paper
                  key={item.key}
                  onClick={() => setBoard(item.key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setBoard(item.key)}
                  sx={{
                    p: 1.4,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.1,
                    borderColor: active ? brandTokens.blue : (theme) => theme.palette.divider,
                    bgcolor: active
                      ? 'rgba(30, 136, 255, 0.14)'
                      : (theme) => theme.palette.background.paper,
                    transition: 'all 0.2s ease',
                    '&:hover': { borderColor: brandTokens.blue },
                  }}
                >
                  <Icon
                    sx={{
                      fontSize: 22,
                      color: active ? brandTokens.blue : 'text.secondary',
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight={800} noWrap>
                      {item.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {item.meta}
                    </Typography>
                  </Box>
                </Paper>
              );
            })}
          </Box>

          {/* Period switcher + Live Reset Countdown */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.25}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                p: 0.5,
                borderRadius: 99,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(15,23,42,0.05)',
                border: (theme) => `1px solid ${theme.palette.divider}`,
              }}
            >
              {PERIODS.map((p) => {
                const active = period === p.key;
                return (
                  <Button
                    key={p.key}
                    size="small"
                    onClick={() => setPeriod(p.key)}
                    sx={{
                      borderRadius: 99,
                      px: 2.2,
                      py: 0.55,
                      fontWeight: 700,
                      color: active ? '#fff' : 'text.secondary',
                      bgcolor: active ? brandTokens.blue : 'transparent',
                      '&:hover': {
                        bgcolor: active ? brandTokens.blueHover : 'rgba(30,136,255,0.1)',
                      },
                    }}
                  >
                    {p.label}
                  </Button>
                );
              })}
            </Stack>

            <Stack
              direction="row"
              spacing={0.8}
              alignItems="center"
              sx={{
                px: 1.6,
                py: 0.7,
                borderRadius: 99,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(245, 158, 11, 0.12)'
                    : 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                alignSelf: { xs: 'flex-start', sm: 'center' },
              }}
            >
              <ScheduleRoundedIcon sx={{ fontSize: 16, color: brandTokens.amber }} />
              <Typography
                variant="caption"
                fontWeight={700}
                className="tabular-nums"
                sx={{ color: brandTokens.amber, fontFamily: '"JetBrains Mono", monospace' }}
              >
                Ends in {countdown}
              </Typography>
            </Stack>
          </Stack>

          {/* Ways to Earn Quick Tiles */}
          <Box>
            <Stack direction="row" spacing={0.8} alignItems="center" mb={1.2}>
              <BoltRoundedIcon sx={{ fontSize: 19, color: brandTokens.gold }} />
              <Typography variant="subtitle1" fontWeight={800}>
                Ways to Earn More Points
              </Typography>
            </Stack>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 1.25,
              }}
            >
              {[
                { title: 'Quiz', reward: 'Earn +50', cta: 'Play Now', route: '/tasks', accent: brandTokens.purpleEnd },
                { title: 'Tasks', reward: 'Earn +120', cta: 'Do Tasks', route: '/tasks', accent: brandTokens.green },
                { title: 'Referral', reward: 'Earn +500', cta: 'Invite Now', route: '/home', accent: brandTokens.blue },
              ].map((tile) => (
                <Paper
                  key={tile.title}
                  sx={{
                    p: { xs: 1.3, sm: 1.75 },
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 1.2,
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight={800}>
                      {tile.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: tile.accent, fontWeight: 700 }}>
                      {tile.reward}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => navigate(tile.route)}
                    sx={{
                      borderRadius: 99,
                      py: 0.35,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      borderColor: `${tile.accent}66`,
                      color: tile.accent,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {tile.cta}
                  </Button>
                </Paper>
              ))}
            </Box>
          </Box>

          {/* Top 3 Podium */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: { xs: 1, sm: 1.8 },
              alignItems: 'end',
              pt: 2,
            }}
          >
            {podium.map((entry, idx) => {
              const rank = idx === 1 ? 1 : idx === 0 ? 2 : 3;
              const style = medalStyles[rank];
              const isFirst = rank === 1;
              return (
                <motion.div
                  key={`${board}-${period}-${entry.id}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.06 }}
                >
                  <Paper
                    sx={{
                      p: { xs: 1.3, sm: 2.2 },
                      pt: isFirst ? { xs: 2.5, sm: 3.2 } : { xs: 2, sm: 2.5 },
                      textAlign: 'center',
                      position: 'relative',
                      borderColor: style.border,
                      background: (theme) =>
                        theme.palette.mode === 'dark'
                          ? `linear-gradient(180deg, ${style.bg} 0%, #151A30 68%)`
                          : `linear-gradient(180deg, ${style.bg} 0%, #FFFFFF 68%)`,
                    }}
                  >
                    {isFirst && (
                      <WorkspacePremiumRoundedIcon
                        sx={{
                          position: 'absolute',
                          top: -18,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: 34,
                          color: brandTokens.gold,
                          filter: 'drop-shadow(0 4px 10px rgba(250, 204, 21, 0.5))',
                        }}
                      />
                    )}
                    <Box
                      sx={{
                        display: 'inline-flex',
                        px: 1,
                        py: 0.15,
                        mb: 1,
                        borderRadius: 99,
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        color: '#0B0F1E',
                        bgcolor: style.badge,
                      }}
                    >
                      {style.label}
                    </Box>

                    <Avatar
                      src={entry.avatar || undefined}
                      alt={entry.name}
                      imgProps={{
                        loading: 'lazy',
                        style: entry.cropScale ? { transform: 'scale(1.12)' } : undefined,
                      }}
                      sx={{
                        width: isFirst ? { xs: 56, sm: 72 } : { xs: 48, sm: 58 },
                        height: isFirst ? { xs: 56, sm: 72 } : { xs: 48, sm: 58 },
                        mx: 'auto',
                        mb: 1,
                        fontWeight: 800,
                        fontSize: isFirst ? '1.4rem' : '1.15rem',
                        background: getAvatarGradient(entry.name),
                        border: `2.5px solid ${style.border}`,
                      }}
                    >
                      {entry.name.charAt(0)}
                    </Avatar>

                    <Typography variant="subtitle2" fontWeight={800} noWrap>
                      {entry.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" mb={0.8}>
                      Lv {entry.level} · {entry.tier}
                    </Typography>

                    <Stack direction="row" spacing={0.35} alignItems="center" justifyContent="center" mb={0.6}>
                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        className="tabular-nums"
                        sx={{ color: brandTokens.green, fontSize: { xs: '0.92rem', sm: '1.08rem' } }}
                      >
                        {entry.displayScore.toLocaleString()}
                      </Typography>
                      <StarRoundedIcon sx={{ fontSize: 16, color: brandTokens.gold }} />
                    </Stack>

                    <Typography
                      variant="caption"
                      className="tabular-nums"
                      sx={{
                        display: 'inline-block',
                        px: 1,
                        py: 0.25,
                        borderRadius: 99,
                        fontWeight: 700,
                        bgcolor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(15,23,42,0.05)',
                      }}
                    >
                      Prize: {entry.prize}
                    </Typography>
                  </Paper>
                </motion.div>
              );
            })}
          </Box>

          {/* Ranked Table */}
          <Paper sx={{ overflow: 'hidden' }}>
            <Stack
              direction="row"
              sx={{
                px: 2.2,
                py: 1.25,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255,255,255,0.03)'
                    : 'rgba(15,23,42,0.03)',
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ width: 52 }}>
                Rank
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ flex: 1 }}>
                Creator
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ width: 92, textAlign: 'right' }}>
                Score
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ width: 78, textAlign: 'right' }}>
                Prize
              </Typography>
            </Stack>
            <Divider />

            {runners.map((entry, idx) => {
              const rank = idx + 4;
              return (
                <Box key={`${board}-${period}-${entry.id}`}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    sx={{ px: 2.2, py: 1.4, '&:hover': { bgcolor: 'rgba(124,58,237,0.05)' } }}
                  >
                    <Stack direction="row" spacing={0.4} alignItems="center" sx={{ width: 52 }}>
                      <Typography variant="subtitle2" fontWeight={800} className="tabular-nums">
                        {rank}
                      </Typography>
                      {entry.delta > 0 && (
                        <ArrowUpwardRoundedIcon sx={{ fontSize: 13, color: brandTokens.green }} />
                      )}
                      {entry.delta < 0 && (
                        <ArrowDownwardRoundedIcon sx={{ fontSize: 13, color: brandTokens.rose }} />
                      )}
                    </Stack>

                    <Stack direction="row" spacing={1.2} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                      <Avatar
                        src={entry.avatar || undefined}
                        alt={entry.name}
                        sx={{
                          width: 34,
                          height: 34,
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          background: getAvatarGradient(entry.name),
                        }}
                      >
                        {entry.name.charAt(0)}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                          {entry.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                          Lv {entry.level} · {entry.tier}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={0.35} justifyContent="flex-end" alignItems="center" sx={{ width: 92 }}>
                      <Typography
                        variant="subtitle2"
                        fontWeight={800}
                        className="tabular-nums"
                        sx={{ color: brandTokens.green }}
                      >
                        {entry.displayScore.toLocaleString()}
                      </Typography>
                      <StarRoundedIcon sx={{ fontSize: 14, color: brandTokens.gold }} />
                    </Stack>

                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      className="tabular-nums"
                      sx={{ width: 78, textAlign: 'right', color: brandTokens.gold }}
                    >
                      {entry.prize}
                    </Typography>
                  </Stack>
                  {idx < runners.length - 1 && <Divider />}
                </Box>
              );
            })}
          </Paper>

          {/* Your Standing Bar */}
          <Paper
            sx={{
              p: 2,
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(90deg, rgba(124, 58, 237, 0.22) 0%, #151A30 60%)'
                  : 'linear-gradient(90deg, rgba(124, 58, 237, 0.1) 0%, #FFFFFF 60%)',
              borderColor: 'rgba(168, 85, 247, 0.4)',
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={1.5}
              flexWrap="wrap"
              useFlexGap
            >
              <Stack direction="row" spacing={1.4} alignItems="center">
                <Avatar
                  sx={{
                    width: 42,
                    height: 42,
                    fontWeight: 800,
                    background: getAvatarGradient(user?.username || 'You'),
                  }}
                >
                  {(user?.username || 'Y').charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Your Standing ({periodObj.label})
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={800} className="tabular-nums">
                    Rank #{myRank} · {points} pts
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="outlined"
                onClick={handleRefresh}
                disabled={refreshing}
                startIcon={<RefreshRoundedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  borderRadius: 99,
                  fontWeight: 700,
                  borderColor: 'rgba(168, 85, 247, 0.45)',
                  color: brandTokens.purpleEnd,
                }}
              >
                {refreshing ? 'Syncing…' : 'Refresh'}
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </Box>

      <BottomNav variant="mobile" />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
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
