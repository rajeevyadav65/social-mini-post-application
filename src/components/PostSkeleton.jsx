import { Box, Paper, Skeleton, Stack } from '@mui/material';

/**
 * Shimmer skeleton placeholder mirroring PostCard layout during pagination loads.
 */
export default function PostSkeleton() {
  return (
    <Paper sx={{ p: { xs: 1.8, sm: 2.2 } }}>
      <Stack direction="row" spacing={1.3} alignItems="center" mb={1.5}>
        <Skeleton variant="circular" width={44} height={44} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="42%" height={22} />
          <Skeleton variant="text" width="28%" height={16} />
        </Box>
        <Skeleton variant="rounded" width={72} height={28} sx={{ borderRadius: 99 }} />
      </Stack>
      <Skeleton variant="text" width="96%" height={20} />
      <Skeleton variant="text" width="84%" height={20} />
      <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1.5 }} />
      <Skeleton variant="rounded" width="100%" height={34} sx={{ borderRadius: 2.5, mb: 1.2 }} />
      <Stack direction="row" justifyContent="space-between" px={1}>
        <Skeleton variant="rounded" width={64} height={28} sx={{ borderRadius: 99 }} />
        <Skeleton variant="rounded" width={64} height={28} sx={{ borderRadius: 99 }} />
        <Skeleton variant="rounded" width={74} height={28} sx={{ borderRadius: 99 }} />
      </Stack>
    </Paper>
  );
}
