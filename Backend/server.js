import 'dotenv/config'; // must stay first
import express from 'express';
import mongoose from 'mongoose';
import passport from './config/passport.js';
import userRoutes from './routes/userRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js'; 
import projectRoutes from './routes/projectRoutes.js';
import sectionRoutes from './routes/sectionRoutes.js';
import footerRoutes from './routes/footerRoutes.js';
import homeRoutes from './routes/homeRoutes.js';
import aboutRoutes from './routes/aboutRoutes.js';
import artRoutes from './routes/artRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import pcappRoutes from './routes/pcappRoutes.js';
import dftdRoutes from './routes/dftdRoutes.js';
import cors from 'cors'; 

const app = express();

// Render puts proxies in front of the server. Without this, every visitor looks like the
// same address and shares one login limit. Render's chain is 3 long; none when run locally
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? (process.env.RENDER ? 3 : 0)));

app.use(passport.initialize());
// CLIENT_URL can list several sites, separated by commas
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);
app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : {}));
// Pasted newsletter code is larger than the usual 100kb limit
app.use('/api/newsletter', express.json({ limit: '1mb' }), newsletterRoutes);
app.use(express.json());
app.use('/api/pcapp', pcappRoutes);
app.use('/api/dftd', dftdRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/footer', footerRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/about', aboutRoutes);
app.use('/api/art', artRoutes);

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  // Hosting services choose the port and pass it in PORT
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`Maleah's server running on port ${port}`));
} catch (err) {
  console.error('MongoDB connection failed:', err.message);
}