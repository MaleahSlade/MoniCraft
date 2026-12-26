import express from 'express';
import User from '../models/User.js';
import Testimonial from '../models/Testimonial.js';
import passport from '../config/passport.js';
import { signToken, authMiddleware, requireOwner } from '../utils/auth.js';
//Rate limiting stops someone from guessing by trying thousands of times.
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Max 10 login or register attempts per IP every 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many attempts. Please try again later.' },
});




// Only send safe fields back
const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
  classification: user.classification,
});

// POST /api/users/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;
    if (!firstName?.trim() || !lastName?.trim() || !username || !email || !password) {
      return res.status(400).json({ message: 'First name, last name, username, email, and password are required.' });
    }
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'That email or username is already taken.' });
    }
    const user = await User.create({ firstName, lastName, username, email, password });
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
router.post('/login', authLimiter, async (req, res) => {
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

// ----- Site Owner only: manage users -----
const handleError = (res, err) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid user ID.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(400).json({ message: 'That email or username is already taken.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// GET /api/users : list all users
router.get('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    const users = await User.find().select('username firstName lastName email classification');
    res.json(users);
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/users/:id : edit names, username or email (not classification)
router.put('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { username, email, firstName, lastName } = req.body ?? {};
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (username !== undefined) user.username = username;
    if (email !== undefined) user.email = email;
    await user.save();
    res.json(publicUser(user));
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/users/:id : remove a user and their testimonials
router.delete('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    if (req.params.id === req.user._id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    await Testimonial.deleteMany({ user: user._id });
    await user.deleteOne();
    res.json({ message: 'User deleted.' });
  } catch (err) {
    handleError(res, err);
  }
});

export default router;
