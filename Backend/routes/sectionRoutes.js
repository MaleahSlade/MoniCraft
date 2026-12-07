import express from 'express';
import SectionContent from '../models/SectionContent.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();
const SECTIONS = ['webdev', 'graphicart'];

// Reject anything that isn't a real section
const validateSection = (req, res, next) => {
  if (!SECTIONS.includes(req.params.section)) {
    return res.status(404).json({ message: 'Unknown section.' });
  }
  next();
};

// GET /api/sections/:section : anyone can read
// description is null when no custom text has been saved
router.get('/:section', validateSection, async (req, res) => {
  try {
    const content = await SectionContent.findOne({ section: req.params.section });
    res.json({ section: req.params.section, description: content?.description ?? null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/sections/:section : Site Owner only (creates it the first time, edits after)
router.put('/:section', authMiddleware, requireOwner, validateSection, async (req, res) => {
  try {
    const description = req.body?.description;
    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Description is required.' });
    }

    const content = await SectionContent.findOneAndUpdate(
      { section: req.params.section },
      { description: description.trim() },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ section: content.section, description: content.description });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// DELETE /api/sections/:section : Site Owner only (the page goes back to its default text)
router.delete('/:section', authMiddleware, requireOwner, validateSection, async (req, res) => {
  try {
    await SectionContent.findOneAndDelete({ section: req.params.section });
    res.json({ message: 'Deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

export default router;