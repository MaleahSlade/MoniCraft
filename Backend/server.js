import 'dotenv/config';
import mongoose from 'mongoose';

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Maleah\'s MongoDB connected');
} catch (err) {
  console.error('Maleah\'s MongoDB connection failed:', err.message);
}
