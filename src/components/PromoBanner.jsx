import PropTypes from 'prop-types';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import RocketLaunchRoundedIcon from '@mui/icons-material/esm/RocketLaunchRounded.js';
import AddRoundedIcon from '@mui/icons-material/esm/AddRounded.js';
import { brandTokens } from '../theme/theme';

/**
 * Slim promotional banner below the Spotlight card.
 */
export default function PromoBanner({ onNotify }) {
  return (
    <Paper
      sx={{
        px: 1.75,
        py: 1.3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.25,
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            flexShrink: 0,
            bgcolor: 'rgba(124, 58, 237, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <RocketLaunchRoundedIcon sx={{ fontSize: 19, color: brandTokens.purpleEnd }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ fontSize: '0.84rem' }}>
            Promote an earning platform…
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            Share it with the community and earn rewards
          </Typography>
        </Box>
      </Stack>

      <Button
        size="small"
        variant="outlined"
        startIcon={<AddRoundedIcon sx={{ fontSize: 15 }} />}
        onClick={() => onNotify?.('Platform submission form coming soon!', 'info')}
        sx={{
          flexShrink: 0,
          whiteSpace: 'nowrap',
          fontSize: '0.75rem',
          fontWeight: 700,
          px: 1.3,
          py: 0.65,
          borderColor: 'rgba(168, 85, 247, 0.45)',
          color: (theme) => (theme.palette.mode === 'dark' ? '#E9D5FF' : brandTokens.purpleStart),
          '&:hover': {
            borderColor: brandTokens.purpleEnd,
            bgcolor: 'rgba(168, 85, 247, 0.1)',
          },
        }}
      >
        Add Platform
      </Button>
    </Paper>
  );
}

PromoBanner.propTypes = {
  onNotify: PropTypes.func,
};
