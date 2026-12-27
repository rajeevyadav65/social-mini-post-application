import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/esm/SendRounded.js';
import { AnimatePresence, motion } from 'framer-motion';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { timeAgo } from '../utils/timeAgo';

/**
 * Embedded comments section showing the latest 2 comments by default,
 * with an animated "View all N comments" toggle and Enter-to-submit input.
 */
export default function CommentSection({
  comments = [],
  currentUser,
  expanded,
  onToggleExpand,
  onSubmitComment,
  inputRef,
}) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visibleComments = expanded ? comments : comments.slice(-2);
  const hiddenCount = Math.max(0, comments.length - 2);

  const handleSend = async (e) => {
    e?.preventDefault();
    const clean = text.trim();
    if (!clean || submitting) return;

    setSubmitting(true);
    setText('');
    const ok = await onSubmitComment(clean);
    if (!ok) setText(clean);
    setSubmitting(false);
  };

  return (
    <Box
      sx={{
        pt: 1.25,
        mt: 1,
        borderTop: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      {hiddenCount > 0 && (
        <Button
          size="small"
          onClick={onToggleExpand}
          sx={{
            p: 0,
            mb: 1,
            minWidth: 'auto',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: 'text.secondary',
            '&:hover': { color: brandTokens.purpleEnd, bgcolor: 'transparent' },
          }}
        >
          {expanded ? 'Hide earlier comments' : `View all ${comments.length} comments`}
        </Button>
      )}

      <Stack spacing={1.1} mb={comments.length > 0 ? 1.5 : 0}>
        <AnimatePresence initial={false}>
          {visibleComments.map((comment, idx) => (
            <motion.div
              key={`${comment.userId}-${comment.createdAt}-${idx}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: comment._optimistic ? 0.65 : 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <Stack direction="row" spacing={1.1} alignItems="flex-start">
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: getAvatarGradient(comment.username || 'User'),
                    mt: 0.25,
                    flexShrink: 0,
                  }}
                >
                  {(comment.username || 'U').charAt(0).toUpperCase()}
                </Avatar>
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    px: 1.35,
                    py: 0.85,
                    borderRadius: 3,
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.045)'
                        : 'rgba(15, 23, 42, 0.045)',
                  }}
                >
                  <Stack direction="row" alignItems="baseline" spacing={0.8} flexWrap="wrap">
                    <Typography variant="caption" fontWeight={700} sx={{ fontSize: '0.8rem' }}>
                      {comment.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      {timeAgo(comment.createdAt)}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body2"
                    sx={{ fontSize: '0.84rem', wordBreak: 'break-word', mt: 0.15 }}
                  >
                    {comment.text}
                  </Typography>
                </Box>
              </Stack>
            </motion.div>
          ))}
        </AnimatePresence>
      </Stack>

      {/* Comment composer */}
      <Box component="form" onSubmit={handleSend} sx={{ mt: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Avatar
            sx={{
              width: 30,
              height: 30,
              fontSize: '0.76rem',
              fontWeight: 700,
              background: getAvatarGradient(currentUser?.username || 'You'),
              flexShrink: 0,
            }}
          >
            {(currentUser?.username || 'Y').charAt(0).toUpperCase()}
          </Avatar>

          <TextField
            inputRef={inputRef}
            size="small"
            fullWidth
            placeholder="Write a comment…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            inputProps={{ 'aria-label': 'Write a comment', maxLength: 500 }}
            InputProps={{
              sx: {
                borderRadius: 99,
                fontSize: '0.84rem',
                pr: 0.6,
              },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    type="submit"
                    size="small"
                    disabled={!text.trim() || submitting}
                    aria-label="Send comment"
                    sx={{
                      color: text.trim() ? brandTokens.purpleEnd : 'text.disabled',
                      '&:hover': { bgcolor: 'rgba(168, 85, 247, 0.12)' },
                    }}
                  >
                    <SendRoundedIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Stack>
      </Box>
    </Box>
  );
}

CommentSection.propTypes = {
  comments: PropTypes.array,
  currentUser: PropTypes.object,
  expanded: PropTypes.bool,
  onToggleExpand: PropTypes.func.isRequired,
  onSubmitComment: PropTypes.func.isRequired,
  inputRef: PropTypes.object,
};
