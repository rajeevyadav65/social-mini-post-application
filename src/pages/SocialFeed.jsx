import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Fab,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/esm/AddRounded.js';
import RefreshRoundedIcon from '@mui/icons-material/esm/RefreshRounded.js';
import SearchRoundedIcon from '@mui/icons-material/esm/SearchRounded.js';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import ErrorOutlineRoundedIcon from '@mui/icons-material/esm/ErrorOutlineRounded.js';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { useDebounce } from '../hooks/useDebounce';
import { brandTokens } from '../theme/theme';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';
import SuggestedUsers from '../components/SuggestedUsers';
import SpotlightCard from '../components/SpotlightCard';
import PromoBanner from '../components/PromoBanner';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import ProfileDrawer from '../components/ProfileDrawer';

const FILTER_TABS = [
  { key: 'all', label: 'All Post' },
  { key: 'foryou', label: 'For You' },
  { key: 'liked', label: 'Most Liked' },
  { key: 'commented', label: 'Most Commented' },
];

export default function SocialFeed() {
  const { user, addPoints } = useAuth();
  const composerInputRef = useRef(null);
  const composerContainerRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 250);
  const [followedIds, setFollowedIds] = useState(() => new Set());
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [highlightedPostId, setHighlightedPostId] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const notify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const {
    posts,
    hasMore,
    loading,
    loadingMore,
    refreshing,
    error,
    loadMore,
    refresh,
    createPost,
    toggleLike,
    addComment,
    hidePost,
  } = usePosts({ user, onNotify: notify });

  const sentinelRef = useInfiniteScroll({
    hasMore: hasMore && !debouncedQuery.trim(),
    isLoading: loading || loadingMore,
    onLoadMore: loadMore,
  });

  const handleToggleFollow = useCallback(
    (handle, name) => {
      setFollowedIds((prev) => {
        const next = new Set(prev);
        if (next.has(handle)) {
          next.delete(handle);
          notify(`Unfollowed ${name}`, 'info');
        } else {
          next.add(handle);
          notify(`Now following ${name}`, 'success');
        }
        return next;
      });
    },
    [notify]
  );

  const handleCreatePost = useCallback(
    async (payload) => {
      const ok = await createPost(payload);
      if (ok) addPoints(10);
      return ok;
    },
    [createPost, addPoints]
  );

  const handleToggleLike = useCallback(
    (postId) => {
      toggleLike(postId);
    },
    [toggleLike]
  );

  const handleAddComment = useCallback(
    async (postId, text) => {
      const ok = await addComment(postId, text);
      if (ok) addPoints(5);
      return ok;
    },
    [addComment, addPoints]
  );

  const handleScrollToComposer = () => {
    composerContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => composerInputRef.current?.focus(), 320);
  };

  const handleSelectPost = useCallback((postId) => {
    setHighlightedPostId(postId);
    const el = document.getElementById(`post-${postId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => setHighlightedPostId(''), 2200);
  }, []);

  // Client-side search & TaskPlanet filter tabs applied cleanly over loaded posts
  const displayedPosts = useMemo(() => {
    let list = [...posts];
    const query = debouncedQuery.trim().toLowerCase();

    if (query) {
      list = list.filter(
        (p) =>
          (p.text || '').toLowerCase().includes(query) ||
          (p.user?.username || '').toLowerCase().includes(query)
      );
    }

    if (activeFilter === 'liked') {
      list.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else if (activeFilter === 'commented') {
      list.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
    } else if (activeFilter === 'foryou') {
      list.sort(
        (a, b) =>
          (b.likes?.length || 0) + (b.comments?.length || 0) * 2 -
          ((a.likes?.length || 0) + (a.comments?.length || 0) * 2)
      );
    }
    return list;
  }, [posts, debouncedQuery, activeFilter]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        pb: { xs: 10, lg: 6 },
        bgcolor: 'background.default',
      }}
    >
      <AppHeader
        title="Social"
        posts={posts}
        onOpenProfileDrawer={() => setProfileDrawerOpen(true)}
        onSelectPost={handleSelectPost}
        onNotify={notify}
      />

      {/* Responsive layout: centered max 480px on mobile/tablet, balanced 3-column on desktop */}
      <Box
        sx={{
          maxWidth: { xs: 480, md: 540, lg: 1120 },
          mx: 'auto',
          px: { xs: 1.5, sm: 2, lg: 3 },
          pt: 2,
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: '84px minmax(0, 1fr) 360px',
          },
          gap: { xs: 2, lg: 3 },
          alignItems: 'start',
        }}
      >
        {/* Desktop left slim navigation rail */}
        <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
          <BottomNav variant="rail" onNotify={notify} />
        </Box>

        {/* Main Social Feed column */}
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {/* Search + Refresh row matching TaskPlanet screenshot 2 */}
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              fullWidth
              size="small"
              placeholder="Search users, posts…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              inputProps={{ 'aria-label': 'Search users and posts' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <Button
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      sx={{ minWidth: 'auto', p: 0.3, color: 'text.secondary' }}
                    >
                      <CloseRoundedIcon fontSize="small" />
                    </Button>
                  </InputAdornment>
                ) : null,
                sx: { borderRadius: 99, fontSize: '0.88rem' },
              }}
            />

            <Tooltip title="Refresh feed">
              <Button
                variant="outlined"
                onClick={refresh}
                disabled={refreshing}
                aria-label="Refresh feed"
                startIcon={
                  refreshing ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <RefreshRoundedIcon sx={{ fontSize: 17 }} />
                  )
                }
                sx={{
                  borderRadius: 99,
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  px: 1.75,
                  py: 0.85,
                  fontSize: '0.8rem',
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: brandTokens.blue,
                    color: brandTokens.blue,
                  },
                }}
              >
                Refresh
              </Button>
            </Tooltip>
          </Stack>

          {/* Mobile / tablet discovery cards (moved to right rail on desktop lg+) */}
          <Box sx={{ display: { xs: 'block', lg: 'none' } }}>
            <Stack spacing={2}>
              <SuggestedUsers followedIds={followedIds} onToggleFollow={handleToggleFollow} />
              <SpotlightCard onNotify={notify} />
              <PromoBanner onNotify={notify} />
            </Stack>
          </Box>

          {/* Create Post Composer */}
          <Box ref={composerContainerRef} sx={{ scrollMarginTop: 76 }}>
            <CreatePost
              ref={composerInputRef}
              onSubmit={handleCreatePost}
              onNotify={notify}
            />
          </Box>

          {/* Filter pills echoing TaskPlanet screenshot 1 & 2 */}
          <Box
            className="no-scrollbar"
            sx={{
              display: 'flex',
              gap: 1,
              overflowX: 'auto',
              pb: 0.25,
            }}
          >
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <Button
                  key={tab.key}
                  size="small"
                  onClick={() => setActiveFilter(tab.key)}
                  sx={{
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    borderRadius: 99,
                    px: 2,
                    py: 0.65,
                    fontSize: '0.82rem',
                    fontWeight: active ? 700 : 600,
                    color: active ? brandTokens.blue : 'text.secondary',
                    bgcolor: active
                      ? 'rgba(30, 136, 255, 0.14)'
                      : (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.04)'
                            : 'rgba(15, 23, 42, 0.04)',
                    border: `1px solid ${active ? brandTokens.blue : 'transparent'}`,
                    '&:hover': {
                      bgcolor: 'rgba(30, 136, 255, 0.12)',
                      color: brandTokens.blue,
                    },
                  }}
                >
                  {tab.label}
                </Button>
              );
            })}
          </Box>

          {/* Error state */}
          {error && !loading && (
            <Paper
              sx={{
                p: 3,
                textAlign: 'center',
                borderColor: 'rgba(239, 68, 68, 0.35)',
              }}
            >
              <ErrorOutlineRoundedIcon sx={{ fontSize: 34, color: '#EF4444', mb: 1 }} />
              <Typography variant="subtitle2" fontWeight={700} mb={0.5}>
                Could not load the feed
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                {error}
              </Typography>
              <Button variant="contained" onClick={refresh} sx={{ background: brandTokens.purpleGradient }}>
                Try Again
              </Button>
            </Paper>
          )}

          {/* Initial loading skeletons */}
          {loading ? (
            <Stack spacing={2}>
              <PostSkeleton />
              <PostSkeleton />
              <PostSkeleton />
            </Stack>
          ) : displayedPosts.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
                {debouncedQuery.trim() ? 'No matching posts found' : 'No posts yet'}
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                {debouncedQuery.trim()
                  ? `We could not find any posts matching "${debouncedQuery.trim()}".`
                  : 'Be the first to share an update with the TaskPlanet community.'}
              </Typography>
              {debouncedQuery.trim() ? (
                <Button variant="outlined" onClick={() => setSearchQuery('')}>
                  Clear Search
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleScrollToComposer}
                  sx={{ background: brandTokens.purpleGradient }}
                >
                  Create First Post
                </Button>
              )}
            </Paper>
          ) : (
            <Stack spacing={2}>
              {displayedPosts.map((post) => {
                const handle = `@${(post.user?.username || 'member')
                  .toLowerCase()
                  .replace(/[^a-z0-9]/g, '')
                  .slice(0, 14)}`;
                return (
                  <PostCard
                    key={post._id}
                    post={post}
                    currentUser={user}
                    isFollowing={followedIds.has(handle)}
                    onToggleFollow={handleToggleFollow}
                    onToggleLike={handleToggleLike}
                    onAddComment={handleAddComment}
                    onHidePost={hidePost}
                    onNotify={notify}
                    highlighted={highlightedPostId === post._id}
                  />
                );
              })}

              {/* Infinite scroll sentinel & loader */}
              {loadingMore && (
                <Stack spacing={2}>
                  <PostSkeleton />
                  <PostSkeleton />
                </Stack>
              )}

              {hasMore && !debouncedQuery.trim() && (
                <Box ref={sentinelRef} sx={{ height: 24 }} aria-hidden="true" />
              )}

              {!hasMore && !debouncedQuery.trim() && (
                <Box sx={{ py: 3, textAlign: 'center' }}>
                  <Typography variant="body2" fontWeight={700} color="text.secondary">
                    You&apos;re all caught up 🎉
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Check back later for fresh updates from the community.
                  </Typography>
                </Box>
              )}
            </Stack>
          )}
        </Stack>

        {/* Desktop sticky right discovery panel */}
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', lg: 'flex' },
            flexDirection: 'column',
            gap: 2,
            position: 'sticky',
            top: 76,
          }}
        >
          <SuggestedUsers followedIds={followedIds} onToggleFollow={handleToggleFollow} />
          <SpotlightCard onNotify={notify} />
          <PromoBanner onNotify={notify} />
        </Box>
      </Box>

      {/* Floating + button scrolling to and focusing composer */}
      <Tooltip title="Create a new post" placement="left">
        <Fab
          aria-label="Create post"
          onClick={handleScrollToComposer}
          sx={{
            position: 'fixed',
            right: { xs: 16, sm: 24 },
            bottom: { xs: 78, lg: 28 },
            zIndex: 90,
            color: '#fff',
            background: brandTokens.blueGradient,
            boxShadow: '0 8px 24px rgba(30, 136, 255, 0.42)',
            '&:hover': {
              filter: 'brightness(1.08)',
              transform: 'scale(1.05)',
            },
            transition: 'transform 0.18s ease, filter 0.18s ease',
          }}
        >
          <AddRoundedIcon sx={{ fontSize: 28 }} />
        </Fab>
      </Tooltip>

      {/* Mobile bottom nav */}
      <BottomNav variant="mobile" onNotify={notify} />

      {/* Slide-out Profile Drawer */}
      <ProfileDrawer
        open={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        posts={posts}
        onNotify={notify}
      />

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
