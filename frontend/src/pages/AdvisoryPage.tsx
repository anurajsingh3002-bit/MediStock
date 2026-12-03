import { useEffect, useState } from 'react';
import { AutoAwesome, CheckCircle, WarningAmber } from '@mui/icons-material';
import { Alert, Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import { api } from '../api/client';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import type { Advice } from '../types';

export default function AdvisoryPage() {
  const [advice,setAdvice]=useState<Advice[]|null>(null);
  const [error,setError]=useState('');

  useEffect(()=>{
    api.advisory().then(r=>setAdvice(r.advice)).catch(e=>setError(e instanceof Error?e.message:'Unable to load advisory'))
  },[]);

  if(error)return <Alert severity="error">{error}</Alert>;

  if(!advice)return <LoadingState label="Generating smart stock advice…" />;

  return (
    <Box className="fade-up">
      <PageHeader eyebrow="SMART ADVISORY" title="Actionable inventory advice">
        <Typography color="text.secondary">Simple recommendations based on current stock, expiry dates and recent sales.</Typography>
      </PageHeader>

      <Card className="liquid-glass" sx={{mb:2.5}}>
        <CardContent>
          <Stack direction="row" gap={1.5} alignItems="center">
            <Box sx={{p:1.2,borderRadius:3,bgcolor:'secondary.main',color:'secondary.contrastText'}}>
              <AutoAwesome/>
            </Box>
            <Box>
              <Typography variant="h6">Your inventory assistant</Typography>
              <Typography color="text.secondary">Review warnings first, then use the insight to decide your next action.</Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2} className="equal-card-row">
        {advice.map(item=>
          <Grid size={{xs:12,md:6}} key={item.medicine}>
            <Card className="liquid-glass" sx={{height:'100%'}}>
              <CardContent>
                <Stack direction="row" gap={1} alignItems="center" mb={1}>
                  <Box sx={{color:item.severity==='warning'?'warning.main':'success.main'}}>
                    {item.severity==='warning'?<WarningAmber/>:<CheckCircle/>}
                  </Box>
                  <Chip size="small" label={item.severity==='warning'?'ATTENTION':'INFO'} color={item.severity==='warning'?'warning':'success'} />
                </Stack>
                <Typography fontWeight={850}>{item.medicine}</Typography>
                <Typography color="text.secondary" mt={.6}>{item.message}</Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
