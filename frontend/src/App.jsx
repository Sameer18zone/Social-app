import { useEffect, useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Stack, Alert } from '@mui/material';
import { api } from './api';
import Auth from './Auth';
import CreatePost from './CreatePost';
import PostCard from './PostCard';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('username'));
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');

  const load = async (p) => {
    try {
      const data = await api(`/posts?page=${p}`);
      // skip duplicates when new posts shift the pages
      setPosts((old) => p === 1 ? data.posts : [...old, ...data.posts.filter((n) => !old.some((o) => o._id === n._id))]);
      setPage(p); setHasMore(data.hasMore); setError('');
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { if (user) load(1); }, [user]);

  const login = ({ token, username }) => {
    localStorage.setItem('token', token); localStorage.setItem('username', username); setUser(username);
  };
  const logout = () => { localStorage.clear(); setUser(null); setPosts([]); };
  const update = (post) => setPosts((old) => old.map((p) => p._id === post._id ? post : p));

  if (!user) return <Auth onLogin={login} />;
  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>Social</Typography>
          <Typography sx={{ mr: 1 }}>{user}</Typography>
          <Button color="inherit" onClick={logout}>Log out</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2 }}>
        <Stack spacing={2}>
          <CreatePost onCreated={(p) => setPosts((old) => [p, ...old])} />
          {error && <Alert severity="error">{error}</Alert>}
          {posts.map((p) => <PostCard key={p._id} post={p} user={user} onChange={update} />)}
          {!posts.length && !error && <Typography align="center">No posts yet. Create the first one.</Typography>}
          {hasMore && <Button onClick={() => load(page + 1)}>Load more</Button>}
        </Stack>
      </Container>
    </>
  );
}
