import { useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/esm/VisibilityOutlined.js';
import VisibilityOffOutlinedIcon from '@mui/icons-material/esm/VisibilityOffOutlined.js';
import MailOutlineRoundedIcon from '@mui/icons-material/esm/MailOutlineRounded.js';
import LockOutlinedIcon from '@mui/icons-material/esm/LockOutlined.js';
import AutoAwesomeRoundedIcon from '@mui/icons-material/esm/AutoAwesomeRounded.js';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, USE_MOCK } from '../services/api';
import { validateEmail, validatePassword } from '../utils/validators';
import { brandTokens } from '../theme/theme';
import ThemeToggle from '../components/ThemeToggle';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return;
    }

    setErrors({});
    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(err, 'Sign in failed. Please check your credentials.'),
        severity: 'error',
      });
    }
  };

  const fillDemo = () => {
    setEmail('demo@taskplanet.app');
    setPassword('password123');
    setErrors({});
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
        position: 'relative',
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at 20% 15%, rgba(124, 58, 237, 0.22) 0%, transparent 45%), radial-gradient(circle at 80% 85%, rgba(30, 136, 255, 0.16) 0%, transparent 48%), #0B0F1E'
            : 'radial-gradient(circle at 20% 15%, rgba(124, 58, 237, 0.12) 0%, transparent 45%), radial-gradient(circle at 80% 85%, rgba(30, 136, 255, 0.10) 0%, transparent 48%), #F5F7FB',
      }}
    >
      <Box sx={{ position: 'absolute', top: 18, right: 20 }}>
        <ThemeToggle />
      </Box>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: '100%', maxWidth: 420 }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 5,
            backdropFilter: 'blur(20px)',
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(21, 26, 48, 0.82)'
                : 'rgba(255, 255, 255, 0.9)',
            border: (theme) =>
              `1px solid ${
                theme.palette.mode === 'dark'
                  ? 'rgba(255, 255, 255, 0.1)'
                  : 'rgba(15, 23, 42, 0.08)'
              }`,
            boxShadow: (theme) =>
              theme.palette.mode === 'dark'
                ? '0 24px 64px rgba(0, 0, 0, 0.5)'
                : '0 20px 50px rgba(15, 23, 42, 0.09)',
          }}
        >
          {/* Brand Logo */}
          <Stack spacing={1.25} alignItems="center" textAlign="center" mb={3}>
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: 3.5,
                background: brandTokens.purpleGradient,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 28px rgba(124, 58, 237, 0.42)',
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ color: '#FFFFFF', fontSize: 28 }} />
            </Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #A855F7 0%, #1E88FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              TaskPlanet Social
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
              Share moments, discover creators, and join daily conversations.
            </Typography>
          </Stack>

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.2}>
              <TextField
                label="Email address"
                type="email"
                fullWidth
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                error={Boolean(errors.email)}
                helperText={errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutlineRoundedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={Boolean(errors.password)}
                helperText={errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOffOutlinedIcon fontSize="small" />
                        ) : (
                          <VisibilityOutlinedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                fullWidth
                size="large"
                disabled={loading}
                sx={{
                  mt: 0.5,
                  py: 1.4,
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  background: brandTokens.purpleGradient,
                  boxShadow: '0 8px 24px rgba(124, 58, 237, 0.38)',
                  transition: 'transform 0.15s ease, filter 0.15s ease',
                  '&:hover': {
                    background: brandTokens.purpleGradient,
                    filter: 'brightness(1.08)',
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-disabled': {
                    color: 'rgba(255,255,255,0.65)',
                    background: 'rgba(124, 58, 237, 0.45)',
                  },
                }}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
              </Button>

              {USE_MOCK && (
                <Button
                  type="button"
                  variant="outlined"
                  fullWidth
                  onClick={fillDemo}
                  sx={{
                    py: 1,
                    borderColor: 'divider',
                    color: 'text.secondary',
                    fontSize: '0.84rem',
                    '&:hover': {
                      borderColor: brandTokens.blue,
                      color: brandTokens.blue,
                      bgcolor: 'rgba(30, 136, 255, 0.06)',
                    },
                  }}
                >
                  Use Demo Account (demo@taskplanet.app)
                </Button>
              )}
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
            New to TaskPlanet Social?{' '}
            <Link
              component={RouterLink}
              to="/signup"
              underline="hover"
              sx={{ color: brandTokens.purpleEnd, fontWeight: 700 }}
            >
              Create account
            </Link>
          </Typography>
        </Paper>
      </motion.div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4200}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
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
