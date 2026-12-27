import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  ListItemButton,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/esm/SearchRounded.js';
import SendRoundedIcon from '@mui/icons-material/esm/SendRounded.js';
import ArrowBackRoundedIcon from '@mui/icons-material/esm/ArrowBackRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import StarBorderRoundedIcon from '@mui/icons-material/esm/StarBorderRounded.js';
import MarkChatUnreadRoundedIcon from '@mui/icons-material/esm/MarkChatUnreadRounded.js';
import ForumRoundedIcon from '@mui/icons-material/esm/ForumRounded.js';
import SupportAgentRoundedIcon from '@mui/icons-material/esm/SupportAgentRounded.js';
import VerifiedRoundedIcon from '@mui/icons-material/esm/VerifiedRounded.js';
import CheckCircleRoundedIcon from '@mui/icons-material/esm/CheckCircleRounded.js';
import { INITIAL_CHAT_THREADS } from '../data/communityData';
import { useDebounce } from '../hooks/useDebounce';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';

const CHAT_STORAGE_KEY = 'tp_chat_threads_v1';
const QUICK_REPLIES = ['Thanks for the tip!', 'What task pays best today?', 'Happy to connect!'];

const AUTO_REPLIES = [
  'Great hearing from you! I usually knock out the daily check-in and quick quiz first.',
  'Totally agree — consistency makes climbing the leaderboard way easier.',
  'Nice! Feel free to drop a link to your latest Social post too.',
];

function loadThreads() {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage error
  }
  return INITIAL_CHAT_THREADS;
}

function saveThreads(threads) {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(threads));
  } catch {
    // Ignore storage error
  }
}

function currentTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/**
 * Real-time-style Community Chat messenger inspired by TaskPlanet's Chat tab.
 * Features split-pane desktop layout, request Accept/Decline flow, unread tracking,
 * favourites filter, icebreaker chips, and simulated friendly replies persisted locally.
 */
export default function Chat() {
  const [searchParams] = useSearchParams();
  const messagesEndRef = useRef(null);

  const [threads, setThreads] = useState(() => loadThreads());
  const [activeId, setActiveId] = useState(() => {
    const target = searchParams.get('user');
    return target || 'akiiki';
  });
  const [mobileShowThread, setMobileShowThread] = useState(() => Boolean(searchParams.get('user')));
  const [filterTab, setFilterTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 200);
  const [draft, setDraft] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const notify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  useEffect(() => {
    const target = searchParams.get('user');
    if (target && threads.some((t) => t.id === target)) {
      setActiveId(target);
      setMobileShowThread(true);
    }
  }, [searchParams, threads]);

  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) || threads[0],
    [threads, activeId]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages?.length, activeId]);

  const unreadTotal = useMemo(
    () => threads.reduce((sum, t) => sum + (t.unread || 0), 0),
    [threads]
  );

  const filteredThreads = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (filterTab === 'accepted' && t.status !== 'accepted') return false;
      if (filterTab === 'unread' && !(t.unread > 0)) return false;
      if (filterTab === 'favourites' && !t.favourite) return false;
      if (filterTab === 'support' && t.category !== 'support') return false;
      if (q) {
        return (
          t.name.toLowerCase().includes(q) ||
          t.handle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [threads, filterTab, debouncedQuery]);

  const openThread = (id) => {
    setActiveId(id);
    setMobileShowThread(true);
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t))
    );
  };

  const handleAcceptRequest = (id) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'accepted', unread: 0 } : t))
    );
    notify('Chat request accepted!', 'success');
  };

  const handleToggleFav = (id) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, favourite: !t.favourite } : t))
    );
  };

  const sendMessage = (textOverride) => {
    const text = (textOverride ?? draft).trim();
    if (!text || !activeThread) return;

    const targetId = activeThread.id;
    const msg = {
      id: `m-${Date.now()}`,
      from: 'me',
      text,
      time: currentTimeLabel(),
    };

    setDraft('');
    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? {
              ...t,
              status: 'accepted',
              unread: 0,
              lastActive: msg.time,
              messages: [...t.messages, msg],
            }
          : t
      )
    );

    // Friendly simulated reply so conversations feel interactive
    setTimeout(() => {
      const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? {
                ...t,
                lastActive: currentTimeLabel(),
                messages: [
                  ...t.messages,
                  {
                    id: `m-r-${Date.now()}`,
                    from: 'them',
                    text: reply,
                    time: currentTimeLabel(),
                  },
                ],
              }
            : t
        )
      );
    }, 1000);
  };

  return (
    <Box sx={{ minHeight: '100vh', pb: { xs: 9, lg: 4 }, bgcolor: 'background.default' }}>
      <AppHeader title="Chat" onNotify={notify} />

      <Box
        sx={{
          maxWidth: { xs: 480, md: 920, lg: 1180 },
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

        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {/* Quick stat tiles */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 1.25,
            }}
          >
            <Paper
              onClick={() => setFilterTab('unread')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setFilterTab('unread')}
              sx={{
                p: 1.5,
                cursor: 'pointer',
                borderColor: filterTab === 'unread' ? brandTokens.rose : (theme) => theme.palette.divider,
              }}
            >
              <Badge badgeContent={unreadTotal} color="error">
                <MarkChatUnreadRoundedIcon sx={{ color: brandTokens.rose, fontSize: 22 }} />
              </Badge>
              <Typography variant="subtitle2" fontWeight={800} mt={0.75}>
                Unread
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {unreadTotal} waiting
              </Typography>
            </Paper>

            <Paper
              onClick={() => setFilterTab('all')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setFilterTab('all')}
              sx={{
                p: 1.5,
                cursor: 'pointer',
                borderColor: filterTab === 'all' ? brandTokens.green : (theme) => theme.palette.divider,
              }}
            >
              <ForumRoundedIcon sx={{ color: brandTokens.green, fontSize: 22 }} />
              <Typography variant="subtitle2" fontWeight={800} mt={0.75}>
                Your Chats
              </Typography>
              <Typography variant="caption" color="text.secondary" className="tabular-nums">
                {threads.length} threads
              </Typography>
            </Paper>

            <Paper
              onClick={() => {
                setFilterTab('support');
                openThread('support');
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openThread('support')}
              sx={{
                p: 1.5,
                cursor: 'pointer',
                borderColor: filterTab === 'support' ? brandTokens.purpleEnd : (theme) => theme.palette.divider,
              }}
            >
              <SupportAgentRoundedIcon sx={{ color: brandTokens.purpleEnd, fontSize: 22 }} />
              <Typography variant="subtitle2" fontWeight={800} mt={0.75}>
                Support
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Need help?
              </Typography>
            </Paper>
          </Box>

          {/* Split-pane Messenger Card */}
          <Paper
            sx={{
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '330px minmax(0, 1fr)' },
              minHeight: { xs: 520, md: 580 },
              maxHeight: { md: 640 },
            }}
          >
            {/* Left Thread List */}
            <Box
              sx={{
                display: { xs: mobileShowThread ? 'none' : 'flex', md: 'flex' },
                flexDirection: 'column',
                borderRight: { md: (theme) => `1px solid ${theme.palette.divider}` },
                minHeight: 0,
              }}
            >
              <Box sx={{ p: 1.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by name or @handle…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 99, fontSize: '0.84rem' },
                  }}
                />

                <Box className="no-scrollbar" sx={{ display: 'flex', gap: 0.75, overflowX: 'auto', mt: 1.2 }}>
                  {[
                    { key: 'all', label: 'All' },
                    { key: 'accepted', label: 'Accepted' },
                    { key: 'unread', label: `Unread (${unreadTotal})` },
                    { key: 'favourites', label: 'Favourites' },
                  ].map((tab) => {
                    const active = filterTab === tab.key;
                    return (
                      <Button
                        key={tab.key}
                        size="small"
                        onClick={() => setFilterTab(tab.key)}
                        sx={{
                          flexShrink: 0,
                          whiteSpace: 'nowrap',
                          borderRadius: 99,
                          px: 1.4,
                          py: 0.3,
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: active ? '#0B0F1E' : 'text.secondary',
                          bgcolor: active ? '#F1F5F9' : 'transparent',
                          border: (theme) =>
                            `1px solid ${active ? 'transparent' : theme.palette.divider}`,
                        }}
                      >
                        {tab.label}
                      </Button>
                    );
                  })}
                </Box>
              </Box>

              <Divider />

              <Box sx={{ flex: 1, overflowY: 'auto' }}>
                {filteredThreads.length === 0 ? (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No conversations match this filter.
                    </Typography>
                  </Box>
                ) : (
                  filteredThreads.map((thread) => {
                    const lastMsg = thread.messages[thread.messages.length - 1];
                    const selected = thread.id === activeThread?.id;
                    return (
                      <ListItemButton
                        key={thread.id}
                        selected={selected}
                        onClick={() => openThread(thread.id)}
                        sx={{
                          px: 1.75,
                          py: 1.35,
                          gap: 1.3,
                          alignItems: 'center',
                          borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                          '&.Mui-selected': {
                            bgcolor: 'rgba(30, 136, 255, 0.1)',
                          },
                        }}
                      >
                        <Badge
                          variant="dot"
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          color="success"
                          invisible={!thread.online}
                        >
                          <Avatar
                            src={thread.avatar || undefined}
                            alt={thread.name}
                            imgProps={{
                              style: thread.cropScale ? { transform: 'scale(1.12)' } : undefined,
                            }}
                            sx={{
                              width: 44,
                              height: 44,
                              fontWeight: 700,
                              background: getAvatarGradient(thread.name),
                            }}
                          >
                            {thread.name.charAt(0)}
                          </Avatar>
                        </Badge>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Stack direction="row" spacing={0.4} alignItems="center" sx={{ minWidth: 0 }}>
                              <Typography variant="subtitle2" fontWeight={700} noWrap>
                                {thread.name}
                              </Typography>
                              {thread.isOfficial && (
                                <VerifiedRoundedIcon sx={{ fontSize: 14, color: brandTokens.gold, flexShrink: 0 }} />
                              )}
                            </Stack>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', flexShrink: 0 }}>
                              {thread.lastActive}
                            </Typography>
                          </Stack>

                          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={0.75}>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {lastMsg?.text || 'Start a conversation'}
                            </Typography>
                            {thread.status === 'request' ? (
                              <Typography
                                variant="caption"
                                sx={{
                                  flexShrink: 0,
                                  px: 0.75,
                                  py: 0.1,
                                  borderRadius: 1,
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  color: brandTokens.green,
                                  border: `1px solid ${brandTokens.green}`,
                                }}
                              >
                                New
                              </Typography>
                            ) : thread.unread > 0 ? (
                              <Box
                                sx={{
                                  minWidth: 18,
                                  height: 18,
                                  px: 0.5,
                                  borderRadius: 99,
                                  bgcolor: brandTokens.blue,
                                  color: '#fff',
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {thread.unread}
                              </Box>
                            ) : null}
                          </Stack>
                        </Box>
                      </ListItemButton>
                    );
                  })
                )}
              </Box>
            </Box>

            {/* Right Active Conversation Pane */}
            <Box
              sx={{
                display: { xs: mobileShowThread ? 'flex' : 'none', md: 'flex' },
                flexDirection: 'column',
                minHeight: 0,
                height: { xs: 520, md: '100%' },
              }}
            >
              {activeThread ? (
                <>
                  {/* Conversation header */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ px: 2, py: 1.4, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
                  >
                    <Stack direction="row" spacing={1.2} alignItems="center" sx={{ minWidth: 0 }}>
                      <IconButton
                        size="small"
                        onClick={() => setMobileShowThread(false)}
                        aria-label="Back to chat list"
                        sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                      >
                        <ArrowBackRoundedIcon fontSize="small" />
                      </IconButton>
                      <Avatar
                        src={activeThread.avatar || undefined}
                        alt={activeThread.name}
                        imgProps={{
                          style: activeThread.cropScale ? { transform: 'scale(1.12)' } : undefined,
                        }}
                        sx={{
                          width: 38,
                          height: 38,
                          fontWeight: 700,
                          background: getAvatarGradient(activeThread.name),
                        }}
                      >
                        {activeThread.name.charAt(0)}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Typography variant="subtitle2" fontWeight={800} noWrap>
                            {activeThread.name}
                          </Typography>
                          {activeThread.isOfficial && (
                            <VerifiedRoundedIcon sx={{ fontSize: 15, color: brandTokens.gold }} />
                          )}
                        </Stack>
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                          {activeThread.handle} · Lv {activeThread.level} {activeThread.tier}
                        </Typography>
                      </Box>
                    </Stack>

                    <IconButton
                      size="small"
                      aria-label={activeThread.favourite ? 'Remove from favourites' : 'Add to favourites'}
                      onClick={() => handleToggleFav(activeThread.id)}
                      sx={{ color: activeThread.favourite ? brandTokens.gold : 'text.secondary' }}
                    >
                      {activeThread.favourite ? <StarRoundedIcon /> : <StarBorderRoundedIcon />}
                    </IconButton>
                  </Stack>

                  {/* Pending Request banner */}
                  {activeThread.status === 'request' && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1}
                      sx={{
                        px: 2,
                        py: 1.1,
                        bgcolor: 'rgba(34, 197, 94, 0.1)',
                        borderBottom: '1px solid rgba(34, 197, 94, 0.28)',
                      }}
                    >
                      <Typography variant="caption" fontWeight={700} sx={{ color: brandTokens.green }}>
                        New chat request from {activeThread.name}
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<CheckCircleRoundedIcon sx={{ fontSize: 15 }} />}
                        onClick={() => handleAcceptRequest(activeThread.id)}
                        sx={{
                          borderRadius: 99,
                          py: 0.35,
                          px: 1.5,
                          fontSize: '0.72rem',
                          bgcolor: brandTokens.green,
                          color: '#052E16',
                          fontWeight: 800,
                          '&:hover': { bgcolor: '#16A34A' },
                        }}
                      >
                        Accept
                      </Button>
                    </Stack>
                  )}

                  {/* Messages list */}
                  <Stack spacing={1.3} sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
                    {activeThread.messages.map((msg) => {
                      const isMe = msg.from === 'me';
                      return (
                        <Box
                          key={msg.id}
                          sx={{
                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '78%',
                          }}
                        >
                          <Box
                            sx={{
                              px: 1.75,
                              py: 1.1,
                              borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                              color: isMe ? '#FFFFFF' : 'text.primary',
                              background: isMe
                                ? brandTokens.purpleGradient
                                : (theme) =>
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(255,255,255,0.07)'
                                      : 'rgba(15,23,42,0.06)',
                            }}
                          >
                            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                              {msg.text}
                            </Typography>
                          </Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: 'block',
                              mt: 0.3,
                              fontSize: '0.68rem',
                              textAlign: isMe ? 'right' : 'left',
                            }}
                          >
                            {msg.time}
                          </Typography>
                        </Box>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </Stack>

                  {/* Quick icebreakers */}
                  <Box
                    className="no-scrollbar"
                    sx={{
                      px: 2,
                      py: 0.75,
                      display: 'flex',
                      gap: 0.75,
                      overflowX: 'auto',
                      borderTop: (theme) => `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    {QUICK_REPLIES.map((chip) => (
                      <Button
                        key={chip}
                        size="small"
                        variant="outlined"
                        onClick={() => sendMessage(chip)}
                        sx={{
                          flexShrink: 0,
                          whiteSpace: 'nowrap',
                          borderRadius: 99,
                          py: 0.25,
                          px: 1.3,
                          fontSize: '0.72rem',
                          borderColor: 'divider',
                          color: 'text.secondary',
                          '&:hover': {
                            borderColor: brandTokens.purpleEnd,
                            color: brandTokens.purpleEnd,
                          },
                        }}
                      >
                        {chip}
                      </Button>
                    ))}
                  </Box>

                  {/* Input bar */}
                  <Box
                    component="form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage();
                    }}
                    sx={{ p: 1.5, pt: 0.75 }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      placeholder={`Message ${activeThread.name.split(' ')[0]}…`}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      InputProps={{
                        sx: { borderRadius: 99, pr: 0.6 },
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              type="submit"
                              size="small"
                              disabled={!draft.trim()}
                              aria-label="Send message"
                              sx={{
                                color: draft.trim() ? '#fff' : 'text.disabled',
                                background: draft.trim() ? brandTokens.purpleGradient : 'transparent',
                                width: 32,
                                height: 32,
                              }}
                            >
                              <SendRoundedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>
                </>
              ) : (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
                  <Typography color="text.secondary">Select a conversation to begin chatting.</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Stack>
      </Box>

      <BottomNav variant="mobile" />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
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
