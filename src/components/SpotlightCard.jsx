import { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/esm/ChevronRightRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import PeopleAltRoundedIcon from '@mui/icons-material/esm/PeopleAltRounded.js';
import ChatBubbleRoundedIcon from '@mui/icons-material/esm/ChatBubbleRounded.js';
import ArrowForwardRoundedIcon from '@mui/icons-material/esm/ArrowForwardRounded.js';
import ShoppingBagRoundedIcon from '@mui/icons-material/esm/ShoppingBagRounded.js';
import { SPOTLIGHT_PLATFORMS } from '../services/mockApi';
import { brandTokens } from '../theme/theme';

/**
 * Spotlight card mirroring TaskPlanet's purple featured platform section.
 */
export default function SpotlightCard({ onNotify }) {
  const [index, setIndex] = useState(0);
  const platform = SPOTLIGHT_PLATFORMS[index];

  const handleCycle = () => {
    setIndex((prev) => (prev + 1) % SPOTLIGHT_PLATFORMS.length);
  };

  return (
    <Paper
      sx={{
        p: 2.2,
        position: 'relative',
        overflow: 'hidden',
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'linear-gradient(155deg, rgba(124, 58, 237, 0.14) 0%, #151A30 58%)'
            : 'linear-gradient(155deg, rgba(124, 58, 237, 0.08) 0%, #FFFFFF 58%)',
      }}
    >
      {/* Decorative purple accent vector matching screenshot */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          top: 42,
          right: 14,
          width: 96,
          height: 76,
          opacity: 0.9,
          pointerEvents: 'none',
        }}
      >
        <svg viewBox="0 0 110 90" fill="none" width="100%" height="100%">
          <path d="M18 60L76 16" stroke="#A855F7" strokeWidth="5" strokeLinecap="round" />
          <path d="M88 18L94 30L82 32Z" fill="#A855F7" opacity="0.85" />
          <rect x="44" y="48" width="18" height="4.5" rx="2.2" fill="#C084FC" opacity="0.7" />
          <rect x="28" y="64" width="14" height="4.5" rx="2.2" fill="#A855F7" opacity="0.6" />
          <circle cx="80" cy="68" r="5" fill="#FACC15" />
          <circle cx="87" cy="72" r="4" fill="#F59E0B" />
          <circle cx="24" cy="24" r="2.2" fill="#E9D5FF" />
          <circle cx="62" cy="12" r="1.8" fill="#E9D5FF" />
        </svg>
      </Box>

      {/* Top row */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.75}>
        <Box
          sx={{
            px: 1.25,
            py: 0.35,
            borderRadius: 99,
            bgcolor: 'rgba(124, 58, 237, 0.24)',
            border: '1px solid rgba(168, 85, 247, 0.4)',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.68rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: (theme) => (theme.palette.mode === 'dark' ? '#E9D5FF' : '#6D28D9'),
            }}
          >
            SPOTLIGHT
          </Typography>
        </Box>

        <Button
          size="small"
          onClick={handleCycle}
          endIcon={<ChevronRightRoundedIcon sx={{ fontSize: 16 }} />}
          sx={{
            fontSize: '0.8rem',
            fontWeight: 700,
            color: brandTokens.purpleEnd,
            p: 0.25,
            minWidth: 'auto',
          }}
        >
          See All
        </Button>
      </Stack>

      {/* Platform identity */}
      <Stack direction="row" spacing={1.5} alignItems="center" mb={1.4} sx={{ pr: 7 }}>
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: 3,
            flexShrink: 0,
            background: `linear-gradient(135deg, ${platform.accent} 0%, #38BDF8 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px rgba(30, 136, 255, 0.26)',
          }}
        >
          <ShoppingBagRoundedIcon sx={{ color: '#fff', fontSize: 26 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={800} noWrap>
            {platform.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            {platform.category}
          </Typography>
        </Box>
      </Stack>

      {/* Stats row */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.8}
        mb={1.25}
        flexWrap="wrap"
        useFlexGap
      >
        <Stack direction="row" alignItems="center" spacing={0.45}>
          <StarRoundedIcon sx={{ fontSize: 16, color: brandTokens.gold }} />
          <Typography variant="caption" fontWeight={700} className="tabular-nums">
            {platform.rating}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.45}>
          <PeopleAltRoundedIcon sx={{ fontSize: 15, color: brandTokens.purpleEnd }} />
          <Typography variant="caption" color="text.secondary" fontWeight={600} className="tabular-nums">
            {platform.members.toLocaleString()} Members
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.45}>
          <ChatBubbleRoundedIcon sx={{ fontSize: 14, color: brandTokens.purpleEnd }} />
          <Typography variant="caption" color="text.secondary" fontWeight={600} className="tabular-nums">
            {platform.messages} Messages
          </Typography>
        </Stack>
      </Stack>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          fontSize: '0.84rem',
          mb: 2,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {platform.description}
      </Typography>

      {/* Action buttons */}
      <Stack direction="row" spacing={1.2}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<ChatBubbleRoundedIcon sx={{ fontSize: 16 }} />}
          onClick={() => onNotify?.(`Joined ${platform.name} discussion channel!`, 'success')}
          sx={{
            py: 1,
            fontSize: '0.8rem',
            fontWeight: 700,
            background: brandTokens.purpleGradient,
            color: '#fff',
            whiteSpace: 'nowrap',
            '&:hover': {
              background: brandTokens.purpleGradient,
              filter: 'brightness(1.08)',
            },
          }}
        >
          Join Discussion
        </Button>
        <Button
          fullWidth
          variant="outlined"
          endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />}
          onClick={() => onNotify?.(`${platform.name} overview coming soon!`, 'info')}
          sx={{
            py: 1,
            fontSize: '0.8rem',
            fontWeight: 700,
            borderColor: 'rgba(168, 85, 247, 0.45)',
            color: (theme) => (theme.palette.mode === 'dark' ? '#E9D5FF' : brandTokens.purpleStart),
            whiteSpace: 'nowrap',
            '&:hover': {
              borderColor: brandTokens.purpleEnd,
              bgcolor: 'rgba(168, 85, 247, 0.1)',
            },
          }}
        >
          View Platform
        </Button>
      </Stack>
    </Paper>
  );
}

SpotlightCard.propTypes = {
  onNotify: PropTypes.func,
};
