import express from 'express';
import SectionContent from '../models/SectionContent.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();
const SECTIONS = ['webdev', 'graphicart', 'fineart'];

// Reject anything that isn't a real section
const validateSection = (req, res, next) => {
  if (!SECTIONS.includes(req.params.section)) {
    return res.status(404).json({ message: 'Unknown section.' });
  }
  next();
};

// What we send back. null means "nothing custom saved, use the default".
const shape = (section, content) => ({
  section,
  title: content?.title ?? null,
  description: content?.description ?? null,
});

// GET /api/sections/:section : anyone can read
router.get('/:section', validateSection, async (req, res) => {
  try {
    const content = await SectionContent.findOne({ section: req.params.section });
    res.json(shape(req.params.section, content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/sections/:section : Site Owner only
// Send title, description, or both. Only what you send is changed.
router.put('/:section', authMiddleware, requireOwner, validateSection, async (req, res) => {
  try {
    const { title, description } = req.body ?? {};
    const update = {};

    for (const [field, value] of Object.entries({ title, description })) {
      if (value === undefined) continue;
      if (typeof value !== 'string' || !value.trim()) {
        return res.status(400).json({ message: `The ${field} cannot be empty.` });
      }
      update[field] = value.trim();
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const content = await SectionContent.findOneAndUpdate(
      { section: req.params.section },
      update,
      { new: true, upsert: true, runValidators: true }
    );
    res.json(shape(req.params.section, content));
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// DELETE /api/sections/:section : Site Owner only
// Removes the custom DESCRIPTION only. Headings can never be deleted.
router.delete('/:section', authMiddleware, requireOwner, validateSection, async (req, res) => {
  try {
    const content = await SectionContent.findOneAndUpdate(
      { section: req.params.section },
      { $unset: { description: 1 } },
      { new: true }
    );
    res.json(shape(req.params.section, content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

export default router;