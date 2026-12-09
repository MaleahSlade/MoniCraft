import express from 'express';
import HomeContent from '../models/HomeContent.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

const FIELDS = ['title', 'subtitle', 'professionalTitle'];

// What we send back. null means "nothing saved, use the default".
const shape = (content) => ({
  title: content?.title ?? null,
  subtitle: content?.subtitle ?? null,
  professionalTitle: content?.professionalTitle ?? null,
});

// GET /api/home : anyone can read
router.get('/', async (req, res) => {
  try {
    const content = await HomeContent.findOne({ key: 'home' });
    res.json(shape(content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/home : Site Owner only
router.put('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    const body = req.body ?? {};
    const set = {};

    // Each can be changed, but never blank
    for (const field of FIELDS) {
      if (body[field] === undefined) continue;
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        return res.status(400).json({ message: `The ${field} cannot be empty.` });
      }
      set[field] = body[field].trim();
    }

    if (!Object.keys(set).length) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const content = await HomeContent.findOneAndUpdate(
      { key: 'home' },
      { $set: set },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(shape(content));
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

export default router;
