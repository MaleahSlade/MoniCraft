// Route protection: only lets logged-in users through
export function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: 'Please log in' });
}