import { useCallback, useEffect, useRef, useState } from 'react';
import { extractErrorMessage, postService } from '../services/api';

const PAGE_LIMIT = 10;

/**
 * Manages paginated social posts with optimistic create, like, and comment updates.
 * Automatically reconciles server responses and rolls back local state on error.
 */
export function usePosts({ user, onNotify }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchPage = useCallback(
    async (pageNum = 1, { replace = false, isRefresh = false } = {}) => {
      if (isRefresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      setError('');

      try {
        const data = await postService.getPosts({ page: pageNum, limit: PAGE_LIMIT });
        if (!mountedRef.current) return;

        const incoming = Array.isArray(data?.posts) ? data.posts : [];
        setPosts((prev) => {
          if (replace || pageNum === 1) return incoming;
          // Deduplicate in case new posts shifted pagination offsets
          const existingIds = new Set(prev.map((p) => p._id));
          return [...prev, ...incoming.filter((p) => !existingIds.has(p._id))];
        });
        setPage(data?.page || pageNum);
        setHasMore(Boolean(data?.hasMore));
      } catch (err) {
        if (!mountedRef.current) return;
        const msg = extractErrorMessage(err, 'Unable to load posts right now.');
        setError(msg);
        onNotify?.(msg, 'error');
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [onNotify]
  );

  useEffect(() => {
    fetchPage(1, { replace: true });
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    fetchPage(page + 1);
  }, [fetchPage, hasMore, loading, loadingMore, page]);

  const refresh = useCallback(() => {
    fetchPage(1, { replace: true, isRefresh: true });
  }, [fetchPage]);

  /**
   * Optimistic post creation: prepends a temporary card immediately,
   * then swaps in the persisted server post (or rolls back on failure).
   */
  const createPost = useCallback(
    async ({ text = '', imageFile = null, previewUrl = '' }) => {
      if (!user) return false;
      const tempId = `temp-${Date.now()}`;
      const optimisticPost = {
        _id: tempId,
        user: { _id: user._id, username: user.username },
        text: text.trim(),
        imageUrl: previewUrl || '',
        likes: [],
        comments: [],
        createdAt: new Date().toISOString(),
        _optimistic: true,
      };

      setPosts((prev) => [optimisticPost, ...prev]);

      try {
        const savedPost = await postService.createPost({ text: text.trim(), imageFile });
        setPosts((prev) => prev.map((p) => (p._id === tempId ? savedPost : p)));
        return true;
      } catch (err) {
        // Roll back the optimistic insert if the request fails
        setPosts((prev) => prev.filter((p) => p._id !== tempId));
        onNotify?.(extractErrorMessage(err, 'Failed to publish post.'), 'error');
        return false;
      }
    },
    [user, onNotify]
  );

  /**
   * Optimistic like toggle: flips the heart and count instantly,
   * reconciles with server payload, and restores snapshot on failure.
   */
  const toggleLike = useCallback(
    async (postId) => {
      if (!user || !postId || String(postId).startsWith('temp-')) return;

      let snapshot = null;
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          snapshot = post;
          const alreadyLiked = post.likes.some((l) => l.userId === user._id);
          const nextLikes = alreadyLiked
            ? post.likes.filter((l) => l.userId !== user._id)
            : [...post.likes, { userId: user._id, username: user.username }];
          return { ...post, likes: nextLikes };
        })
      );

      try {
        const updatedPost = await postService.toggleLike(postId);
        if (updatedPost && updatedPost._id) {
          setPosts((prev) => prev.map((p) => (p._id === postId ? updatedPost : p)));
        }
      } catch (err) {
        if (snapshot) {
          setPosts((prev) => prev.map((p) => (p._id === postId ? snapshot : p)));
        }
        onNotify?.(extractErrorMessage(err, 'Could not update like.'), 'error');
      }
    },
    [user, onNotify]
  );

  /**
   * Optimistic comment submission: appends comment immediately,
   * reconciles with server response, and rolls back if posting fails.
   */
  const addComment = useCallback(
    async (postId, text) => {
      const cleanText = (text || '').trim();
      if (!user || !cleanText || String(postId).startsWith('temp-')) return false;

      const optimisticComment = {
        userId: user._id,
        username: user.username,
        text: cleanText,
        createdAt: new Date().toISOString(),
        _optimistic: true,
      };

      let snapshot = null;
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          snapshot = post;
          return { ...post, comments: [...post.comments, optimisticComment] };
        })
      );

      try {
        const updatedPost = await postService.addComment(postId, cleanText);
        if (updatedPost && updatedPost._id) {
          setPosts((prev) => prev.map((p) => (p._id === postId ? updatedPost : p)));
        }
        return true;
      } catch (err) {
        if (snapshot) {
          setPosts((prev) => prev.map((p) => (p._id === postId ? snapshot : p)));
        }
        onNotify?.(extractErrorMessage(err, 'Could not post comment.'), 'error');
        return false;
      }
    },
    [user, onNotify]
  );

  const hidePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  }, []);

  return {
    posts,
    page,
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
  };
}
