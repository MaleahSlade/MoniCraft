import express from 'express';
import Testimonial from '../models/Testimonial.js';
import User from '../models/User.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

const AUTHOR_FIELDS = 'firstName lastName username classification';

const isSiteOwner = async (userId) =>
  (await User.findById(userId))?.classification === 'Site Owner';

// The author or the Site Owner may change a testimonial
const canChange = async (testimonial, userId) => {
  const user = await User.findById(userId);
  if (!user) return false;
  return user.classification === 'Site Owner' || testimonial.user.toString() === user.id;
};

// Saves the writer's first and last name on their account
const saveName = async (userId, { firstName, lastName } = {}) => {
  const user = await User.findById(userId);
  if (!user) return false;
  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  if (!user.firstName || !user.lastName) return false;
  await user.save();
  return true;
};
const NAME_NEEDED = { message: 'First name and last name are required.' };

const list = (filter) =>
  Testimonial.find(filter).populate('user', AUTHOR_FIELDS).sort({ createdAt: -1 });

const fail = (res, err) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid testimonial ID.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// GET /api/testimonials : anyone can read, approved ones only
router.get('/', async (req, res) => {
  try {
    res.json(await list({ status: { $ne: 'pending' } }));
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/testimonials/mine : your own, including one still pending
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const [mine] = await list({ user: req.user._id });
    res.json(mine ?? null);
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/testimonials/all : Site Owner only, to review
router.get('/all', authMiddleware, requireOwner, async (req, res) => {
  try {
    res.json(await list({}));
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/testimonials/:id/approve : Site Owner only
router.put('/:id/approve', authMiddleware, requireOwner, async (req, res) => {
  try {
    const found = await Testimonial.findById(req.params.id);
    if (!found) return res.status(404).json({ message: 'Not found.' });
    // If the writer changed it after the owner loaded the page, review it again
    if (req.body?.testimonial !== found.testimonial) {
      return res.status(409).json({ message: 'This testimonial changed. Please read it again.' });
    }
    found.status = 'approved';
    await found.save();
    res.json(found);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/testimonials : logged-in users only
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (!(await saveName(req.user._id, req.body))) return res.status(400).json(NAME_NEEDED);
    const created = await Testimonial.create({
      user: req.user._id, // from the token, not the request body
      testimonial: req.body.testimonial,
      // Decided here, never taken from the request
      status: (await isSiteOwner(req.user._id)) ? 'approved' : 'pending',
    });
    res.status(201).json(created);
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/testimonials/:id : author or Site Owner
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const found = await Testimonial.findById(req.params.id);
    if (!found) return res.status(404).json({ message: 'Not found.' });

    if (!(await canChange(found, req.user._id))) {
      return res.status(403).json({ message: 'You can only edit your own testimonial.' });
    }

    const own = found.user.toString() === req.user._id;
    if (own && !(await saveName(req.user._id, req.body))) return res.status(400).json(NAME_NEEDED);
    found.testimonial = req.body?.testimonial; // only the text can change
    // An edit by anyone but the Site Owner needs approval again
    if (!(await isSiteOwner(req.user._id))) found.status = 'pending';
    await found.save();
    res.json(found);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid testimonial ID.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// DELETE /api/testimonials/:id : author or Site Owner
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const found = await Testimonial.findById(req.params.id);
    if (!found) return res.status(404).json({ message: 'Not found.' });

    if (!(await canChange(found, req.user._id))) {
      return res.status(403).json({ message: 'You can only delete your own testimonial.' });
    }

    await found.deleteOne();
    res.json({ message: 'Deleted.' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid testimonial ID.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

export default router;
