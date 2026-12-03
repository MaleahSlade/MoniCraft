import { Router } from 'express';
import passport from 'passport';

const router = Router();

// GET /auth/github : sends the user to GitHub
router.get('/github', passport.authenticate('github'));

// GET /auth/github/callback : GitHub sends them back here
router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/auth/failed' }),
  (req, res) => res.json({ message: 'Logged in', username: req.user.username })
);

router.get('/failed', (req, res) => res.status(401).json({ message: 'GitHub login failed' }));

export default router;