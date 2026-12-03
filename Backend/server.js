import 'dotenv/config'; // must stay first
import express from 'express';
import session from 'express-session';
import mongoose from 'mongoose';
import passport from './config/passport.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());

app.use('/auth', authRoutes);

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  app.listen(3000, () => console.log("Maleah's server running on port 3000"));
} catch (err) {
  console.error('MongoDB connection failed:', err.message);
}