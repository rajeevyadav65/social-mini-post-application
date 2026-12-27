import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import CasinoRoundedIcon from '@mui/icons-material/esm/CasinoRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import { SPIN_REWARDS } from '../data/communityData';
import { brandTokens } from '../theme/theme';

const LAST_SPIN_KEY = 'tp_last_spin_ts';
const COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

function getLastSpinTime() {
  try {
    return Number(localStorage.getItem(LAST_SPIN_KEY)) || 0;
  } catch {
    return 0;
  }
}

/**
 * Interactive hourly reward spin wheel modal awarding real points into AuthContext.
 */
export default function SpinWheelDialog({ open, onClose, onReward }) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonReward, setWonReward] = useState(null);
  const [lastSpin, setLastSpin] = useState(() => getLastSpinTime());

  const remainingMs = Math.max(0, COOLDOWN_MS - (Date.now() - lastSpin));
  const onCooldown = remainingMs > 0 && !spinning;
  const remainingMin = Math.ceil(remainingMs / 60000);

  const handleSpin = () => {
    if (spinning || onCooldown) return;
    setWonReward(null);
    setSpinning(true);

    const segAngle = 360 / SPIN_REWARDS.length;
    const winIdx = Math.floor(Math.random() * SPIN_REWARDS.length);
    // Land cleanly inside the chosen slice beneath the top pointer
    const targetOffset = 360 - (winIdx * segAngle + segAngle / 2);
    const nextRotation = rotation + 360 * 5 + targetOffset;
    setRotation(nextRotation);

    setTimeout(() => {
      const reward = SPIN_REWARDS[winIdx];
      setSpinning(false);
      setWonReward(reward);
      const now = Date.now();
      setLastSpin(now);
      try {
        localStorage.setItem(LAST_SPIN_KEY, String(now));
      } catch {
        // Ignore storage error
      }
      onReward?.(reward.value);
    }, 3400);
  };

  // Build conic-gradient stops for crisp wheel segments
  const segAngle = 360 / SPIN_REWARDS.length;
  const wheelGradient = `conic-gradient(${SPIN_REWARDS.map(
    (s, i) => `${s.color} ${i * segAngle}deg ${(i + 1) * segAngle}deg`
  ).join(', ')})`;

  return (
    <Dialog open={open} onClose={spinning ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <CasinoRoundedIcon sx={{ color: brandTokens.gold }} />
          <Typography variant="subtitle1" fontWeight={800}>
            Hourly Lucky Spin
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose} disabled={spinning} aria-label="Close spin wheel">
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ textAlign: 'center', pb: 3.5 }}>
        <Typography variant="body2" color="text.secondary" mb={2.5}>
          Spin once every hour to collect bonus points straight into your account.
        </Typography>

        <Box
          sx={{
            position: 'relative',
            width: 248,
            height: 248,
            mx: 'auto',
            mb: 3,
          }}
        >
          {/* Top pointer */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: -10,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 4,
              width: 0,
              height: 0,
              borderLeft: '11px solid transparent',
              borderRight: '11px solid transparent',
              borderTop: `20px solid ${brandTokens.gold}`,
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.45))',
            }}
          />

          {/* Spinning disc */}
          <Box
            sx={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: wheelGradient,
              border: '6px solid rgba(255,255,255,0.2)',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
              position: 'relative',
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? 'transform 3.3s cubic-bezier(0.12, 0.82, 0.16, 1)'
                : 'none',
            }}
          >
            {SPIN_REWARDS.map((reward, i) => {
              const angle = i * segAngle + segAngle / 2;
              return (
                <Box
                  key={reward.label}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: `rotate(${angle}deg) translateY(-82px) translateX(-50%)`,
                    transformOrigin: '0 0',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '0.78rem',
                    textShadow: '0 1px 4px rgba(0,0,0,0.65)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {reward.label}
                </Box>
              );
            })}
          </Box>

          {/* Center hub */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 52,
              height: 52,
              borderRadius: '50%',
              bgcolor: '#0B0F1E',
              border: `3px solid ${brandTokens.gold}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 3,
            }}
          >
            <StarRoundedIcon sx={{ color: brandTokens.gold, fontSize: 26 }} />
          </Box>
        </Box>

        {wonReward && (
          <Typography
            variant="subtitle1"
            fontWeight={800}
            sx={{ color: brandTokens.green, mb: 1.5 }}
          >
            You won {wonReward.label}! Added to your balance.
          </Typography>
        )}

        <Button
          fullWidth
          size="large"
          disabled={spinning || onCooldown}
          onClick={handleSpin}
          sx={{
            py: 1.25,
            fontWeight: 700,
            borderRadius: 99,
            color: '#fff',
            background: brandTokens.purpleGradient,
            '&.Mui-disabled': {
              color: 'rgba(255,255,255,0.55)',
              background: 'rgba(124, 58, 237, 0.35)',
            },
          }}
        >
          {spinning
            ? 'Spinning…'
            : onCooldown
              ? `Next spin in ${remainingMin} min`
              : 'Spin Now'}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

SpinWheelDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onReward: PropTypes.func,
};
