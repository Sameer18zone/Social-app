import { useState } from 'react';
import { Container, Card, Stack, TextField, Button, Typography, Alert } from '@mui/material';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      onLogin(await api(signup ? '/signup' : '/login', Object.fromEntries(new FormData(e.target))));
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <Container maxWidth="xs" sx={{ pt: 8 }}>
      <Card sx={{ p: 3 }}>
        <Stack spacing={2} component="form" onSubmit={submit}>
          <Typography variant="h5">{signup ? 'Create account' : 'Log in'}</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {signup && <TextField name="username" label="Username" required />}
          <TextField name="email" type="email" label="Email" required />
          <TextField name="password" type="password" label="Password" required />
          <Button type="submit" variant="contained" disabled={busy}>{signup ? 'Sign up' : 'Log in'}</Button>
          <Button onClick={() => { setSignup(!signup); setError(''); }}>
            {signup ? 'I already have an account' : 'Create a new account'}
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}
