import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Only two collections: users and posts
const User = mongoose.model('User', new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}));
const Post = mongoose.model('Post', new mongoose.Schema({
  username: String,
  text: { type: String, default: '', maxlength: 2000 },
  image: { type: String, default: '' }, // compressed data URL
  likes: [String],
  comments: [{ username: String, text: String }],
}, { timestamps: true }));

const app = express();
app.use(cors());
app.use(express.json({ limit: '3mb' }));

const fail = (res, message, code = 400) => res.status(code).json({ message });
const session = (user) => ({
  username: user.username,
  token: jwt.sign({ username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' }),
});
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch { fail(res, 'Please log in again', 401); }
};

app.post('/api/signup', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username?.trim() || !email?.trim() || !(password?.length >= 6))
    return fail(res, 'Enter username, email and a password of 6+ characters');
  try {
    const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json(session(user));
  } catch (e) {
    if (e.code !== 11000) throw e;
    fail(res, 'Username or email already taken');
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return fail(res, 'Wrong email or password');
  res.json(session(user));
});

// Public feed with pagination
app.get('/api/posts', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1), limit = 10;
  const posts = await Post.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit + 1);
  res.json({ posts: posts.slice(0, limit), hasMore: posts.length > limit });
});

app.post('/api/posts', auth, async (req, res) => {
  const { text = '', image = '' } = req.body;
  if (!text.trim() && !image) return fail(res, 'Add text or an image');
  if (image && !image.startsWith('data:image/')) return fail(res, 'Invalid image');
  res.status(201).json(await Post.create({ username: req.user.username, text: text.trim(), image }));
});

app.post('/api/posts/:id/like', auth, async (req, res) => {
  const { id } = req.params, name = req.user.username;
  const post =
    (await Post.findOneAndUpdate({ _id: id, likes: name }, { $pull: { likes: name } }, { new: true })) ||
    (await Post.findByIdAndUpdate(id, { $addToSet: { likes: name } }, { new: true }));
  post ? res.json(post) : fail(res, 'Post not found', 404);
});

app.post('/api/posts/:id/comment', auth, async (req, res) => {
  const text = req.body.text?.trim();
  if (!text) return fail(res, 'Comment is empty');
  const post = await Post.findByIdAndUpdate(req.params.id,
    { $push: { comments: { username: req.user.username, text } } }, { new: true });
  post ? res.json(post) : fail(res, 'Post not found', 404);
});

app.use((err, req, res, next) => fail(res, 'Something went wrong', err.status || 500));

await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('Server running'));
