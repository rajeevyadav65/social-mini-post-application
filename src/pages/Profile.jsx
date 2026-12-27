import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/esm/ArrowBackRounded.js';
import EditRoundedIcon from '@mui/icons-material/esm/EditRounded.js';
import CheckRoundedIcon from '@mui/icons-material/esm/CheckRounded.js';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import ArticleOutlinedIcon from '@mui/icons-material/esm/ArticleOutlined.js';
import EmojiEventsOutlinedIcon from '@mui/icons-material/esm/EmojiEventsOutlined.js';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { toHandle } from '../utils/timeAgo';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import { getLevelInfo } from '../components/ProfileDrawer';

/**
 * Full Profile page (/profile) displaying user details, editable bio,
 * level progress bar, engagement stats, and ONLY the user's authored posts.
 */
export default function Profile() {
  const { user, points, bio, updateBio, addPoints } = useAuth();
  const navigate = useNavigate();

  const [editingBio, setEditingBio] = useState(false);
  const [draftBio, setDraftBio] = useState(bio || '');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const notify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const { posts, loading, toggleLike, addComment, hidePost } = usePosts({
    user,
    onNotify: notify,
  });

  useEffect(() => {
    setDraftBio(bio || '');
  }, [bio]);

  const myPosts = useMemo(
    () => (user ? posts.filter((p) => p.user?._id === user._id) : []),
    [posts, user]
  );

  const totalLikes = useMemo(
    () => myPosts.reduce((sum, p) => sum + (p.likes?.length || 0), 0),
    [myPosts]
  );

  const totalComments = useMemo(
    () => myPosts.reduce((sum, p) => sum + (p.comments?.length || 0), 0),
    [myPosts]
  );

  const levelInfo = getLevelInfo(points);

  const handleSaveBio = () => {
    updateBio(draftBio.trim());
    setEditingBio(false);
    notify('Profile bio saved!', 'success');
  };

  const handleAddComment = async (postId, text) => {
    const ok = await addComment(postId, text);
    if (ok) addPoints(5);
    return ok;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        pb: { xs: 10, lg: 6 },
        bgcolor: 'background.default',
      }}
    >
      <AppHeader title="Profile" posts={posts} onNotify={notify} />

      <Box
        sx={{
          maxWidth: { xs: 480, md: 640, lg: 1000 },
          mx: 'auto',
          px: { xs: 1.5, sm: 2.5 },
          pt: 2,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '84px minmax(0, 1fr)' },
          gap: { xs: 2, lg: 3 },
          alignItems: 'start',
        }}
      >
        {/* Desktop left nav rail */}
        <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
          <BottomNav variant="rail" onNotify={notify} />
        </Box>

        <Stack spacing={2.5} sx={{ minWidth: 0 }}>
          <Button
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate('/')}
            sx={{ alignSelf: 'flex-start', color: 'text.secondary', fontWeight: 600 }}
          >
            Back to Social Feed
          </Button>

          {/* Profile Hero Card */}
          <Paper
            sx={{
              overflow: 'hidden',
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(145deg, rgba(124, 58, 237, 0.22) 0%, #151A30 55%)'
                  : 'linear-gradient(145deg, rgba(124, 58, 237, 0.1) 0%, #FFFFFF 55%)',
            }}
          >
            <Box
              sx={{
                height: 88,
                background: 'linear-gradient(120deg, #7C3AED 0%, #1E88FF 65%, #38BDF8 100%)',
                opacity: 0.9,
              }}
            />

            <Box sx={{ px: { xs: 2, sm: 3 }, pb: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
                sx={{ mt: -5.5, mb: 2.5 }}
              >
                <Box
                  sx={{
                    p: '3.5px',
                    borderRadius: '50%',
                    background: `conic-gradient(${brandTokens.green} ${levelInfo.progress}%, rgba(255,255,255,0.22) 0)`,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 84,
                      height: 84,
                      fontSize: '2rem',
                      fontWeight: 800,
                      background: getAvatarGradient(user?.username || 'User'),
                      border: (theme) => `4px solid ${theme.palette.background.paper}`,
                    }}
                  >
                    {(user?.username || 'U').charAt(0).toUpperCase()}
                  </Avatar>
                </Box>

                <Box sx={{ flex: 1, minWidth: 0, pb: 0.5 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Typography variant="h5" fontWeight={800}>
                      {user?.username}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        px: 1.1,
                        py: 0.25,
                        borderRadius: 99,
                        fontWeight: 700,
                        color: brandTokens.gold,
                        bgcolor: 'rgba(250, 204, 21, 0.16)',
                      }}
                    >
                      Lv {levelInfo.level} · {levelInfo.tier}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    @{toHandle(user?.username)} · {user?.email}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={0.7} alignItems="center" sx={{ pb: 0.5 }}>
                  <StarRoundedIcon sx={{ color: brandTokens.gold, fontSize: 22 }} />
                  <Typography variant="h6" fontWeight={800} className="tabular-nums">
                    {points}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    pts
                  </Typography>
                </Stack>
              </Stack>

              {/* Editable bio section */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(11, 15, 30, 0.48)'
                      : 'rgba(15, 23, 42, 0.035)',
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  mb: 2.5,
                }}
              >
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.75}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Bio
                  </Typography>
                  {!editingBio ? (
                    <Button
                      size="small"
                      startIcon={<EditRoundedIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setEditingBio(true)}
                      sx={{ color: brandTokens.blue, fontSize: '0.78rem', py: 0.25 }}
                    >
                      Edit Bio
                    </Button>
                  ) : (
                    <Stack direction="row" spacing={0.6}>
                      <IconButton
                        size="small"
                        aria-label="Cancel bio edit"
                        onClick={() => {
                          setDraftBio(bio || '');
                          setEditingBio(false);
                        }}
                      >
                        <CloseRoundedIcon fontSize="small" />
                      </IconButton>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<CheckRoundedIcon sx={{ fontSize: 15 }} />}
                        onClick={handleSaveBio}
                        sx={{
                          background: brandTokens.purpleGradient,
                          fontSize: '0.78rem',
                          py: 0.35,
                        }}
                      >
                        Save
                      </Button>
                    </Stack>
                  )}
                </Stack>

                {editingBio ? (
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    maxRows={4}
                    size="small"
                    placeholder="Share a quick intro about your interests or favorite tasks…"
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    inputProps={{ maxLength: 180 }}
                    helperText={`${draftBio.length}/180 characters`}
                  />
                ) : (
                  <Typography variant="body2" color={bio ? 'text.primary' : 'text.secondary'}>
                    {bio || 'No bio added yet. Click "Edit Bio" to introduce yourself to the community.'}
                  </Typography>
                )}
              </Box>

              {/* Level progress bar */}
              <Box sx={{ mb: 2.5 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.8}>
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <EmojiEventsOutlinedIcon sx={{ fontSize: 18, color: brandTokens.green }} />
                    <Typography variant="subtitle2" fontWeight={700}>
                      Level {levelInfo.level} → Level {levelInfo.level + 1}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" className="tabular-nums" fontWeight={600}>
                    {levelInfo.progress}% ({levelInfo.pointsToNext} pts remaining)
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={levelInfo.progress}
                  sx={{
                    height: 10,
                    borderRadius: 99,
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.09)',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 99,
                      background: `linear-gradient(90deg, ${brandTokens.green} 0%, ${brandTokens.blue} 60%, ${brandTokens.purpleEnd} 100%)`,
                    },
                  }}
                />
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Stats row */}
              <Stack direction="row" justifyContent="space-around" textAlign="center">
                <Box>
                  <Typography variant="h6" fontWeight={800} className="tabular-nums">
                    {myPosts.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Authored Posts
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800} className="tabular-nums">
                    {totalLikes}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Likes Received
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800} className="tabular-nums">
                    {totalComments}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Comments Received
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Paper>

          {/* Filtered Authored Posts */}
          <Typography variant="h6" fontWeight={800}>
            My Posts ({myPosts.length})
          </Typography>

          {loading ? (
            <Stack spacing={2}>
              <PostSkeleton />
              <PostSkeleton />
            </Stack>
          ) : myPosts.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <ArticleOutlinedIcon sx={{ fontSize: 38, color: 'text.secondary', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
                You haven&apos;t published any posts yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Share an update or photo on the Social feed and it will appear here automatically.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/')}
                sx={{ background: brandTokens.purpleGradient }}
              >
                Go to Social Feed
              </Button>
            </Paper>
          ) : (
            <Stack spacing={2}>
              {myPosts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUser={user}
                  isFollowing={false}
                  onToggleFollow={() => {}}
                  onToggleLike={toggleLike}
                  onAddComment={handleAddComment}
                  onHidePost={hidePost}
                  onNotify={notify}
                />
              ))}
            </Stack>
          )}
        </Stack>
      </Box>

      <BottomNav variant="mobile" onNotify={notify} />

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
