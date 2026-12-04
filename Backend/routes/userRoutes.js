import express from 'express';
import User from '../models/User.js';
import passport from '../config/passport.js';
import { signToken, authMiddleware } from '../utils/auth.js';

const router = express.Router();

// Only send safe fields back
const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  classification: user.classification,
});

// POST /api/users/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, classification } = req.body;
    if (!username || !email || !password || !classification) {
      return res.status(400).json({ message: 'Username, email, password, and classification are required.' });
    }
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'That email or username is already taken.' });
    }
    const user = await User.create({ username, email, password, classification });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ message: 'Incorrect email or password.' });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// GET /api/users/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(publicUser(user));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// GitHub login
router.get('/auth/github', passport.authenticate('github', { session: false }));

router.get(
  '/auth/github/callback',
  passport.authenticate('github', { session: false, failureRedirect: '/api/users/auth/failure' }),
  (req, res) => {
    const token = signToken(req.user);
    const clientUrl = process.env.CLIENT_REDIRECT_URL;
    // No frontend yet: show the token for testing
    if (!clientUrl) return res.json({ token });
    // The part after # isn't sent to servers
    res.redirect(`${clientUrl}#token=${token}`);
  }
);

router.get('/auth/failure', (req, res) => res.status(401).json({ message: 'GitHub login failed.' }));

export default router;
