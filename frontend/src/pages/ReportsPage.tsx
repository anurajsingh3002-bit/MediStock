import { useEffect, useState } from 'react';
import { Assessment, CalendarMonth, Inventory2, TrendingUp } from '@mui/icons-material';
import { Alert, Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import { api } from '../api/client';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import { MiniBarChart } from '../components/Charts';
import type { WeeklySummary } from '../types';

export default function ReportsPage() {
  const [summary,setSummary]=useState<(WeeklySummary&{totalUnitsSold:number;totalRevenue:number})|null>(null);
  const [error,setError]=useState('');

  useEffect(()=>{
    api.weeklySummary().then(setSummary).catch(e=>setError(e instanceof Error?e.message:'Unable to load analytics'))
  },[]);

  if(error)return <Alert severity="error">{error}</Alert>;
  if(!summary)return <LoadingState label="Turning your sales into insights…" />;

  return (
    <Box className="fade-up">
      <PageHeader eyebrow="ANALYTICS" title="Sales & stock insights">
        <Typography color="text.secondary">
          Small visual summaries help you understand what is moving, what is earning and what needs attention.
        </Typography>
      </PageHeader>

      <Grid container spacing={2} mb={2.5} className="equal-card-row">
        {[
          [<TrendingUp/>, '7-day revenue', `₹${summary.totalRevenue.toFixed(2)}`],
          [<Assessment/>, 'Units sold', summary.totalUnitsSold],
          [<Inventory2/>, 'Top perform', summary.topSold.length],
          [<CalendarMonth/>, 'Expire month', summary.expiringNextMonthCount]
        ].map(([icon,label,value])=>(
          <Grid size={{xs:12,sm:6,lg:3}} key={String(label)}>
            <Card className="liquid-glass">
              <CardContent>
                <Stack className="kpi-head" direction="row" gap={1.2} alignItems="center">
                  <Box sx={{p:1,borderRadius:2.5,bgcolor:'secondary.main',color:'secondary.contrastText',display:'grid',placeItems:'center'}}>
                    {icon}
                  </Box>
                  <Typography className="kpi-label" color="text.secondary" fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                    {label}
                  </Typography>
                </Stack>
                <Typography variant="h4" mt={2} fontWeight={900} sx={{ whiteSpace: 'nowrap', fontSize: typeof value === 'string' ? 'clamp(1.7rem, 3.2vw, 2.35rem)' : undefined }}>
                  {value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} className="equal-card-row">
        <Grid size={{xs:12,md:7}}>
          <Card className="liquid-glass">
            <CardContent>
              <Stack direction="row" justifyContent="space-between">
                <Box>
                  <Typography variant="h6">Top medicines sold</Typography>
                  <Typography color="text.secondary" variant="body2">
                    Ranked by units sold in the last 7 days
                  </Typography>
                </Box>
                <Chip label="LIVE" color="success" size="small" />
              </Stack>
              <MiniBarChart data={summary.topSold.map(x=>({label:x.name,value:x.totalSold}))} height={250} />
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{xs:12,md:5}}>
          <Card className="liquid-glass">
            <CardContent>
              <Typography variant="h6">Expiry watch</Typography>
              <Typography color="text.secondary" variant="body2" mb={2}>
                Medicines whose expiry date falls next month.
              </Typography>
              <Box sx={{p:2,borderRadius:3,bgcolor:'error.main',color:'error.contrastText',textAlign:'center'}}>
                <Typography variant="h2" fontWeight={950}>
                  {summary.expiringNextMonthCount}
                </Typography>
                <Typography fontWeight={750}>medicine(s) to review</Typography>
              </Box>
              <Typography color="text.secondary" variant="body2" mt={2}>
                Review slow-moving stock first and plan a safe sale or replenishment action.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
