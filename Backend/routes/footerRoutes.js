import express from 'express';
import FooterContent from '../models/FooterContent.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/\S+$/i;

// What we send back. null means "nothing saved".
const shape = (content) => ({
  heading: content?.heading ?? null,
  fullName: content?.fullName ?? null,
  email: content?.email ?? null,
  linkedinUrl: content?.linkedinUrl ?? null,
  githubUrl: content?.githubUrl ?? null,
});

// GET /api/footer : anyone can read
router.get('/', async (req, res) => {
  try {
    const content = await FooterContent.findOne({ key: 'footer' });
    res.json(shape(content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/footer : Site Owner only
router.put('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    const body = req.body ?? {};
    const set = {};
    const unset = {};

    // Heading and name: can be changed, but never blank
    for (const field of ['heading', 'fullName']) {
      if (body[field] === undefined) continue;
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        return res.status(400).json({ message: `The ${field} cannot be empty.` });
      }
      set[field] = body[field].trim();
    }

    // Contact lines: optional. A blank value removes the line.
    const optional = {
      email: { pattern: EMAIL_PATTERN, message: 'Please enter a valid email address.' },
      linkedinUrl: { pattern: URL_PATTERN, message: 'The LinkedIn link must start with http:// or https://' },
      githubUrl: { pattern: URL_PATTERN, message: 'The GitHub link must start with http:// or https://' },
    };

    for (const [field, rule] of Object.entries(optional)) {
      if (body[field] === undefined) continue;
      if (typeof body[field] !== 'string') {
        return res.status(400).json({ message: `The ${field} must be text.` });
      }
      const value = body[field].trim();
      if (!value) {
        unset[field] = 1;
        continue;
      }
      if (!rule.pattern.test(value)) {
        return res.status(400).json({ message: rule.message });
      }
      set[field] = value;
    }

    const update = {};
    if (Object.keys(set).length) update.$set = set;
    if (Object.keys(unset).length) update.$unset = unset;
    if (!update.$set && !update.$unset) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const content = await FooterContent.findOneAndUpdate({ key: 'footer' }, update, {
      new: true,
      upsert: true,
      runValidators: true,
    });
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