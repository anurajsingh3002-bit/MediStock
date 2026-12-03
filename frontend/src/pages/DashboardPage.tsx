import { useEffect, useState } from 'react';
import { ArrowForward, Inventory2, LocalPharmacy, MedicalServices, ReceiptLong, WarningAmber, Cloud, Sunny, Umbrella, AcUnit, Thunderstorm, Air, HealthAndSafety } from '@mui/icons-material';
import { Alert, Box, Card, CardContent, Chip, Grid, List, ListItem, ListItemText, Stack, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import { MiniBarChart, DonutGauge } from '../components/Charts';
import type { Medicine, WeeklySummary } from '../types';
import { LOW_STOCK_LIMIT, dateLabel, isExpiringSoon } from '../utils/medicine';
import { getGreeting } from '../utils/greeting';
import { getAutoWeather, type WeatherSnapshot, weatherTip } from '../utils/weather';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState<Medicine[] | null>(null);
  const [summary, setSummary] = useState<(WeeklySummary & { totalUnitsSold: number; totalRevenue: number }) | null>(null);
  const [weather, setWeather] = useState<WeatherSnapshot>();
  const [weatherAdvice, setWeatherAdvice] = useState<string[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.medicines(), api.weeklySummary()])
      .then(([m, s]) => {
        setMedicines(m);
        setSummary(s);
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Unable to load dashboard'));
  }, []);

  useEffect(() => {
    let mounted = true;
    let controller: AbortController | null = null;

    const refresh = async () => {
      controller?.abort();
      controller = new AbortController();

      try {
        const w = await getAutoWeather(controller.signal);

        if (!mounted) return;

        setWeather(w);

        try {
          const [tips, label] = await Promise.all([
            api.weatherAdvice(w.temperatureC, w.weatherCode),
            api.weatherLabel(w.temperatureC, w.weatherCode)
          ]);

          if (!mounted) return;

          setWeatherAdvice(tips);
          setWeather(current => current ? { ...current, label: label || current.label } : current);
        } catch {
          setWeatherAdvice([weatherTip(w, new Date())]);
        }
      } catch { /* Keep the last successful weather snapshot visible. */ }
    };

    refresh();

    const timer = window.setInterval(refresh, 60_000);
    const clockTimer = window.setInterval(() => setNow(new Date()), 60_000);

    return () => {
      mounted = false;
      controller?.abort();
      window.clearInterval(timer);
      window.clearInterval(clockTimer);
    };
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!medicines || !summary) return <LoadingState />;

  const user = JSON.parse(sessionStorage.getItem('medistock-user') || '{"displayName":"Pharmacist"}');
  const greeting = getGreeting();
  const greetingHand = greeting.title === 'Good morning' ? '☀️' : greeting.title === 'Good afternoon' ? '🌤️' : greeting.title === 'Good evening' ? '🌇' : '🌙';

  const low = medicines.filter(m => m.quantity <= LOW_STOCK_LIMIT);
  const expiring = medicines.filter(isExpiringSoon);
  const totalStockUnits = medicines.reduce((sum, m) => sum + m.quantity, 0);

  return (
    <Box className="soft-grid" sx={{ p: { xs: 1, md: 2 }, borderRadius: 5 }}>
      <PageHeader eyebrow="PHARMACY OVERVIEW" title="Your pharmacy at a glance">
        <Typography color="text.secondary">
          A clean, visual pulse of inventory, billing and stock health.
        </Typography>
      </PageHeader>

      <Card className="liquid-glass fade-up" sx={{ mb: 2.5, overflow: 'hidden' }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3.2 } }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack direction="row" gap={1.5} alignItems="center">
                <Box className="liquid-icon" sx={{ p: 1.2, borderRadius: '50%', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                  <LocalPharmacy />
                </Box>
                <Box>
                  <Typography variant="h5">
                    {greeting.title}, {user.displayName || 'Pharmacist'} {greetingHand}
                  </Typography>
                  <Box className="greeting-detail">
                    <Typography color="text.secondary">
                      {greeting.message} Stay ahead of low stock and expiry risks before they become urgent.
                    </Typography>
                  </Box>
                </Box>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} mt={2.5}>
                <Button variant="contained" endIcon={<ArrowForward />} className="liquid-tap" onClick={() => navigate('/sales')}>
                  Create a bill
                </Button>
                <Button variant="outlined" onClick={() => navigate('/medicines')}>
                  Manage inventory
                </Button>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }} display="flex" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
              <DonutGauge value={Math.max(0, medicines.length - low.length)} total={Math.max(1, medicines.length)} label="healthy SKUs" />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card className="liquid-glass fade-up weather-card" sx={{ mb: 2.5, overflow: 'hidden' }}>
        <CardContent sx={{ p: { xs: 2.2, md: 2.8 } }}>
          <Grid container spacing={{ xs: 2, md: 3 }} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack direction="row" gap={1.5} alignItems="center" minWidth={0}>
                <Box sx={{ p: 1.2, borderRadius: 3, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'grid', placeItems: 'center', flex: '0 0 auto' }}>
                  {weather?.icon === 'sun' ? <Sunny /> : weather?.icon === 'rain' ? <Umbrella /> : weather?.icon === 'snow' ? <AcUnit /> : weather?.icon === 'storm' ? <Thunderstorm /> : weather?.icon === 'fog' ? <Air /> : <Cloud />}
                </Box>
                <Box minWidth={0}>
                  <Typography variant="h5" fontWeight={850}>
                    {weather ? `${Math.round(weather.temperatureC)}°C` : 'Detecting weather…'}
                  </Typography>
                  <Typography className="weather-label" variant="h6" fontWeight={850} color="text.secondary" sx={{ mt: .15, whiteSpace: 'nowrap' }}>
                    {weather?.label || 'Weather unavailable'}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <Stack direction="row" gap={1.5} alignItems="flex-start">
                <Box sx={{ p: 1.1, borderRadius: 2.8, bgcolor: 'secondary.main', color: 'secondary.contrastText', display: 'grid', placeItems: 'center', flex: '0 0 auto' }}>
                  <HealthAndSafety />
                </Box>
                <Box minWidth={0}>
                  <Typography fontWeight={850}>HEALTH TIPS</Typography>
                  {(weatherAdvice.length && weather ? [...weatherAdvice, weatherTip(weather, now)] : weather ? [weatherTip(weather, now)] : ['Waiting for local weather data…']).slice(0, 2).map((tip, i) => (
                    <Typography key={i} variant="body2" color="text.secondary" sx={{ mt: .45 }}>
                      {tip}
                    </Typography>
                  ))}
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2} mb={2.5} className="dashboard-kpi-grid">
        {[
          { icon: <Inventory2 />, label: 'Total medicines', value: medicines.length, hint: `${totalStockUnits} units in stock`, tone: 'primary.main' },
          { icon: <WarningAmber />, label: 'Low stock', value: low.length, hint: 'Needs attention', tone: 'warning.main' },
          { icon: <MedicalServices />, label: 'Expiring soon', value: expiring.length, hint: 'Within 30 days', tone: 'error.main' },
          { icon: <ReceiptLong />, label: '7-day revenue', value: `₹${summary.totalRevenue.toFixed(2)}`, hint: `${summary.totalUnitsSold} units sold`, tone: 'secondary.main' },
        ].map(k => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={k.label}>
            <Card className="liquid-glass liquid-tap fade-up" sx={{ height: '100%' }}>
              <CardContent>
                <Stack className="kpi-head" direction="row" justifyContent="space-between" alignItems="center">
                  <Box sx={{ p: 1, borderRadius: 2.5, bgcolor: `${k.tone}18`, color: k.tone }}>
                    {k.icon}
                  </Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={750} sx={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                    {k.hint}
                  </Typography>
                </Stack>
                <Typography variant="h3" className="kpi-number" mt={2} sx={{ whiteSpace: k.label === '7-day revenue' ? 'nowrap' : 'normal', fontSize: k.label === '7-day revenue' ? `${Math.max(1.7, Math.min(3.15, 14 / String(k.value).length))}rem` : undefined }}>
                  {k.value}
                </Typography>
                <Typography className="kpi-label" color="text.secondary" fontWeight={650} sx={{ whiteSpace: 'nowrap' }}>
                  {k.label}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} className="dashboard-content-grid">
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card className="liquid-glass">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Box>
                  <Typography variant="h6">Top medicines sold</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Last 7 days
                  </Typography>
                </Box>
                <Chip label={`${summary.totalUnitsSold} TOTAL UNITS`} />
              </Stack>
              <MiniBarChart data={summary.topSold.map(x => ({ label: x.name, value: x.totalSold }))} />
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card className="liquid-glass">
            <CardContent>
              <Typography variant="h6">What needs attention?</Typography>
              <List disablePadding sx={{ mt: 1 }}>
                {Array.from(new Map([...low, ...expiring].map(m => [m.id, m])).values()).slice(0, 5).map(m => {
                  const isLow = m.quantity <= LOW_STOCK_LIMIT;
                  const isExp = isExpiringSoon(m);
                  const secondary = [isLow ? `${m.quantity} units left` : '', isExp ? `${dateLabel(m.expiryDate)}` : ''].filter(Boolean).join(' • ');

                  return (
                    <ListItem key={m.id} divider sx={{ px: 0 }}>
                      <ListItemText primary={m.name} secondary={secondary || 'Review stock status'} />
                      <Chip size="small" color={isLow ? 'warning' : 'error'} label={isLow && isExp ? 'REVIEW' : isLow ? 'RESTOCK' : 'EXPIRY'} />
                    </ListItem>
                  );
                })}
                {!low.length && !expiring.length && (
                  <Typography py={3} color="text.secondary">
                    Everything looks healthy right now.
                  </Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
