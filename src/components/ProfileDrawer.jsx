import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import EditRoundedIcon from '@mui/icons-material/esm/EditRounded.js';
import CheckRoundedIcon from '@mui/icons-material/esm/CheckRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import OpenInNewRoundedIcon from '@mui/icons-material/esm/OpenInNewRounded.js';
import FavoriteRoundedIcon from '@mui/icons-material/esm/FavoriteRounded.js';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/esm/ChatBubbleOutlineRounded.js';
import ArticleOutlinedIcon from '@mui/icons-material/esm/ArticleOutlined.js';
import { useAuth } from '../context/AuthContext';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { timeAgo, toHandle } from '../utils/timeAgo';

/**
 * Computes user tier and progress toward the next level from points.
 */
export function getLevelInfo(points = 0) {
  const level = Math.floor(points / 500) + 1;
  const currentInLevel = points % 500;
  const progress = Math.min(100, Math.round((currentInLevel / 500) * 100));
  const pointsToNext = 500 - currentInLevel;
  const tier =
    level >= 5 ? 'Diamond' : level >= 4 ? 'Platinum' : level >= 3 ? 'Gold' : level >= 2 ? 'Silver' : 'Bronze';
  return { level, progress, pointsToNext, tier };
}

/**
 * Slide-out Profile Drawer displaying current user details, editable bio,
 * level progress bar, and a filtered list of their authored posts.
 */
export default function ProfileDrawer({ open, onClose, posts = [], onNotify }) {
  const { user, points, bio, updateBio } = useAuth();
  const navigate = useNavigate();

  const [editingBio, setEditingBio] = useState(false);
  const [draftBio, setDraftBio] = useState(bio || '');

  useEffect(() => {
    setDraftBio(bio || '');
  }, [bio, open]);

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
    onNotify?.('Bio updated!', 'success');
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 400 },
          bgcolor: (theme) => theme.palette.background.default,
          backgroundImage: 'none',
          borderLeft: (theme) => `1px solid ${theme.palette.divider}`,
          borderRadius: { xs: 0, sm: '20px 0 0 20px' },
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2.2, py: 1.6, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
      >
        <Typography variant="subtitle1" fontWeight={800}>
          My Profile
        </Typography>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Button
            size="small"
            endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 15 }} />}
            onClick={() => {
              onClose();
              navigate('/profile');
            }}
            sx={{ fontSize: '0.78rem', fontWeight: 700, color: brandTokens.purpleEnd }}
          >
            Full Page
          </Button>
          <IconButton size="small" aria-label="Close profile drawer" onClick={onClose}>
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2.2 }}>
        {/* Identity block */}
        <Paper
          sx={{
            p: 2.2,
            mb: 2,
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? 'linear-gradient(145deg, rgba(124, 58, 237, 0.16) 0%, #151A30 65%)'
                : 'linear-gradient(145deg, rgba(124, 58, 237, 0.08) 0%, #FFFFFF 65%)',
          }}
        >
          <Stack direction="row" spacing={1.8} alignItems="center" mb={2}>
            <Box
              sx={{
                p: '3px',
                borderRadius: '50%',
                background: `conic-gradient(${brandTokens.green} ${levelInfo.progress}%, rgba(255,255,255,0.16) 0)`,
              }}
            >
              <Avatar
                sx={{
                  width: 62,
                  height: 62,
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  background: getAvatarGradient(user?.username || 'User'),
                  border: (theme) => `3px solid ${theme.palette.background.paper}`,
                }}
              >
                {(user?.username || 'U').charAt(0).toUpperCase()}
              </Avatar>
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="h6" fontWeight={800} noWrap>
                {user?.username}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                @{toHandle(user?.username)} · {user?.email}
              </Typography>
              <Stack direction="row" spacing={0.6} alignItems="center" mt={0.7}>
                <StarRoundedIcon sx={{ fontSize: 16, color: brandTokens.gold }} />
                <Typography variant="caption" fontWeight={700} className="tabular-nums">
                  {points} pts · Level {levelInfo.level} {levelInfo.tier}
                </Typography>
              </Stack>
            </Box>
          </Stack>

          {/* Editable bio */}
          <Box sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.5}>
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                Bio
              </Typography>
              {!editingBio ? (
                <IconButton
                  size="small"
                  aria-label="Edit bio"
                  onClick={() => setEditingBio(true)}
                  sx={{ p: 0.4, color: brandTokens.blue }}
                >
                  <EditRoundedIcon sx={{ fontSize: 15 }} />
                </IconButton>
              ) : (
                <Stack direction="row" spacing={0.4}>
                  <IconButton
                    size="small"
                    aria-label="Cancel bio edit"
                    onClick={() => {
                      setDraftBio(bio || '');
                      setEditingBio(false);
                    }}
                    sx={{ p: 0.4 }}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label="Save bio"
                    onClick={handleSaveBio}
                    sx={{ p: 0.4, color: brandTokens.green }}
                  >
                    <CheckRoundedIcon sx={{ fontSize: 16 }} />
                  </IconButton>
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
                placeholder="Tell the community about yourself…"
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                inputProps={{ maxLength: 180 }}
                helperText={`${draftBio.length}/180`}
              />
            ) : (
              <Typography variant="body2" color={bio ? 'text.primary' : 'text.secondary'}>
                {bio || 'Add a short bio so fellow creators know what you share.'}
              </Typography>
            )}
          </Box>

          {/* Level progress */}
          <Box>
            <Stack direction="row" justifyContent="space-between" mb={0.6}>
              <Typography variant="caption" fontWeight={700}>
                Level {levelInfo.level} Progress
              </Typography>
              <Typography variant="caption" color="text.secondary" className="tabular-nums">
                {levelInfo.progress}% · {levelInfo.pointsToNext} pts to Lv {levelInfo.level + 1}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={levelInfo.progress}
              sx={{
                height: 8,
                borderRadius: 99,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${brandTokens.green} 0%, ${brandTokens.blue} 100%)`,
                },
              }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          <Stack direction="row" justifyContent="space-around" textAlign="center">
            <Box>
              <Typography variant="subtitle1" fontWeight={800} className="tabular-nums">
                {myPosts.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Posts
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={800} className="tabular-nums">
                {totalLikes}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Likes
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={800} className="tabular-nums">
                {totalComments}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Comments
              </Typography>
            </Box>
          </Stack>
        </Paper>

        {/* Authored Posts */}
        <Typography variant="subtitle2" fontWeight={800} mb={1.2}>
          Your Posts ({myPosts.length})
        </Typography>

        {myPosts.length === 0 ? (
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <ArticleOutlinedIcon sx={{ fontSize: 32, color: 'text.secondary', mb: 1 }} />
            <Typography variant="body2" fontWeight={600}>
              No posts authored yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Publish your first update from the Social feed to see it here.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={1.25}>
            {myPosts.map((post) => (
              <Paper key={post._id} sx={{ p: 1.5 }}>
                <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
                  {timeAgo(post.createdAt)}
                </Typography>
                {post.text && (
                  <Typography
                    variant="body2"
                    sx={{
                      mb: post.imageUrl ? 1 : 0.75,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {post.text}
                  </Typography>
                )}
                {post.imageUrl && (
                  <Box
                    component="img"
                    src={post.imageUrl}
                    alt="Post thumbnail"
                    sx={{
                      width: '100%',
                      height: 120,
                      objectFit: 'cover',
                      borderRadius: 2.5,
                      mb: 0.75,
                    }}
                  />
                )}
                <Stack direction="row" spacing={2} alignItems="center">
                  <Stack direction="row" spacing={0.4} alignItems="center">
                    <FavoriteRoundedIcon sx={{ fontSize: 14, color: brandTokens.rose }} />
                    <Typography variant="caption" className="tabular-nums" color="text.secondary">
                      {post.likes?.length || 0}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.4} alignItems="center">
                    <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 14, color: brandTokens.blue }} />
                    <Typography variant="caption" className="tabular-nums" color="text.secondary">
                      {post.comments?.length || 0}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

ProfileDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  posts: PropTypes.array,
  onNotify: PropTypes.func,
};
