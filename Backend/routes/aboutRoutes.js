import express from 'express';
import AboutContent from '../models/AboutContent.js';
import Resume from '../models/Resume.js';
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

// ---------- Resume ----------

// Allowed files. Each is checked by its first bytes, not just its name
const TYPES = [
  { ext: ['pdf'], type: 'application/pdf', start: '25504446' },
  { ext: ['png'], type: 'image/png', start: '89504e47' },
  { ext: ['jpg', 'jpeg'], type: 'image/jpeg', start: 'ffd8ff' },
  { ext: ['doc'], type: 'application/msword', start: 'd0cf11e0' },
  { ext: ['docx'], type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', start: '504b0304' },
];

const readUpload = express.raw({ type: 'application/octet-stream', limit: '5mb' });

// GET /api/about/resume/info : is there a resume? (null if not)
router.get('/resume/info', async (req, res) => {
  try {
    const resume = await Resume.findOne({ key: 'resume' }).select('fileName contentType updatedAt');
    if (!resume) return res.json(null);
    const { fileName, contentType, updatedAt } = resume;
    res.json({ fileName, contentType, updatedAt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// GET /api/about/resume : view it. Add ?download=1 to save it
router.get('/resume', async (req, res) => {
  try {
    const resume = await Resume.findOne({ key: 'resume' });
    if (!resume) return res.status(404).json({ message: 'No resume yet.' });
    const how = req.query.download ? 'attachment' : 'inline';
    res.set({
      'Content-Type': resume.contentType,
      'Content-Disposition': `${how}; filename*=UTF-8''${encodeURIComponent(resume.fileName).replace(/'/g, '%27')}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    });
    res.send(resume.data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// PUT /api/about/resume?name=file.pdf : Site Owner only. The body is the file
router.put('/resume', authMiddleware, requireOwner, readUpload, async (req, res) => {
  try {
    const fileName = typeof req.query.name === 'string' ? req.query.name.trim().slice(-150) : '';
    const ext = fileName.split('.').pop().toLowerCase();
    const match = TYPES.find((t) => t.ext.includes(ext));
    const data = req.body;
    if (!match || !Buffer.isBuffer(data) || !data.toString('hex', 0, 4).startsWith(match.start)) {
      return res.status(400).json({ message: 'Please choose a PDF, DOC, DOCX, JPEG or PNG file.' });
    }
    const saved = await Resume.findOneAndUpdate(
      { key: 'resume' },
      { $set: { fileName, contentType: match.type, data } },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ fileName: saved.fileName, contentType: saved.contentType, updatedAt: saved.updatedAt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// DELETE /api/about/resume : Site Owner only
router.delete('/resume', authMiddleware, requireOwner, async (req, res) => {
  try {
    await Resume.deleteOne({ key: 'resume' });
    res.json({ message: 'Removed.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong.' });
  }
});

// A file over the size limit ends up here
router.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'The file must be 5 MB or smaller.' });
  }
  next(err);
});

export default router;
