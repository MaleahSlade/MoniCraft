import express from 'express';
import DftdPage from '../models/DftdPage.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';
import fit from '../utils/fit.js';

const router = express.Router();

const picture = { url: 's', alt: 's' };
const SHAPE = {
  cardImage: 's',
  title: 's',
  summary: 's',
  facts: [['s']],
  mainImage: picture,
  stats: { sales: 's', rating: 's', reviews: 's', cities: 's', countries: 's', countryNames: 's' },
  reviews: [{ image: 's', quote: 's', name: 's', stars: 's' }],
  steps: [{ name: 's', text: 's', image: 's', alt: 's' }],
  designsIntro: 's',
  designs: [picture],
  handled: [['s']],
  marketingIntro: 's',
  videos: [{ url: 's', alt: 's', platform: 's', caption: 's' }],
  market: { intro: 's', photo: picture, details: 's', screenshots: [picture] },
};

const handleError = (res, err) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// GET /api/dftd : anyone can view. content is null until the page is first saved
router.get('/', async (req, res) => {
  try {
    const page = await DftdPage.findOne();
    res.json({ content: page?.content ?? null, position: page?.position ?? 0 });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/dftd : Site Owner only. Pictures and videos are saved as links
router.put('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    if (!req.body?.content?.stats) {
      return res.status(400).json({ message: 'The page content is missing.' });
    }
    const content = fit(req.body.content, SHAPE);
    await DftdPage.findOneAndUpdate({}, { content }, { upsert: true });
    res.json({ content });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/dftd/position : Site Owner only. Saved apart from the content, so neither overwrites the other
router.put('/position', authMiddleware, requireOwner, async (req, res) => {
  try {
    const { position } = req.body ?? {};
    if (!Number.isInteger(position) || position < 0) {
      return res.status(400).json({ message: 'A position is required.' });
    }
    await DftdPage.updateOne({}, { position }, { upsert: true });
    res.json({ position });
  } catch (err) {
    handleError(res, err);
  }
});

export default router;
