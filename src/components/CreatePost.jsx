import { forwardRef, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Button,
  IconButton,
  Paper,
  Popover,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import PhotoCameraOutlinedIcon from '@mui/icons-material/esm/PhotoCameraOutlined.js';
import SentimentSatisfiedAltOutlinedIcon from '@mui/icons-material/esm/SentimentSatisfiedAltOutlined.js';
import SendRoundedIcon from '@mui/icons-material/esm/SendRounded.js';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import StarRoundedIcon from '@mui/icons-material/esm/StarRounded.js';
import { useAuth } from '../context/AuthContext';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { validateImageFile } from '../utils/validators';

const QUICK_EMOJIS = ['😊', '🚀', '🔥', '👏', '💡', '🎉', '❤️', '🙌', '✨', '👍', '☕', '🌟'];

/**
 * Post composer card mirroring TaskPlanet's Create Post module.
 * Supports text-only, image-only, or combined posts with client-side validation.
 */
const CreatePost = forwardRef(function CreatePost({ onSubmit, onNotify }, inputRef) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [fileError, setFileError] = useState('');

  const canPost = (text.trim().length > 0 || Boolean(imageFile)) && !submitting;

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setFileError(validationError);
      onNotify?.(validationError, 'error');
      e.target.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFileError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!canPost) return;

    setSubmitting(true);
    const localPreview = previewUrl;
    const savedText = text;
    const savedFile = imageFile;

    // Clear composer right away for instant optimistic UX
    setText('');
    setImageFile(null);
    setPreviewUrl('');
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';

    const ok = await onSubmit({
      text: savedText,
      imageFile: savedFile,
      previewUrl: localPreview,
    });

    if (ok) {
      onNotify?.('Post published! +10 pts earned', 'success');
    } else {
      // Restore draft if API call failed
      setText(savedText);
      setImageFile(savedFile);
      setPreviewUrl(localPreview);
    }
    setSubmitting(false);
  };

  const handleEmojiClick = (emoji) => {
    setText((prev) => `${prev}${emoji}`);
    setEmojiAnchor(null);
  };

  return (
    <Paper component="form" onSubmit={handlePublish} sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.25}>
        <Typography variant="subtitle1" fontWeight={800}>
          Create Post
        </Typography>
        <Stack direction="row" spacing={0.6} alignItems="center">
          <StarRoundedIcon sx={{ fontSize: 15, color: brandTokens.gold }} />
          <Typography variant="caption" sx={{ color: brandTokens.amber, fontWeight: 700 }}>
            First post of the day gets +100 pts
          </Typography>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Avatar
          sx={{
            width: 40,
            height: 40,
            fontSize: '0.95rem',
            fontWeight: 700,
            background: getAvatarGradient(user?.username || 'User'),
            mt: 0.4,
            flexShrink: 0,
          }}
        >
          {(user?.username || 'U').charAt(0).toUpperCase()}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            inputRef={inputRef}
            placeholder="What's on your mind?"
            multiline
            minRows={2}
            maxRows={6}
            fullWidth
            variant="standard"
            value={text}
            onChange={(e) => setText(e.target.value)}
            inputProps={{ 'aria-label': "What's on your mind?", maxLength: 1000 }}
            InputProps={{
              disableUnderline: true,
              sx: {
                fontSize: '0.96rem',
                lineHeight: 1.5,
                py: 0.5,
              },
            }}
          />

          {/* Image preview */}
          {previewUrl && (
            <Box
              sx={{
                position: 'relative',
                mt: 1.25,
                borderRadius: 3,
                overflow: 'hidden',
                border: (theme) => `1px solid ${theme.palette.divider}`,
                maxHeight: 280,
              }}
            >
              <Box
                component="img"
                src={previewUrl}
                alt="Selected upload preview"
                sx={{
                  width: '100%',
                  maxHeight: 280,
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              <IconButton
                size="small"
                aria-label="Remove selected image"
                onClick={clearImage}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'rgba(11, 15, 30, 0.78)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(11, 15, 30, 0.94)' },
                }}
              >
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {fileError && (
            <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.75 }}>
              {fileError}
            </Typography>
          )}
        </Box>
      </Stack>

      <Box
        sx={{
          mt: 1.5,
          pt: 1.25,
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        <Stack direction="row" spacing={0.5} alignItems="center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={handleFileChange}
          />
          <Tooltip title="Upload image (max 5 MB)">
            <IconButton
              aria-label="Upload image"
              onClick={() => fileInputRef.current?.click()}
              sx={{ color: brandTokens.blue }}
            >
              <PhotoCameraOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Add emoji">
            <IconButton
              aria-label="Add emoji"
              onClick={(e) => setEmojiAnchor(e.currentTarget)}
              sx={{ color: brandTokens.blue }}
            >
              <SentimentSatisfiedAltOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5, display: { xs: 'none', sm: 'inline' } }}>
            Max 5 MB · JPG, PNG, WebP
          </Typography>
        </Stack>

        <Button
          type="submit"
          disabled={!canPost}
          endIcon={<SendRoundedIcon sx={{ fontSize: 16 }} />}
          sx={{
            borderRadius: 99,
            px: 2.5,
            py: 0.85,
            fontSize: '0.88rem',
            fontWeight: 700,
            color: '#fff',
            background: brandTokens.purpleGradient,
            boxShadow: canPost ? '0 6px 18px rgba(124, 58, 237, 0.35)' : 'none',
            transition: 'all 0.2s ease',
            '&:hover': {
              background: brandTokens.purpleGradient,
              filter: 'brightness(1.08)',
            },
            '&.Mui-disabled': {
              color: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(15,23,42,0.35)',
              background: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
            },
          }}
        >
          {submitting ? 'Posting…' : 'Post'}
        </Button>
      </Box>

      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ p: 1.2, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 0.5 }}>
          {QUICK_EMOJIS.map((emoji) => (
            <IconButton
              key={emoji}
              size="small"
              onClick={() => handleEmojiClick(emoji)}
              sx={{ fontSize: '1.15rem', width: 34, height: 34 }}
            >
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Popover>
    </Paper>
  );
});

CreatePost.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  onNotify: PropTypes.func,
};

export default CreatePost;
