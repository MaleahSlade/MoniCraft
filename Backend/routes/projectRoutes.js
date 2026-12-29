import express from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

// Only these fields can be set from a request
const FIELDS = ['category', 'projectTitle', 'projectThumbnail', 'detailImages',
  'projectUrl', 'repoUrl', 'newsletter',
  'projectDescription',
  'pageDescription', 'sections', 'caseStudy', 'graphic', 'nextSteps'];

const pickFields = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const handleError = (res, err) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid project ID.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// GET /api/projects (optionally ?category=webdev) : anyone can view
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = typeof category === 'string' ? { category } : {};
    const projects = await Project.find(filter)
      .populate('user', 'username')
      .sort({ order: 1, createdAt: -1 });
    res.json(projects);
  } catch (err) {
    handleError(res, err);
  }
});

// GET /api/projects/:id : anyone can view
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('user', 'username');
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    res.json(project);
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/projects : Site Owner only
router.post('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    const project = await Project.create({ ...pickFields(req.body), user: req.user._id });
    res.status(201).json(project);
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/projects/order : Site Owner only. Send the project IDs in the order to show them
// (must stay above /:id, or "order" would be read as a project ID)
router.put('/order', authMiddleware, requireOwner, async (req, res) => {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string' && mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: 'A list of project IDs is required.' });
    }
    await Project.bulkWrite(
      ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { order } } }))
    );
    res.json({ message: 'Order saved.' });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/projects/:id : Site Owner only
router.put('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    project.set(pickFields(req.body));
    await project.save();
    res.json(project);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/projects/:id : Site Owner only
router.delete('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    res.json({ message: 'Deleted.' });
  } catch (err) {
    handleError(res, err);
  }
});

export default router;
