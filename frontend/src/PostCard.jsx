import { useState } from 'react';
import { Card, CardHeader, CardContent, CardMedia, CardActions, Avatar, Button, Typography, Stack, TextField } from '@mui/material';
import { api } from './api';

export default function PostCard({ post, user, onChange }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const liked = post.likes.includes(user);

  const send = async (action, body) => {
    setBusy(true);
    try { onChange(await api(`/posts/${post._id}/${action}`, body)); if (action === 'comment') setText(''); }
    catch (e) { alert(e.message); }
    setBusy(false);
  };
  const like = () => {
    // show instantly, roll back if the request fails
    onChange({ ...post, likes: liked ? post.likes.filter((n) => n !== user) : [...post.likes, user] });
    api(`/posts/${post._id}/like`, {}).then(onChange).catch((e) => { onChange(post); alert(e.message); });
  };

  return (
    <Card>
      <CardHeader avatar={<Avatar>{post.username[0].toUpperCase()}</Avatar>} title={post.username}
        subheader={new Date(post.createdAt).toLocaleString()} />
      {post.text && <CardContent sx={{ pt: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{post.text}</CardContent>}
      {post.image && <CardMedia component="img" image={post.image} alt="Post" />}
      {post.likes.length > 0 && <Typography variant="caption" sx={{ px: 2 }}>Liked by {post.likes.join(', ')}</Typography>}
      <CardActions>
        <Button onClick={like}>{liked ? '♥' : '♡'} {post.likes.length} Likes</Button>
        <Button onClick={() => setOpen(!open)}>{post.comments.length} Comments</Button>
      </CardActions>
      {open && (
        <Stack spacing={1} sx={{ px: 2, pb: 2 }}>
          {post.comments.map((c) => <Typography key={c._id} variant="body2"><b>{c.username}</b> {c.text}</Typography>)}
          <Stack direction="row" spacing={1} component="form" onSubmit={(e) => { e.preventDefault(); send('comment', { text }); }}>
            <TextField size="small" fullWidth placeholder="Write a comment" value={text} onChange={(e) => setText(e.target.value)} />
            <Button type="submit" disabled={busy || !text.trim()}>Send</Button>
          </Stack>
        </Stack>
      )}
    </Card>
  );
}
