import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItemButton,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import NotificationsOutlinedIcon from '@mui/icons-material/esm/NotificationsOutlined.js';
import NotificationsActiveRoundedIcon from '@mui/icons-material/esm/NotificationsActiveRounded.js';
import FavoriteRoundedIcon from '@mui/icons-material/esm/FavoriteRounded.js';
import ChatBubbleRoundedIcon from '@mui/icons-material/esm/ChatBubbleRounded.js';
import DoneAllRoundedIcon from '@mui/icons-material/esm/DoneAllRounded.js';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { timeAgo } from '../utils/timeAgo';

const READ_STORAGE_PREFIX = 'tp_read_notifications_';

function getReadSet(userId) {
  try {
    const raw = localStorage.getItem(`${READ_STORAGE_PREFIX}${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveReadSet(userId, set) {
  try {
    localStorage.setItem(`${READ_STORAGE_PREFIX}${userId}`, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Header Notification Center tracking when other users like or comment
 * on the current user's posts (plus community interactions for demo visibility).
 */
export default function NotificationCenter({ posts = [], currentUser, onSelectPost }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [readIds, setReadIds] = useState(() =>
    currentUser?._id ? getReadSet(currentUser._id) : new Set()
  );

  // Derive live notifications from likes & comments on the current user's posts
  const notifications = useMemo(() => {
    if (!currentUser) return [];
    const items = [];

    // First look at the current user's authored posts
    const ownPosts = posts.filter((p) => p.user?._id === currentUser._id);
    const sourcePosts = ownPosts.length > 0 ? ownPosts : posts.slice(0, 3);
    const isFallbackDemo = ownPosts.length === 0;

    sourcePosts.forEach((post) => {
      const snippet = post.text
        ? post.text.slice(0, 44) + (post.text.length > 44 ? '…' : '')
        : 'your photo post';

      (post.likes || []).forEach((like) => {
        if (like.userId === currentUser._id) return;
        items.push({
          id: `like-${post._id}-${like.userId}`,
          type: 'like',
          actor: like.username,
          postId: post._id,
          message: isFallbackDemo
            ? `liked ${post.user?.username || 'a'}'s post: "${snippet}"`
            : `liked your post: "${snippet}"`,
          createdAt: post.createdAt,
        });
      });

      (post.comments || []).forEach((comment, idx) => {
        if (comment.userId === currentUser._id) return;
        items.push({
          id: `comment-${post._id}-${comment.userId}-${idx}`,
          type: 'comment',
          actor: comment.username,
          postId: post._id,
          message: isFallbackDemo
            ? `commented on ${post.user?.username || 'a'}'s post: "${comment.text.slice(0, 36)}${comment.text.length > 36 ? '…' : ''}"`
            : `commented: "${comment.text.slice(0, 42)}${comment.text.length > 42 ? '…' : ''}"`,
          createdAt: comment.createdAt || post.createdAt,
        });
      });
    });

    return items
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20);
  }, [posts, currentUser]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readIds.has(n.id)).length,
    [notifications, readIds]
  );

  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const markAsRead = (id) => {
    if (!currentUser?._id) return;
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveReadSet(currentUser._id, next);
      return next;
    });
  };

  const markAllRead = () => {
    if (!currentUser?._id) return;
    const next = new Set(readIds);
    notifications.forEach((n) => next.add(n.id));
    setReadIds(next);
    saveReadSet(currentUser._id, next);
  };

  const handleItemClick = (notification) => {
    markAsRead(notification.id);
    onSelectPost?.(notification.postId);
    handleClose();
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          onClick={handleOpen}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          sx={{
            width: 38,
            height: 38,
            color: unreadCount > 0 ? brandTokens.purpleEnd : 'text.secondary',
            transition: 'background-color 0.2s ease',
            '&:hover': {
              bgcolor: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(168, 85, 247, 0.14)'
                  : 'rgba(124, 58, 237, 0.1)',
            },
          }}
        >
          <Badge
            badgeContent={unreadCount}
            max={99}
            color="error"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.65rem',
                fontWeight: 700,
                minWidth: 17,
                height: 17,
                px: 0.4,
              },
            }}
          >
            {unreadCount > 0 ? (
              <NotificationsActiveRoundedIcon sx={{ fontSize: 21 }} />
            ) : (
              <NotificationsOutlinedIcon sx={{ fontSize: 21 }} />
            )}
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: 1,
            width: { xs: 'calc(100vw - 24px)', sm: 360 },
            maxWidth: 380,
            maxHeight: 460,
            borderRadius: 4,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            backdropFilter: 'blur(18px)',
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(21, 26, 48, 0.96)'
                : 'rgba(255, 255, 255, 0.98)',
          },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, py: 1.5 }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="subtitle1" fontWeight={700}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Typography
                variant="caption"
                className="tabular-nums"
                sx={{
                  px: 0.9,
                  py: 0.15,
                  borderRadius: 99,
                  fontWeight: 700,
                  bgcolor: 'rgba(124, 58, 237, 0.18)',
                  color: brandTokens.purpleEnd,
                }}
              >
                {unreadCount} new
              </Typography>
            )}
          </Stack>
          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<DoneAllRoundedIcon sx={{ fontSize: 15 }} />}
              onClick={markAllRead}
              sx={{
                fontSize: '0.75rem',
                py: 0.4,
                px: 1,
                color: brandTokens.blue,
              }}
            >
              Mark all read
            </Button>
          )}
        </Stack>

        <Divider />

        {notifications.length === 0 ? (
          <Box sx={{ py: 5, px: 3, textAlign: 'center' }}>
            <NotificationsOutlinedIcon sx={{ fontSize: 34, color: 'text.secondary', mb: 1 }} />
            <Typography variant="body2" fontWeight={600}>
              No notifications yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Likes and comments on your posts will show up right here.
            </Typography>
          </Box>
        ) : (
          <List disablePadding sx={{ overflowY: 'auto', flex: 1 }}>
            {notifications.map((item, idx) => {
              const isUnread = !readIds.has(item.id);
              return (
                <Box key={item.id}>
                  <ListItemButton
                    onClick={() => handleItemClick(item)}
                    sx={{
                      px: 2,
                      py: 1.4,
                      alignItems: 'flex-start',
                      gap: 1.4,
                      bgcolor: isUnread
                        ? (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'rgba(124, 58, 237, 0.1)'
                              : 'rgba(124, 58, 237, 0.06)'
                        : 'transparent',
                      transition: 'background-color 0.2s ease',
                      '&:hover': {
                        bgcolor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.05)'
                            : 'rgba(15, 23, 42, 0.04)',
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative', flexShrink: 0, mt: 0.2 }}>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          background: getAvatarGradient(item.actor),
                        }}
                      >
                        {(item.actor || 'U').charAt(0).toUpperCase()}
                      </Avatar>
                      <Box
                        sx={{
                          position: 'absolute',
                          right: -3,
                          bottom: -3,
                          width: 17,
                          height: 17,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: item.type === 'like' ? brandTokens.rose : brandTokens.blue,
                          border: (theme) => `2px solid ${theme.palette.background.paper}`,
                        }}
                      >
                        {item.type === 'like' ? (
                          <FavoriteRoundedIcon sx={{ fontSize: 9, color: '#fff' }} />
                        ) : (
                          <ChatBubbleRoundedIcon sx={{ fontSize: 9, color: '#fff' }} />
                        )}
                      </Box>
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontSize: '0.82rem', lineHeight: 1.4 }}>
                        <Box component="span" sx={{ fontWeight: 700 }}>
                          {item.actor}
                        </Box>{' '}
                        {item.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3, display: 'block' }}>
                        {timeAgo(item.createdAt)}
                      </Typography>
                    </Box>

                    {isUnread && (
                      <Box
                        aria-label="Unread"
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: brandTokens.purpleEnd,
                          mt: 1.2,
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </ListItemButton>
                  {idx < notifications.length - 1 && <Divider component="li" />}
                </Box>
              );
            })}
          </List>
        )}
      </Popover>
    </>
  );
}

NotificationCenter.propTypes = {
  posts: PropTypes.array,
  currentUser: PropTypes.object,
  onSelectPost: PropTypes.func,
};
