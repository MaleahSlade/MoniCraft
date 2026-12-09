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
import cors from 'cors'; 

const app = express();

app.use(express.json());
app.use(passport.initialize());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/footer', footerRoutes);
app.use('/api/home', homeRoutes);

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  app.listen(3001, () => console.log("Maleah's server running on port 3001"));
} catch (err) {
  console.error('MongoDB connection failed:', err.message);
}