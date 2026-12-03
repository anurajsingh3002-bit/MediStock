import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export default function PageHeader({ title, children, eyebrow }: { title: string; children?: ReactNode; eyebrow?: string }) {
  return (
    <Box className="fade-up" sx={{ mb: 3 }}>
      {eyebrow && <Typography variant="overline" color="primary.main" fontWeight={800} letterSpacing=".12em">{eyebrow}</Typography>}
      <Typography component="h1" variant="h1" sx={{ mb: .6 }}>{title}</Typography>
      {children}
    </Box>
  );
}
