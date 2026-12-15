import express from 'express';
import AboutContent from '../models/AboutContent.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

const FIELDS = ['title', 'subtitle', 'body', 'photo'];
const REQUIRED = ['title', 'subtitle']; // body and photo may be left blank

// What we send back. null means "nothing saved, use the default".
const shape = (content) =>
  Object.fromEntries(FIELDS.map((f) => [f, content?.[f] ?? null]));

// GET /api/about : anyone can read
router.get('/', async (req, res) => {
  try {
    const content = await AboutContent.findOne({ key: 'about' });
    res.json(shape(content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/about : Site Owner only
router.put('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    const body = req.body ?? {};
    const set = {};

    for (const field of FIELDS) {
      if (body[field] === undefined) continue;
      if (typeof body[field] !== 'string') {
        return res.status(400).json({ message: `The ${field} must be text.` });
      }
      if (REQUIRED.includes(field) && !body[field].trim()) {
        return res.status(400).json({ message: `The ${field} cannot be empty.` });
      }
      set[field] = body[field].trim();
    }

    if (!Object.keys(set).length) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const content = await AboutContent.findOneAndUpdate(
      { key: 'about' },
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
