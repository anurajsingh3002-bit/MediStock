import { useMemo, useState } from 'react';
import { ArrowForward, MedicalServices, Visibility, VisibilityOff } from '@mui/icons-material';
import { Alert, Avatar, Box, Button, Card, CardContent, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const USERNAME_PATTERN = /^[a-zA-Z0-9_.]{3,80}$/;
const PASSWORD_MIN_LENGTH = 6;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const notice = (location.state as { registered?: boolean } | null)?.registered;

  const usernameError = useMemo(
    () => !username ? 'Username is required.' : !USERNAME_PATTERN.test(username) ? 'Use 3–80 characters: letters, numbers, underscore or dot.' : '',
    [username]
  );

  const passwordError = useMemo(
    () => !password ? 'Password is required.' : password.length < PASSWORD_MIN_LENGTH ? 'Password must be at least 6 characters.' : '',
    [password]
  );

  const valid = !usernameError && !passwordError;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError('');
    try {
      const user = await api.login(username.trim(), password);
      const session = { username: user.username, displayName: user.displayName, avatarData: user.avatarData || '' };
      sessionStorage.setItem('medistock-user', JSON.stringify(session));
      sessionStorage.setItem('medistock-token', user.token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box minHeight="100vh" sx={{ display: 'grid', placeItems: 'center', p: { xs: 1.5, sm: 3 }, background: 'radial-gradient(circle at top right, rgba(125,211,252,.22), transparent 38%), radial-gradient(circle at bottom left, rgba(167,139,250,.20), transparent 35%)' }}>
      <Card className="liquid-glass fade-up" sx={{ width: '100%', maxWidth: 470, overflow: 'hidden' }}>
        <Box sx={{ height: 8, background: 'linear-gradient(90deg,#2161ff,#7c3aed,#06b6d4)' }} />

        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Stack alignItems="center" spacing={1.2} mb={3}>
            <Avatar sx={{ width: 62, height: 62, color: 'white', background: 'linear-gradient(135deg, #2161ff, #8b5cf6)', boxShadow: '0 12px 28px rgba(33,97,255,.28)' }}>
              <MedicalServices />
            </Avatar>
            <Typography variant="h3" fontSize="2rem">MediStock</Typography>
            <Typography textAlign="center" color="text.secondary">
              Smart pharmacy inventory, billing & insights
            </Typography>
          </Stack>

          {notice && <Alert severity="success" sx={{ mb: 2.5 }}>Account created successfully. Sign in with your new credentials.</Alert>}

          {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}

          <Box component="form" onSubmit={submit} display="grid" gap={2.2} noValidate>
            <TextField
              label="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              error={!!usernameError && !!username}
              helperText={username ? usernameError : ' '}
              required
              autoComplete="username"
              autoFocus
            />

            <TextField
              label="Password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={!!passwordError && !!password}
              helperText={password ? passwordError : ' '}
              required
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShow(!show)} edge="end" aria-label={show ? 'Hide password' : 'Show password'}>
                      {show ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Button className="liquid-tap" type="submit" size="large" variant="contained" disabled={busy || !valid} endIcon={<ArrowForward />}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </Box>

          <Button fullWidth onClick={() => navigate('/signup')} sx={{ mt: 1.5 }}>
            New to MediStock? Create an account
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
