import { Box, Stack, Typography } from '@mui/material';

type Point = { label: string; value: number };

export function MiniBarChart({ data, height = 180, suffix = '' }: { data: Point[]; height?: number; suffix?: string }) {
  const max = Math.max(1, ...data.map(d => d.value));

  return (
    <Box className="chart-scroll" sx={{ height, p: 1, pt: 2 }}>
      <Box className="chart-track" sx={{ height: '100%', minWidth: data.length > 5 ? `${data.length * 104}px` : '100%', gridTemplateColumns: `repeat(${Math.max(1, data.length)}, minmax(88px, 1fr))` }}>
        {data.length ? data.map((d, i) => (
          <Box className="chart-item" key={`${d.label}-${i}`} minWidth={0} height="100%" display="flex" flexDirection="column" alignItems="center" gap={.6}>
            <Typography variant="caption" fontWeight={800}>
              {d.value}{suffix}
            </Typography>

            <Box sx={{ width: '100%', flex: 1, minHeight: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
              <Box className="chart-bar" sx={{ width: '100%', maxWidth: 48, height: `${Math.max(8, (d.value / max) * 100)}%`, minHeight: 8, flex: '0 0 auto', borderRadius: '10px 10px 5px 5px', background: 'linear-gradient(180deg, #7dd3fc, #7c3aed)' }} />
            </Box>

            <Typography variant="body2" color="text.secondary" fontWeight={700} sx={{ width: '100%', textAlign: 'center', overflow: 'visible', textOverflow: 'clip', whiteSpace: 'nowrap', lineHeight: 1.15, fontSize: 'clamp(.72rem, 1.15vw, .95rem)' }} title={d.label}>
              {d.label}
            </Typography>
          </Box>
        )) : <Typography color="text.secondary" alignSelf="center" mx="auto">No data yet</Typography>}
      </Box>
    </Box>
  );
}

export function DonutGauge({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.min(100, Math.round(value / total * 100)) : 0;

  return (
    <Box sx={{ width: 156, height: 156, borderRadius: '50%', background: `conic-gradient(#7c3aed ${pct}%, rgba(120,135,165,.15) 0)`, display: 'grid', placeItems: 'center', boxShadow: '0 18px 42px rgba(80,66,160,.16)' }}>
      <Box sx={{ width: 118, height: 118, borderRadius: '50%', bgcolor: 'background.paper', display: 'grid', placeItems: 'center', textAlign: 'center', px: 1.2, boxShadow: 'inset 0 1px 18px rgba(0,0,0,.10), 0 0 0 1px rgba(255,255,255,.05)' }}>
        <Stack spacing={.1} alignItems="center">
          <Typography sx={{ fontSize: 'clamp(2rem, 3vw, 2.65rem)', lineHeight: 1, fontWeight: 950, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            {pct}%
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={750} sx={{ lineHeight: 1.1, whiteSpace: 'nowrap' }}>
            {label}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}
