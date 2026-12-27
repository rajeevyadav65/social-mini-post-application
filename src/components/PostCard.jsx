import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Button,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import FavoriteBorderRoundedIcon from '@mui/icons-material/esm/FavoriteBorderRounded.js';
import FavoriteRoundedIcon from '@mui/icons-material/esm/FavoriteRounded.js';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/esm/ChatBubbleOutlineRounded.js';
import ShareOutlinedIcon from '@mui/icons-material/esm/ShareOutlined.js';
import MoreHorizRoundedIcon from '@mui/icons-material/esm/MoreHorizRounded.js';
import RocketLaunchOutlinedIcon from '@mui/icons-material/esm/RocketLaunchOutlined.js';
import ContentCopyRoundedIcon from '@mui/icons-material/esm/ContentCopyRounded.js';
import VisibilityOffOutlinedIcon from '@mui/icons-material/esm/VisibilityOffOutlined.js';
import FlagOutlinedIcon from '@mui/icons-material/esm/FlagOutlined.js';
import AutoAwesomeRoundedIcon from '@mui/icons-material/esm/AutoAwesomeRounded.js';
import { motion } from 'framer-motion';
import { USER_DIRECTORY_META } from '../services/mockApi';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { timeAgo, toHandle } from '../utils/timeAgo';
import CommentSection from './CommentSection';
import LikesDialog from './LikesDialog';

/**
 * Formats the "Liked by alice, bob and 3 others" summary string.
 */
function formatLikedBy(likes = []) {
  if (likes.length === 0) return '';
  if (likes.length === 1) return `Liked by ${likes[0].username}`;
  if (likes.length === 2) return `Liked by ${likes[0].username} and ${likes[1].username}`;
  const others = likes.length - 2;
  return `Liked by ${likes[0].username}, ${likes[1].username} and ${others} ${
    others === 1 ? 'other' : 'others'
  }`;
}

export default function PostCard({
  post,
  currentUser,
  isFollowing,
  onToggleFollow,
  onToggleLike,
  onAddComment,
  onHidePost,
  onNotify,
  highlighted = false,
}) {
  const commentInputRef = useRef(null);
  const [expandedText, setExpandedText] = useState(false);
  const [expandedComments, setExpandedComments] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [heartBurst, setHeartBurst] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const authorName = post.user?.username || 'Member';
  const meta = USER_DIRECTORY_META[authorName] || {};
  const handle = meta.handle || `@${toHandle(authorName)}`;
  const isOwnPost = currentUser?._id && post.user?._id === currentUser._id;
  const isLiked = (post.likes || []).some((l) => l.userId === currentUser?._id);
  const showReadMore = (post.text || '').length > 190 || (post.text || '').split('\n').length > 4;

  const handleLikeClick = () => {
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 450);
    onToggleLike(post._id);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?post=${post._id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      onNotify?.('Post link copied to clipboard!', 'success');
    } catch {
      onNotify?.(`Share link ready: ${shareUrl}`, 'info');
    }
  };

  const handleCommentFocus = () => {
    setExpandedComments(true);
    setTimeout(() => commentInputRef.current?.focus(), 60);
  };

  return (
    <motion.div
      id={`post-${post._id}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: post._optimistic ? 0.72 : 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      <Paper
        sx={{
          p: { xs: 1.8, sm: 2.2 },
          borderColor: highlighted
            ? brandTokens.purpleEnd
            : (theme) => theme.palette.divider,
          boxShadow: highlighted
            ? '0 0 0 2px rgba(168, 85, 247, 0.35), 0 10px 30px rgba(124, 58, 237, 0.18)'
            : undefined,
          transition: 'transform 0.2s ease, border-color 0.25s ease, box-shadow 0.25s ease',
          '&:hover': {
            transform: 'translateY(-1.5px)',
          },
        }}
      >
        {/* Optional Boosted indicator echoing screenshot 1 */}
        {meta.boosted && (
          <Stack direction="row" spacing={0.6} alignItems="center" mb={1}>
            <RocketLaunchOutlinedIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Boosted
            </Typography>
          </Stack>
        )}

        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.2}>
          <Stack direction="row" spacing={1.3} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
            <Avatar
              src={meta.avatar || undefined}
              alt={authorName}
              imgProps={{
                loading: 'lazy',
                referrerPolicy: 'no-referrer',
                style: meta.cropScale ? { transform: 'scale(1.12)' } : undefined,
              }}
              sx={{
                width: 44,
                height: 44,
                fontSize: '1.05rem',
                fontWeight: 700,
                background: getAvatarGradient(authorName),
                flexShrink: 0,
              }}
            >
              {authorName.charAt(0).toUpperCase()}
            </Avatar>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Stack direction="row" alignItems="center" spacing={0.8} flexWrap="nowrap">
                <Typography variant="subtitle2" fontWeight={700} noWrap>
                  {authorName}
                </Typography>
                {meta.tier && (
                  <Typography
                    variant="caption"
                    sx={{
                      px: 0.75,
                      py: 0.1,
                      borderRadius: 99,
                      fontSize: '0.64rem',
                      fontWeight: 700,
                      flexShrink: 0,
                      color: meta.tier === 'Gold' ? brandTokens.gold : '#67E8F9',
                      bgcolor:
                        meta.tier === 'Gold'
                          ? 'rgba(250, 204, 21, 0.14)'
                          : 'rgba(56, 189, 248, 0.14)',
                    }}
                  >
                    {meta.level ? `Lv ${meta.level} · ` : ''}
                    {meta.tier}
                  </Typography>
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                {handle} · {post._optimistic ? 'Publishing…' : timeAgo(post.createdAt)}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
            {!isOwnPost && (
              <Button
                size="small"
                variant={isFollowing ? 'contained' : 'outlined'}
                onClick={() => onToggleFollow(handle, authorName)}
                sx={{
                  borderRadius: 99,
                  px: 1.8,
                  py: 0.4,
                  minWidth: 'auto',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  borderColor: brandTokens.blue,
                  color: isFollowing ? '#fff' : brandTokens.blue,
                  bgcolor: isFollowing ? brandTokens.blue : 'transparent',
                  '&:hover': {
                    bgcolor: isFollowing ? brandTokens.blueHover : 'rgba(30, 136, 255, 0.1)',
                    borderColor: brandTokens.blueHover,
                  },
                }}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            )}
            <IconButton
              size="small"
              aria-label="Post options"
              onClick={(e) => setMenuAnchor(e.currentTarget)}
              sx={{ color: 'text.secondary' }}
            >
              <MoreHorizRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>

        {/* Body text with Read more truncation */}
        {post.text && (
          <Box sx={{ mt: 1.5 }}>
            <Typography
              variant="body1"
              sx={{
                whiteSpace: 'pre-line',
                wordBreak: 'break-word',
                fontSize: '0.94rem',
                ...(!expandedText && showReadMore
                  ? {
                      display: '-webkit-box',
                      WebkitLineClamp: 4,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }
                  : {}),
              }}
            >
              {post.text}
            </Typography>
            {showReadMore && (
              <Button
                size="small"
                onClick={() => setExpandedText((prev) => !prev)}
                sx={{
                  p: 0,
                  mt: 0.4,
                  minWidth: 'auto',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: brandTokens.blue,
                  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                }}
              >
                {expandedText ? 'Show less' : 'Read more'}
              </Button>
            )}
          </Box>
        )}

        {/* Optional image with safe aspect ratio & fallback */}
        {post.imageUrl && !imgFailed && (
          <Box
            sx={{
              mt: 1.5,
              borderRadius: 3.5,
              overflow: 'hidden',
              border: (theme) => `1px solid ${theme.palette.divider}`,
              bgcolor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.04)',
              aspectRatio: '4 / 3',
            }}
          >
            <Box
              component="img"
              src={post.imageUrl}
              alt={`Attachment shared by ${authorName}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </Box>
        )}

        {/* Subtle TaskPlanet reward strip */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            mt: 1.5,
            px: 1.4,
            py: 0.65,
            borderRadius: 2.5,
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? 'linear-gradient(90deg, rgba(124, 58, 237, 0.28) 0%, rgba(124, 58, 237, 0.1) 100%)'
                : 'linear-gradient(90deg, rgba(124, 58, 237, 0.11) 0%, rgba(124, 58, 237, 0.04) 100%)',
          }}
        >
          <Stack direction="row" spacing={0.7} alignItems="center">
            <AutoAwesomeRoundedIcon sx={{ fontSize: 14, color: brandTokens.purpleEnd }} />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                color: (theme) => (theme.palette.mode === 'dark' ? '#E9D5FF' : '#5B21B6'),
              }}
            >
              Like + Comment to earn +5 pts
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            className="tabular-nums"
            sx={{ fontWeight: 700, color: 'text.secondary' }}
          >
            {(post.likes || []).length > 0 && (post.comments || []).length > 0 ? 'Active' : 'Open'}
          </Typography>
        </Stack>

        {/* Action bar */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mt: 1, pt: 0.6 }}
        >
          <Button
            size="small"
            onClick={handleLikeClick}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
            aria-pressed={isLiked}
            startIcon={
              <Box
                component="span"
                className={heartBurst ? 'heart-pop' : ''}
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                {isLiked ? (
                  <FavoriteRoundedIcon sx={{ fontSize: 20, color: brandTokens.rose }} />
                ) : (
                  <FavoriteBorderRoundedIcon sx={{ fontSize: 20 }} />
                )}
              </Box>
            }
            sx={{
              color: isLiked ? brandTokens.rose : 'text.secondary',
              fontWeight: 700,
              px: 1.4,
              borderRadius: 99,
              '&:hover': { bgcolor: 'rgba(244, 63, 94, 0.1)' },
            }}
          >
            <Box component="span" className="tabular-nums">
              {(post.likes || []).length}
            </Box>
          </Button>

          <Button
            size="small"
            onClick={handleCommentFocus}
            aria-label="Comment on post"
            startIcon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: 19 }} />}
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              px: 1.4,
              borderRadius: 99,
              '&:hover': { bgcolor: 'rgba(30, 136, 255, 0.1)', color: brandTokens.blue },
            }}
          >
            <Box component="span" className="tabular-nums">
              {(post.comments || []).length}
            </Box>
          </Button>

          <Button
            size="small"
            onClick={handleShare}
            aria-label="Share post link"
            startIcon={<ShareOutlinedIcon sx={{ fontSize: 19 }} />}
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              px: 1.4,
              borderRadius: 99,
              '&:hover': { bgcolor: 'rgba(168, 85, 247, 0.1)', color: brandTokens.purpleEnd },
            }}
          >
            Share
          </Button>
        </Stack>

        {/* Liked-by summary line */}
        {(post.likes || []).length > 0 && (
          <Typography
            variant="caption"
            onClick={() => setLikesOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setLikesOpen(true)}
            sx={{
              display: 'inline-block',
              mt: 0.4,
              color: 'text.secondary',
              cursor: 'pointer',
              fontWeight: 500,
              '&:hover': { color: 'text.primary', textDecoration: 'underline' },
            }}
          >
            {formatLikedBy(post.likes)}
          </Typography>
        )}

        {/* Comments */}
        <CommentSection
          comments={post.comments}
          currentUser={currentUser}
          expanded={expandedComments}
          onToggleExpand={() => setExpandedComments((prev) => !prev)}
          onSubmitComment={(text) => onAddComment(post._id, text)}
          inputRef={commentInputRef}
        />

        {/* Post overflow menu */}
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
          PaperProps={{ sx: { minWidth: 175 } }}
        >
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              handleShare();
            }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <ContentCopyRoundedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2">Copy link</Typography>
          </MenuItem>
          {onHidePost && (
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                onHidePost(post._id);
                onNotify?.('Post hidden from your feed.', 'info');
              }}
            >
              <ListItemIcon sx={{ minWidth: 30 }}>
                <VisibilityOffOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <Typography variant="body2">Hide post</Typography>
            </MenuItem>
          )}
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              onNotify?.('Thanks for letting us know. Report recorded.', 'info');
            }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <FlagOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="body2">Report</Typography>
          </MenuItem>
        </Menu>

        <LikesDialog
          open={likesOpen}
          onClose={() => setLikesOpen(false)}
          likes={post.likes || []}
        />
      </Paper>
    </motion.div>
  );
}

PostCard.propTypes = {
  post: PropTypes.object.isRequired,
  currentUser: PropTypes.object,
  isFollowing: PropTypes.bool,
  onToggleFollow: PropTypes.func.isRequired,
  onToggleLike: PropTypes.func.isRequired,
  onAddComment: PropTypes.func.isRequired,
  onHidePost: PropTypes.func,
  onNotify: PropTypes.func,
  highlighted: PropTypes.bool,
};
