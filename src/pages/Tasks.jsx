import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/esm/AssignmentTurnedInRounded.js';
import CheckCircleRoundedIcon from '@mui/icons-material/esm/CheckCircleRounded.js';
import PlayArrowRoundedIcon from '@mui/icons-material/esm/PlayArrowRounded.js';
import TimerRoundedIcon from '@mui/icons-material/esm/TimerRounded.js';
import QuizRoundedIcon from '@mui/icons-material/esm/QuizRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import BoltRoundedIcon from '@mui/icons-material/esm/BoltRounded.js';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/esm/LocalFireDepartmentRounded.js';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { QUIZ_QUESTIONS, TASKS_SEED } from '../data/communityData';
import { brandTokens } from '../theme/theme';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';

const CATEGORIES = ['All', 'Daily', 'Social', 'Surveys', 'Offers', 'Quiz'];
const COMPLETED_KEY = 'tp_completed_tasks_v1';

function loadCompleted() {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveCompleted(set) {
  try {
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage error
  }
}

/**
 * Interactive Tasks & Quest Hub with daily progress tracking, category filters,
 * claimable tasks awarding real points, and a playable 3-question Quick Quiz modal.
 */
export default function Tasks() {
  const { addPoints } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState('All');
  const [completedIds, setCompletedIds] = useState(() => loadCompleted());
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Quick Quiz modal state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const notify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const markCompleted = useCallback(
    (task) => {
      setCompletedIds((prev) => {
        if (prev.has(task.id)) return prev;
        const next = new Set(prev);
        next.add(task.id);
        saveCompleted(next);
        addPoints(task.reward);
        notify(`Completed "${task.title}"! +${task.reward} pts added.`, 'success');
        return next;
      });
    },
    [addPoints, notify]
  );

  const handleTaskAction = (task) => {
    if (completedIds.has(task.id)) return;
    if (task.type === 'quiz') {
      setQuizStep(0);
      setQuizScore(0);
      setQuizDone(false);
      setQuizOpen(true);
      return;
    }
    if (task.type === 'link' && task.actionRoute) {
      navigate(task.actionRoute);
      return;
    }
    markCompleted(task);
  };

  const handleQuizAnswer = (selectedIndex) => {
    const current = QUIZ_QUESTIONS[quizStep];
    const nextScore = quizScore + (selectedIndex === current.answer ? 1 : 0);
    setQuizScore(nextScore);

    if (quizStep + 1 < QUIZ_QUESTIONS.length) {
      setQuizStep((prev) => prev + 1);
    } else {
      setQuizDone(true);
      const quizTask = TASKS_SEED.find((t) => t.id === 'task-quiz-sprint');
      if (quizTask && !completedIds.has(quizTask.id)) {
        markCompleted(quizTask);
      }
    }
  };

  const filteredTasks = useMemo(() => {
    if (category === 'All') return TASKS_SEED;
    return TASKS_SEED.filter((t) => t.category === category);
  }, [category]);

  const totalEarned = useMemo(
    () =>
      TASKS_SEED.filter((t) => completedIds.has(t.id)).reduce((sum, t) => sum + t.reward, 0),
    [completedIds]
  );

  const progressPct = Math.round((completedIds.size / TASKS_SEED.length) * 100);

  return (
    <Box sx={{ minHeight: '100vh', pb: { xs: 10, lg: 6 }, bgcolor: 'background.default' }}>
      <AppHeader title="Tasks" onNotify={notify} />

      <Box
        sx={{
          maxWidth: { xs: 480, md: 760, lg: 1120 },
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

        <Stack spacing={2.25} sx={{ minWidth: 0 }}>
          {/* Daily Goal Summary Banner */}
          <Paper
            sx={{
              p: { xs: 2.2, sm: 2.8 },
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(30, 136, 255, 0.2) 0%, rgba(124, 58, 237, 0.16) 55%, #151A30 100%)'
                  : 'linear-gradient(135deg, rgba(30, 136, 255, 0.1) 0%, rgba(124, 58, 237, 0.08) 55%, #FFFFFF 100%)',
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
              mb={2}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3.5,
                    background: brandTokens.purpleGradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <AssignmentTurnedInRoundedIcon sx={{ color: '#fff', fontSize: 26 }} />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Daily Quests &amp; Offers
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Finish quick actions to collect points and climb the leaderboard.
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={2.5}>
                <Box>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <LocalFireDepartmentRoundedIcon sx={{ fontSize: 18, color: brandTokens.amber }} />
                    <Typography variant="subtitle1" fontWeight={800} className="tabular-nums">
                      {completedIds.size}/{TASKS_SEED.length}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Completed
                  </Typography>
                </Box>
                <Box>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <StarRoundedIcon sx={{ fontSize: 18, color: brandTokens.gold }} />
                    <Typography variant="subtitle1" fontWeight={800} className="tabular-nums">
                      +{totalEarned}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Pts Earned
                  </Typography>
                </Box>
              </Stack>
            </Stack>

            <Stack direction="row" justifyContent="space-between" mb={0.7}>
              <Typography variant="caption" fontWeight={700}>
                Daily Progress
              </Typography>
              <Typography variant="caption" color="text.secondary" className="tabular-nums">
                {progressPct}% complete
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              sx={{
                height: 9,
                borderRadius: 99,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.09)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${brandTokens.blue} 0%, ${brandTokens.purpleEnd} 100%)`,
                },
              }}
            />
          </Paper>

          {/* Category Tabs */}
          <Box className="no-scrollbar" sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.25 }}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <Button
                  key={cat}
                  size="small"
                  onClick={() => setCategory(cat)}
                  sx={{
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    borderRadius: 99,
                    px: 2.1,
                    py: 0.65,
                    fontWeight: active ? 700 : 600,
                    color: active ? brandTokens.blue : 'text.secondary',
                    bgcolor: active
                      ? 'rgba(30, 136, 255, 0.14)'
                      : (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255,255,255,0.04)'
                            : 'rgba(15,23,42,0.04)',
                    border: `1px solid ${active ? brandTokens.blue : 'transparent'}`,
                  }}
                >
                  {cat}
                </Button>
              );
            })}
          </Box>

          {/* Task Grid */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
              gap: 2,
            }}
          >
            {filteredTasks.map((task, idx) => {
              const done = completedIds.has(task.id);
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.03 }}
                >
                  <Paper
                    sx={{
                      p: 2.2,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 2,
                      opacity: done ? 0.78 : 1,
                      '&:hover': { transform: done ? 'none' : 'translateY(-2px)' },
                    }}
                  >
                    <Box>
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        mb={1}
                      >
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                          {task.category} ·{' '}
                          <TimerRoundedIcon
                            sx={{ fontSize: 13, verticalAlign: 'text-bottom', mr: 0.25 }}
                          />
                          {task.duration}
                        </Typography>
                        <Stack direction="row" spacing={0.4} alignItems="center">
                          <StarRoundedIcon sx={{ fontSize: 16, color: brandTokens.gold }} />
                          <Typography
                            variant="caption"
                            fontWeight={800}
                            className="tabular-nums"
                            sx={{ color: brandTokens.gold }}
                          >
                            +{task.reward} pts
                          </Typography>
                        </Stack>
                      </Stack>

                      <Typography variant="subtitle1" fontWeight={800} mb={0.5}>
                        {task.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.86rem' }}>
                        {task.description}
                      </Typography>
                    </Box>

                    <Button
                      fullWidth
                      disabled={done}
                      variant={done ? 'outlined' : 'contained'}
                      startIcon={
                        done ? (
                          <CheckCircleRoundedIcon />
                        ) : task.type === 'quiz' ? (
                          <QuizRoundedIcon />
                        ) : (
                          <PlayArrowRoundedIcon />
                        )
                      }
                      onClick={() => handleTaskAction(task)}
                      sx={{
                        borderRadius: 99,
                        py: 0.9,
                        fontWeight: 700,
                        ...(done
                          ? {
                              borderColor: 'rgba(34, 197, 94, 0.4)',
                              color: brandTokens.green,
                            }
                          : {
                              background:
                                task.type === 'quiz'
                                  ? brandTokens.purpleGradient
                                  : brandTokens.blueGradient,
                              color: '#fff',
                            }),
                      }}
                    >
                      {done
                        ? 'Completed'
                        : task.type === 'quiz'
                          ? 'Play Quick Quiz'
                          : task.actionLabel || `Claim +${task.reward} pts`}
                    </Button>
                  </Paper>
                </motion.div>
              );
            })}
          </Box>
        </Stack>
      </Box>

      <BottomNav variant="mobile" />

      {/* Quick Quiz Dialog */}
      <Dialog open={quizOpen} onClose={() => setQuizOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <BoltRoundedIcon sx={{ color: brandTokens.gold }} />
            <Typography variant="subtitle1" fontWeight={800}>
              Quick Community Quiz
            </Typography>
          </Stack>
          <IconButton size="small" onClick={() => setQuizOpen(false)} aria-label="Close quiz">
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pb: 3 }}>
          {quizDone ? (
            <Box textAlign="center" py={2}>
              <CheckCircleRoundedIcon sx={{ fontSize: 52, color: brandTokens.green, mb: 1 }} />
              <Typography variant="h6" fontWeight={800} mb={0.5}>
                Quiz Complete!
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2.5}>
                You scored {quizScore} out of {QUIZ_QUESTIONS.length}. Bonus points are in your balance.
              </Typography>
              <Button
                fullWidth
                variant="contained"
                onClick={() => setQuizOpen(false)}
                sx={{ borderRadius: 99, background: brandTokens.purpleGradient }}
              >
                Awesome, Done
              </Button>
            </Box>
          ) : (
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Question {quizStep + 1} of {QUIZ_QUESTIONS.length}
              </Typography>
              <Typography variant="subtitle1" fontWeight={700} mt={0.75} mb={2}>
                {QUIZ_QUESTIONS[quizStep].question}
              </Typography>
              <Stack spacing={1.2}>
                {QUIZ_QUESTIONS[quizStep].options.map((opt, i) => (
                  <Button
                    key={opt}
                    fullWidth
                    variant="outlined"
                    onClick={() => handleQuizAnswer(i)}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      py: 1.2,
                      px: 2,
                      borderColor: 'divider',
                      color: 'text.primary',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: brandTokens.purpleEnd,
                        bgcolor: 'rgba(168, 85, 247, 0.1)',
                      },
                    }}
                  >
                    {opt}
                  </Button>
                ))}
              </Stack>
            </Box>
          )}
        </DialogContent>
      </Dialog>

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
