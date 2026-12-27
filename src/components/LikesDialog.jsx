import PropTypes from 'prop-types';
import {
  Avatar,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/esm/CloseRounded.js';
import FavoriteRoundedIcon from '@mui/icons-material/esm/FavoriteRounded.js';
import { brandTokens, getAvatarGradient } from '../theme/theme';
import { toHandle } from '../utils/timeAgo';

/**
 * Dialog displaying every user who liked a given post.
 */
export default function LikesDialog({ open, onClose, likes = [] }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
        }}
      >
        <Typography
          component="span"
          variant="subtitle1"
          fontWeight={800}
          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <FavoriteRoundedIcon sx={{ color: brandTokens.rose, fontSize: 20 }} />
          Likes ({likes.length})
        </Typography>
        <IconButton size="small" aria-label="Close likes dialog" onClick={onClose}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        {likes.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
            No likes yet. Be the first!
          </Typography>
        ) : (
          <List disablePadding>
            {likes.map((like) => (
              <ListItem key={`${like.userId}-${like.username}`} sx={{ px: 2.5, py: 1.2 }}>
                <ListItemAvatar sx={{ minWidth: 48 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      background: getAvatarGradient(like.username || 'User'),
                    }}
                  >
                    {(like.username || 'U').charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" fontWeight={700}>
                      {like.username}
                    </Typography>
                  }
                  secondary={`@${toHandle(like.username)}`}
                />
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}

LikesDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  likes: PropTypes.arrayOf(
    PropTypes.shape({
      userId: PropTypes.string,
      username: PropTypes.string,
    })
  ),
};
