import express from 'express';
import mongoose from 'mongoose';
import ArtPiece from '../models/ArtPiece.js';
import ArtImage from '../models/ArtImage.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

// Only these fields can be set from a request
const FIELDS = ['category', 'title', 'caption', 'image'];
const pickFields = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const handleError = (res, err) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// Delete an uploaded picture once no piece uses it
const removeUpload = async (image) => {
  const id = image?.match(/^\/art\/images\/([a-f0-9]{24})$/i)?.[1];
  if (id && !(await ArtPiece.exists({ image }))) await ArtImage.findByIdAndDelete(id);
};

// GET /api/art : anyone can view
router.get('/', async (req, res) => {
  try {
    res.json(await ArtPiece.find().sort({ order: 1, createdAt: -1 }));
  } catch (err) {
    handleError(res, err);
  }
});

// GET /api/art/images/:id : an uploaded picture
router.get('/images/:id', async (req, res) => {
  try {
    const picture = await ArtImage.findById(req.params.id);
    if (!picture) return res.status(404).json({ message: 'Image not found.' });
    res.set({
      'Content-Type': picture.contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable', // a new upload gets a new address
    });
    res.send(picture.data);
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/art/images : Site Owner only. The body is a JPEG or PNG file
router.post(
  '/images',
  authMiddleware,
  requireOwner,
  express.raw({ type: 'application/octet-stream', limit: '5mb' }),
  async (req, res) => {
    try {
      const data = req.body;
      const start = Buffer.isBuffer(data) ? data.toString('hex', 0, 4) : '';
      const contentType = start.startsWith('ffd8ff') ? 'image/jpeg' : start === '89504e47' ? 'image/png' : null;
      if (!contentType) return res.status(400).json({ message: 'Please choose a picture.' });
      const picture = await ArtImage.create({ contentType, data });
      res.status(201).json({ image: `/art/images/${picture._id}` });
    } catch (err) {
      handleError(res, err);
    }
  }
);

// POST /api/art : Site Owner only
router.post('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    res.status(201).json(await ArtPiece.create(pickFields(req.body)));
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/art/order : Site Owner only (must stay above /:id)
router.put('/order', authMiddleware, requireOwner, async (req, res) => {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string' && mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: 'A list of IDs is required.' });
    }
    await ArtPiece.bulkWrite(
      ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { order } } }))
    );
    res.json({ message: 'Order saved.' });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/art/:id : Site Owner only
router.put('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const piece = await ArtPiece.findById(req.params.id);
    if (!piece) return res.status(404).json({ message: 'Piece not found.' });
    const oldImage = piece.image;
    piece.set(pickFields(req.body));
    await piece.save();
    if (oldImage !== piece.image) await removeUpload(oldImage);
    res.json(piece);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/art/:id : Site Owner only
router.delete('/:id', authMiddleware, requireOwner, async (req, res) => {
  try {
    const piece = await ArtPiece.findByIdAndDelete(req.params.id);
    if (!piece) return res.status(404).json({ message: 'Piece not found.' });
    await removeUpload(piece.image);
    res.json({ message: 'Deleted.' });
  } catch (err) {
    handleError(res, err);
  }
});

// A picture over the size limit ends up here
router.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'The picture must be 5 MB or smaller.' });
  }
  next(err);
});

export default router;
