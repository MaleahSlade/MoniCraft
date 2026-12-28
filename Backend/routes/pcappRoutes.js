import express from 'express';
import PcappPage from '../models/PcappPage.js';
import { authMiddleware, requireOwner } from '../utils/auth.js';

const router = express.Router();

// The shape of the page: 's' is text, 'n' is a percentage, [x] is a list of x
const video = { title: 's', url: 's', transcript: 's' };
const SHAPE = {
  title: 's',
  summary: 's',
  facts: [['s']],
  cardImages: ['s'],
  mainImage: 's',
  mainCaption: 's',
  chapters: [{ name: 's', text: 's', image: 's', alt: 's' }],
  responsibilities: [['s']],
  plainLanguage: { engineer: 's', everyone: 's' },
  campaign: {
    title: 's',
    percent: 'n',
    finished: 's',
    intro: 's',
    goal: 's',
    approach: 's',
    team: 's',
    results: [['s']],
    mainVideo: video,
    account: { name: 's', handle: 's' },
    feedNote: 's',
    posts: [{
      platform: 's', day: 's', image: 's', caption: 's', alt: 's',
      extraImages: [{ url: 's', alt: 's' }], // X posts can show up to four pictures
    }],
    storyDay: 's',
    story: [{ url: 's', alt: 's' }],
    carousels: [{ title: 's', day: 's', caption: 's', images: [{ url: 's', alt: 's' }] }],
    behindTheShot: { image: 's', alt: 's', points: [{ x: 'n', y: 'n', title: 's', text: 's' }] },
  },
  moreTitle: 's',
  moreIntro: 's',
  more: [{ url: 's', caption: 's' }],
  closingTitle: 's',
  closing: 's',
  closingLinkText: 's',
  closingLinkUrl: 's',
  references: [['s']],
  disclaimer: 's',
};

// Keeps only what the page knows about, so a bad request cannot break it
function fit(value, shape) {
  if (shape === 's') return typeof value === 'string' ? value.slice(0, 5000) : '';
  if (shape === 'n') return Math.min(100, Math.max(0, Number(value) || 0));
  if (Array.isArray(shape)) {
    return Array.isArray(value) ? value.slice(0, 60).map((item) => fit(item, shape[0])) : [];
  }
  return Object.fromEntries(Object.entries(shape).map(([key, part]) => [key, fit(value?.[key], part)]));
}

const handleError = (res, err) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
};

// GET /api/pcapp : anyone can view. content is null until the page is first saved
router.get('/', async (req, res) => {
  try {
    const page = await PcappPage.findOne();
    res.json({ content: page?.content ?? null });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/pcapp : Site Owner only. Pictures and videos are saved as links
router.put('/', authMiddleware, requireOwner, async (req, res) => {
  try {
    if (!req.body?.content?.campaign) {
      return res.status(400).json({ message: 'The page content is missing.' });
    }
    const content = fit(req.body.content, SHAPE);
    await PcappPage.findOneAndUpdate({}, { content }, { upsert: true });
    res.json({ content });
  } catch (err) {
    handleError(res, err);
  }
});

export default router;
