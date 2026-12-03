import { Box, Typography } from '@mui/material';

export default function LoadingState({ label = 'Loading your workspace…' }: { label?: string }) {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" flexDirection="column" gap={1.5} py={9} role="status" aria-label={label}>
      <Box className="water-loader" aria-hidden="true" color="primary.main">
        <span />
        <span />
        <span />
      </Box>
      <Typography color="text.secondary" fontWeight={650}>
        {label}
      </Typography>
    </Box>
  );
}
