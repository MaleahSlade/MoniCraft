import express from 'express';
import Testimonial from '../models/Testimonial.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

// GET /api/testimonials : anyone can read
router.get('/', async (req, res) => {
  try {
    const testimonials = await Testimonial.find()
      .populate('user', 'username classification')
      .sort({ createdAt: -1 });
    res.json(testimonials);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// POST /api/testimonials : logged-in users only
router.post('/', authMiddleware, async (req, res) => {
  try {
    const created = await Testimonial.create({
      user: req.user._id, // from the token, not the request body
      testimonial: req.body.testimonial,
    });
    res.status(201).json(created);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// DELETE /api/testimonials/:id : Site Owner only
router.delete('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const deleted = await Testimonial.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found.' });
    res.json({ message: 'Deleted.' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid testimonial ID.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/testimonials/:id : only the author can edit
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const found = await Testimonial.findById(req.params.id);
    if (!found) return res.status(404).json({ message: 'Not found.' });

    if (found.user.toString() !== req.user._id) {
      return res.status(403).json({ message: 'You can only edit your own testimonial.' });
    }

    found.testimonial = req.body?.testimonial; // only the text can change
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

export default router;
