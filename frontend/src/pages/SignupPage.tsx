import { useMemo, useState } from 'react';
import { AddAPhoto, ArrowBack, Inventory2 } from '@mui/icons-material';
import { Alert, Avatar, Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const USERNAME_PATTERN = /^[a-zA-Z0-9_.]{3,80}$/;

export default function SignupPage() {
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const errors = useMemo(() => ({
    displayName: !displayName.trim() ? 'Full name is required.' : displayName.trim().length < 2 ? 'Full name must be at least 2 characters.' : '',
    username: !username ? 'Username is required.' : !USERNAME_PATTERN.test(username) ? 'Use 3–80 characters: letters, numbers, underscore or dot.' : '',
    password: !password ? 'Password is required.' : password.length < 6 ? 'Password must be at least 6 characters.' : '',
    confirmPassword: !confirmPassword ? 'Please confirm your password.' : confirmPassword !== password ? 'Passwords do not match.' : ''
  }), [displayName, username, password, confirmPassword]);

  const valid = !Object.values(errors).some(Boolean);

  const photo = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 1024 * 1024) {
      setError('Profile photo must be under 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError('');

    try {
      await api.register(displayName.trim(), username.trim(), password, confirmPassword, avatar);
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box minHeight="100vh" sx={{ display: 'grid', placeItems: 'center', p: { xs: 1.5, sm: 3 }, background: 'radial-gradient(circle at top right, rgba(125,211,252,.22), transparent 38%), radial-gradient(circle at bottom left, rgba(167,139,250,.20), transparent 35%)' }}>
      <Card className="liquid-glass fade-up" sx={{ width: '100%', maxWidth: 560, overflow: 'hidden' }}>
        <Box sx={{ height: 8, background: 'linear-gradient(90deg,#2161ff,#7c3aed,#06b6d4)' }} />

        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/login')} sx={{ mb: 1 }}>
            Back to sign in
          </Button>

          <Stack direction="row" alignItems="center" gap={1} mb={1}>
            <Inventory2 color="primary" />
            <Typography variant="h4">Create pharmacist account</Typography>
          </Stack>

          <Typography color="text.secondary" mb={3}>
            Set up your profile once and make your pharmacy workspace feel like yours.
          </Typography>

          <Stack alignItems="center" mb={3}>
            <Avatar src={avatar || undefined} sx={{ width: 96, height: 96, fontSize: 30 }}>
              {!avatar && <AddAPhoto />}
            </Avatar>
            <Button component="label" startIcon={<AddAPhoto />} sx={{ mt: 1 }}>
              Add profile photo
              <input hidden type="file" accept="image/*" onChange={e => photo(e.target.files?.[0])} />
            </Button>
          </Stack>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={submit} display="grid" gap={2} noValidate>
            <TextField
              label="Full name"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              error={!!displayName && !!errors.displayName}
              helperText={displayName ? errors.displayName : ' '}
              required
            />

            <TextField
              label="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              error={!!username && !!errors.username}
              helperText={username ? errors.username : ' '}
              required
              autoComplete="username"
            />

            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={!!password && !!errors.password}
              helperText={password ? errors.password : ' '}
              required
              autoComplete="new-password"
            />

            <TextField
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              error={!!confirmPassword && !!errors.confirmPassword}
              helperText={confirmPassword ? errors.confirmPassword : ' '}
              required
              autoComplete="new-password"
            />

            <Button className="liquid-tap" type="submit" size="large" variant="contained" disabled={busy || !valid}>
              {busy ? 'Creating account…' : 'Create account'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
