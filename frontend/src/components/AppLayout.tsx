import { useEffect, useState } from 'react';
import {
  Assessment, Computer, Dashboard, LightMode, Logout, Close,
  ManageAccounts, Medication, MedicalServices, Menu, PointOfSale, Search, SettingsBrightness,
  DarkMode, WaterDrop, AccessTime
} from '@mui/icons-material';
import {
  AppBar, Avatar, Box, Button, ButtonBase, Container, Dialog, DialogContent, Divider,
  Drawer, IconButton, InputAdornment, List, ListItemButton, ListItemIcon, ListItemText,
  MenuItem, Paper, Popover, Select, Stack, TextField, Toolbar, Tooltip, Typography
} from '@mui/material';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useThemeMode, type ThemeMode } from '../theme';
import type { UserProfile } from '../types';
import { fetchNetworkIstNow, formatIst } from '../utils/time';

const links = [
  { to: '/', label: 'Dashboard', icon: <Dashboard /> },
  { to: '/medicines', label: 'Inventory', icon: <Medication /> },
  { to: '/sales', label: 'Billing', icon: <PointOfSale /> },
  { to: '/reports', label: 'Analytics', icon: <Assessment /> },
  { to: '/advisory', label: 'Smart Advisory', icon: <SettingsBrightness /> },
];

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase()).join('') || 'M';
}

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, setMode, theme } = useThemeMode();
  const [profile, setProfile] = useState<UserProfile>(() => JSON.parse(sessionStorage.getItem('medistock-user') || '{"username":"","displayName":"Pharmacist","avatarData":""}'));
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [removeAccountOpen, setRemoveAccountOpen] = useState(false);
  const [removeAccountBusy, setRemoveAccountBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [name, setName] = useState(profile.displayName || 'Pharmacist');
  const [avatar, setAvatar] = useState(profile.avatarData || '');
  const [clock, setClock] = useState(formatIst(new Date()));

  useEffect(() => {
    api.profile().then(p => {
      setProfile(p); setName(p.displayName); setAvatar(p.avatarData || '');
      sessionStorage.setItem('medistock-user', JSON.stringify(p));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let baseTime = Date.now();
    let baseDate = new Date();
    let mounted = true;
    fetchNetworkIstNow().then(networkNow => { if (mounted) { baseTime = Date.now(); baseDate = networkNow; setClock(formatIst(networkNow)); } }).catch(() => {});
    const timer = window.setInterval(() => setClock(formatIst(new Date(baseDate.getTime() + (Date.now() - baseTime)))), 1000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); }
      if (e.key === 'Escape') { setSearchOpen(false); setAnchor(null); }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  useEffect(() => {
    // A page always opens from its top when the pharmacist changes tabs.
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const openExactMedicine = async () => {
    const term = query.trim();
    if (!term) return;
    setSearchError('');
    try {
      const medicines = await api.medicines();
      const match = medicines.find(m => m.name.trim().toLocaleLowerCase() === term.toLocaleLowerCase());
      if (match) {
        setSearchOpen(false);
        setQuery('');
        navigate(`/medicines?search=${encodeURIComponent(match.name)}`);
      } else setSearchError('No medicine found.');
    } catch { setSearchError('No medicine found.'); }
  };

  const logout = () => {
    sessionStorage.removeItem('medistock-user');
    sessionStorage.removeItem('medistock-token');
    navigate('/login', { replace: true });
  };

  const saveProfile = async () => {
    const cleanName = name.trim();
    if (cleanName.length < 2) return;
    const p = await api.updateProfile(cleanName, avatar || null);
    setProfile(p); setName(p.displayName); setAvatar(p.avatarData || '');
    sessionStorage.setItem('medistock-user', JSON.stringify(p));
    setProfileOpen(false);
  };

  const removeAccount = async () => {
    setRemoveAccountBusy(true);
    try {
      await api.deleteProfile();
      sessionStorage.removeItem('medistock-user');
      sessionStorage.removeItem('medistock-token');
      setRemoveAccountOpen(false);
      setProfileOpen(false);
      navigate('/login', { replace: true });
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Unable to remove account.');
    } finally { setRemoveAccountBusy(false); }
  };

  const handleAvatar = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { window.alert('Please choose an image file.'); return; }
    if (file.size > 1024 * 1024) { window.alert('Please choose an image under 1 MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  };

  const NavContent = ({ mobile = false }: { mobile?: boolean }) => (
    <Box sx={{ width: '100%', p: 3 }}>
      {mobile && <Box display="flex" justifyContent="flex-end"><IconButton onClick={() => setDrawer(false)} aria-label="Close menu"><Close /></IconButton></Box>}
      <Box px={2} pb={6} minWidth={0}>
        <Typography fontWeight={1000} fontSize={{ xs: 18, md: 25 }} lineHeight={1.25}>Pharmacy Command Center</Typography>
      </Box>
      <Box className="liquid-nav" position="relative">
        {links.map(l => (
          <ListItemButton key={l.to} component={NavLink} to={l.to} onClick={() => setDrawer(false)} className={`nav-item ${location.pathname === l.to ? 'active' : ''}`} sx={{ minHeight: 58, mb: .75, borderRadius: 2.5, gap: 1, color: 'text.secondary', '&.active': { color: 'text.primary' }, '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 38 }, '& .MuiListItemText-root': { minWidth: 0 } }}>
            <ListItemIcon>{l.icon}</ListItemIcon>
            <ListItemText primary={l.label} primaryTypographyProps={{ fontWeight: 780, fontSize: '1rem', sx: { overflowWrap: 'normal', whiteSpace: l.label === 'Smart Advisory' ? 'normal' : 'nowrap' } }} />
          </ListItemButton>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box className="app-shell">
      <Drawer className="mobile-nav" open={drawer} onClose={() => setDrawer(false)} PaperProps={{ className: 'liquid-glass' }}>{NavContent({ mobile: true })}</Drawer>

      <AppBar position="fixed" color="transparent" elevation={0} sx={{ top: 0, left: 0, right: 0, zIndex: theme => theme.zIndex.appBar + 2, background: 'transparent', pt: { xs: .8, md: 1.1 }, px: { xs: .8, md: 1.8 } }}>
        <Toolbar className="liquid-glass" sx={{ minHeight: { xs: 66, sm: 72, md: 76 }, borderRadius: { xs: 3, md: 5 }, px: { xs: 1.2, md: 2 }, gap: { xs: .8, md: 1.5 }, overflow: 'visible' }}>
          <IconButton className="mobile-nav liquid-tap" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu /></IconButton>
          <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'grid', placeItems: 'center', flex: '0 0 auto', color: 'white', background: 'linear-gradient(135deg, #2161ff, #8b5cf6)', boxShadow: '0 8px 18px rgba(33,97,255,.28)' }}><MedicalServices fontSize="small" /></Box>
          <Typography fontWeight={1000} fontSize={{ sm: 18, md: 30 }} sx={{ display: { xs: 'none', sm: 'block' }, mr: { sm: .5, md: 1 }, flex: '0 0 auto' }}>MediStock</Typography>

          <ButtonBase className="liquid-tap header-search" onClick={() => setSearchOpen(true)} sx={{ ml: { xs: .25, md: 1 }, flex: '1 1 280px', minWidth: 0, maxWidth: 440, justifyContent: 'flex-start', gap: 1, px: { xs: 1.1, md: 1.5 }, py: 1.1, borderRadius: 3, color: 'text.secondary', backgroundColor: 'action.hover' }}>
            <Search fontSize="small" />
            <Typography variant="body2" fontWeight={680} noWrap sx={{ minWidth: 0 }}>Search medicines…</Typography>
            <Typography variant="caption" sx={{ ml: 'auto', display: { xs: 'none', sm: 'block' }, flex: '0 0 auto' }}>Ctrl / K</Typography>
          </ButtonBase>

          <Box flex="1 1 auto" minWidth={0} display="flex" justifyContent="flex-end" alignItems="center" gap={{ xs: .5, md: 1 }}>
            <Box className="status-strip">
              <Box className="status-pill time-pill">
                <AccessTime fontSize="small" color="primary" />
                <Box className="status-pill-text"><Typography variant="body2" fontWeight={1000} lineHeight={1.1}>{clock}</Typography></Box>
              </Box>
            </Box>
            <Typography display={{ xs: 'none', md: 'block' }} variant="body2" fontWeight={1000} noWrap sx={{ minWidth: 0, maxWidth: 180 }}>
              {profile.displayName || 'Pharmacist'}
            </Typography>
            <Tooltip title="Profile & settings"><IconButton className="liquid-tap" onClick={e => setAnchor(e.currentTarget)} sx={{ flex: '0 0 auto' }}>
              <Avatar src={avatar || undefined} sx={{ width: 44, height: 44, fontWeight: 850, bgcolor: 'primary.main', color: 'primary.contrastText' }}>{initials(profile.displayName)}</Avatar>
            </IconButton></Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', gap: { xs: 0, md: 2 }, px: { xs: 1, md: 2 }, py: { xs: 1, md: 2 }, alignItems: 'flex-start' }}>
        <Paper className="desktop-nav liquid-glass" elevation={0} sx={{ width: 248, flex: '0 0 248px', position: 'sticky', top: 98, alignSelf: 'flex-start', borderRadius: 4.5, overflow: 'visible' }}>{NavContent({})}</Paper>
        <Container maxWidth="xl" disableGutters sx={{ flex: 1, minWidth: 0, px: { xs: .5, md: 1.5 }, py: 1 }}><Outlet /></Container>
      </Box>

      <Box component="footer" sx={{ px: { xs: 2.5, md: 4 }, pb: 3, pt: 1, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">© {new Date().getFullYear()} MediStock • Smart pharmacy management • All rights reserved.</Typography>
      </Box>

      <Popover open={!!anchor} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} PaperProps={{ className: `liquid-glass theme-popover ${theme.palette.mode === 'dark' ? (mode === 'amoled' ? 'amoled' : 'dark') : 'light'}`, sx: { mt: 1, width: { xs: 290, sm: 320 }, p: 1.2, borderRadius: 2 } }}>
        <Stack p={1}><Box display="flex" gap={1.5} alignItems="center" minWidth={0}><Avatar src={avatar || undefined} sx={{ width: 54, height: 54, flex: '0 0 auto' }}>{initials(profile.displayName)}</Avatar><Box minWidth={0}><Typography fontWeight={850} noWrap>{profile.displayName}</Typography><Typography variant="body2" color="text.secondary" noWrap>@{profile.username}</Typography></Box></Box></Stack>
        <List dense>
          <ListItemButton onClick={() => { setAnchor(null); setProfileOpen(true); }} sx={{ borderRadius: 2.5 }}><ListItemIcon><ManageAccounts /></ListItemIcon><ListItemText primary="Edit profile" secondary="Name & profile photo" primaryTypographyProps={{ fontWeight: 760 }} secondaryTypographyProps={{ sx: { overflowWrap: 'anywhere' } }} /></ListItemButton>
        </List>
        <Divider sx={{ my: .5 }} />
        <Box p={1}>
          <Typography variant="body2" color="text.secondary" fontWeight={800}>Appearance</Typography>
          <Select fullWidth value={mode} onChange={e => setMode(e.target.value as ThemeMode)} sx={{ mt: 1, '& .MuiSelect-select': { display: 'flex', alignItems: 'center', gap: 2, minHeight: '44px', py: 1 } }}>
            <MenuItem value="light"><LightMode fontSize="small" />Light mode</MenuItem>
            <MenuItem value="amoled"><DarkMode fontSize="small" />AMOLED mode</MenuItem>
            <MenuItem value="system"><Computer fontSize="small" />System mode</MenuItem>
          </Select>
        </Box>
        <List dense><ListItemButton onClick={logout} sx={{ color: 'error.main', borderRadius: 2.5 }}><ListItemIcon><Logout color="error" /></ListItemIcon><ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 800 }} /></ListItemButton></List>
      </Popover>

      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} fullWidth maxWidth="sm">
        <DialogContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          <TextField autoFocus fullWidth placeholder="Search medicines…" value={query} onChange={e => { setQuery(e.target.value); setSearchError(''); }} onKeyDown={e => { if (e.key === 'Enter') void openExactMedicine(); }} InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment>, endAdornment: <InputAdornment position="end"><Button size="small" onClick={() => void openExactMedicine()} disabled={!query.trim()}>Search</Button></InputAdornment> }} />
          {searchError && <Box px={.5} py={1.5}><Typography color="text.secondary" variant="body2">{searchError}</Typography></Box>}
        </DialogContent>
      </Dialog>

      <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} fullWidth maxWidth="sm">
        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" fontWeight={850} mb={.5}>Edit profile</Typography>
          <Typography color="text.secondary" mb={2.5}>Keep your pharmacy workspace identity up to date.</Typography>
          <Stack alignItems="center" mb={2.5}><Avatar src={avatar || undefined} sx={{ width: 96, height: 96, fontSize: 28 }}>{initials(name)}</Avatar><Button component="label" sx={{ mt: 1 }} startIcon={<WaterDrop />}>Change photo<input hidden type="file" accept="image/*" onChange={e => handleAvatar(e.target.files?.[0])} /></Button></Stack>
          <TextField fullWidth label="Full name" required value={name} onChange={e => setName(e.target.value)} inputProps={{ maxLength: 120 }} helperText="2–120 characters" error={name.trim().length > 0 && name.trim().length < 2} />
          <TextField fullWidth label="Username" value={profile.username} disabled sx={{ mt: 2 }} helperText="Username cannot be changed." />
          <Box className="danger-zone" mt={3} p={2}><Typography variant="body2" color="text.secondary" mt={.4}>Permanently remove this pharmacist account.</Typography><Button fullWidth color="error" variant="outlined" sx={{ mt: 1.4 }} onClick={() => setRemoveAccountOpen(true)}>Remove account</Button></Box>
          <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="flex-end" gap={1.2} mt={2}><Button onClick={() => setProfileOpen(false)}>Cancel</Button><Button variant="contained" onClick={saveProfile} disabled={name.trim().length < 2}>Save changes</Button></Stack>
        </DialogContent>
      </Dialog>

      <Dialog open={removeAccountOpen} onClose={() => !removeAccountBusy && setRemoveAccountOpen(false)} fullWidth maxWidth="sm">
        <DialogContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'error.main', color: 'error.contrastText', display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}><Close /></Box>
          <Typography variant="h4" fontWeight={900} textAlign="center">Remove account?</Typography>
          <Typography color="text.secondary" textAlign="center" mt={1.2}>Are you sure you want to permanently remove your account? This action cannot be undone.</Typography>
          <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="center" gap={1.2} mt={3}>
            <Button variant="outlined" onClick={() => setRemoveAccountOpen(false)} disabled={removeAccountBusy}>No</Button>
            <Button color="error" variant="contained" onClick={removeAccount} disabled={removeAccountBusy}>{removeAccountBusy ? 'Removing…' : 'Yes, remove account'}</Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
