import { useState } from 'react';
import { Card, Stack, TextField, Button, Box, Alert } from '@mui/material';
import { api, compress } from './api';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    try { if (file) setImage(await compress(file)); } catch { setError('Could not read that image'); }
  };
  const submit = async () => {
    setBusy(true); setError('');
    try { onCreated(await api('/posts', { text, image })); setText(''); setImage(''); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };

  return (
    <Card sx={{ p: 2 }}>
      <Stack spacing={1}>
        <TextField multiline placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} />
        {image && <Box component="img" src={image} alt="Preview" sx={{ maxWidth: '100%', borderRadius: 1 }} />}
        {error && <Alert severity="error">{error}</Alert>}
        <Stack direction="row" justifyContent="space-between">
          <Button component="label">
            {image ? 'Change photo' : 'Add photo'}<input hidden type="file" accept="image/*" onChange={pick} />
          </Button>
          <Button variant="contained" onClick={submit} disabled={busy || (!text.trim() && !image)}>Post</Button>
        </Stack>
      </Stack>
    </Card>
  );
}
