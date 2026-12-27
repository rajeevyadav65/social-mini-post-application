import { useState } from 'react';
import PropTypes from 'prop-types';
import { Avatar, Box, Button, IconButton, Paper, Stack, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import { SUGGESTED_USERS_MOCK } from '../services/mockApi';
import { brandTokens, getAvatarGradient } from '../theme/theme';

/**
 * Dismissible horizontal scroll-snap row of suggested creators,
 * mirroring the TaskPlanet "Suggested for you" card.
 */
export default function SuggestedUsers({ followedIds, onToggleFollow }) {
  const [dismissedSection, setDismissedSection] = useState(false);
  const [users, setUsers] = useState(SUGGESTED_USERS_MOCK);

  if (dismissedSection || users.length === 0) return null;

  const removeCard = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <Paper sx={{ p: 2, overflow: 'hidden' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
        <Typography variant="subtitle1" fontWeight={700}>
          Suggested for you
        </Typography>
        <IconButton
          size="small"
          aria-label="Dismiss suggested users"
          onClick={() => setDismissedSection(true)}
          sx={{
            width: 28,
            height: 28,
            bgcolor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
            color: 'text.primary',
            '&:hover': {
              bgcolor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.14)',
            },
          }}
        >
          <CloseRoundedIcon sx={{ fontSize: 16 }} />
        </IconButton>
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
        {users.map((creator) => {
          const isFollowing = followedIds.has(creator.handle);
          return (
            <Box
              key={creator.id}
              sx={{
                position: 'relative',
                minWidth: 148,
                maxWidth: 148,
                scrollSnapAlign: 'start',
                p: 1.75,
                borderRadius: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255, 255, 255, 0.035)'
                    : 'rgba(15, 23, 42, 0.03)',
                border: (theme) => `1px solid ${theme.palette.divider}`,
                transition: 'transform 0.2s ease, border-color 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  borderColor: 'rgba(30, 136, 255, 0.35)',
                },
              }}
            >
              <IconButton
                size="small"
                aria-label={`Dismiss ${creator.name}`}
                onClick={() => removeCard(creator.id)}
                sx={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 22,
                  height: 22,
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.85)' : 'rgba(15,23,42,0.1)',
                  color: (theme) => (theme.palette.mode === 'dark' ? '#0F172A' : '#0F172A'),
                  '&:hover': {
                    bgcolor: '#fff',
                  },
                }}
              >
                <CloseRoundedIcon sx={{ fontSize: 13 }} />
              </IconButton>

              <Box
                sx={{
                  p: '2.5px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1E88FF 0%, #A855F7 100%)',
                  mb: 1.2,
                  mt: 0.4,
                }}
              >
                <Avatar
                  src={creator.avatar || undefined}
                  alt={creator.name}
                  imgProps={{
                    loading: 'lazy',
                    referrerPolicy: 'no-referrer',
                    style: creator.cropScale ? { transform: 'scale(1.12)' } : undefined,
                  }}
                  sx={{
                    width: 60,
                    height: 60,
                    fontSize: '1.35rem',
                    fontWeight: 700,
                    background: getAvatarGradient(creator.name),
                    border: (theme) => `2px solid ${theme.palette.background.paper}`,
                  }}
                >
                  {creator.name.charAt(0).toUpperCase()}
                </Avatar>
              </Box>

              <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ width: '100%' }}>
                {creator.name}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                sx={{ width: '100%', mb: 1.5 }}
              >
                {creator.handle}
              </Typography>

              <Button
                fullWidth
                size="small"
                variant={isFollowing ? 'outlined' : 'contained'}
                onClick={() => onToggleFollow(creator.handle, creator.name)}
                sx={{
                  borderRadius: 99,
                  py: 0.55,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  bgcolor: isFollowing ? 'transparent' : brandTokens.blue,
                  borderColor: isFollowing ? brandTokens.blue : 'transparent',
                  color: isFollowing ? brandTokens.blue : '#FFFFFF',
                  '&:hover': {
                    bgcolor: isFollowing ? 'rgba(30, 136, 255, 0.1)' : brandTokens.blueHover,
                    borderColor: isFollowing ? brandTokens.blueHover : 'transparent',
                  },
                }}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}

SuggestedUsers.propTypes = {
  followedIds: PropTypes.instanceOf(Set).isRequired,
  onToggleFollow: PropTypes.func.isRequired,
};
