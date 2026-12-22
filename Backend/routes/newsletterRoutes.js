import express from 'express';
import NewsletterIssue from '../models/NewsletterIssue.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

// Only these fields can be set from a request
const FIELDS = ['subject', 'date', 'preview', 'html', 'published'];

const pickFields = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const handleError = (res, err) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid issue.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// Lists leave out the newsletter code, so the inbox loads quickly
const list = (filter) =>
  NewsletterIssue.find(filter).select('-html').sort({ date: -1, createdAt: -1 });

const sendOne = async (res, filter) => {
  const issue = await NewsletterIssue.findOne(filter);
  if (!issue) return res.status(404).json({ message: 'Issue not found.' });
  res.json(issue);
};

// Site Owner only: drafts included
router.get('/all', authMiddleware, requireOwner, async (req, res) => {
  try {
    res.json(await list({}));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/all/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    await sendOne(res, { _id: req.params.id });
  } catch (err) {
    handleError(res, err);
  }
});

// Anyone: published issues only
router.get('/', async (req, res) => {
  try {
    res.json(await list({ published: true }));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id', async (req, res) => {
  try {
    await sendOne(res, { _id: req.params.id, published: true });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    res.status(201).json(await NewsletterIssue.create(pickFields(req.body)));
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const issue = await NewsletterIssue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });
    issue.set(pickFields(req.body));
    await issue.save();
    res.json(issue);
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const issue = await NewsletterIssue.findByIdAndDelete(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });
    res.json({ message: 'Deleted.' });
  } catch (err) {
    handleError(res, err);
  }
});

export default router;
