import mongoose from 'mongoose';

const homeContentSchema = new mongoose.Schema(
  {
    // Every home record uses the same key, so only one can ever exist
    key: { type: String, default: 'home', unique: true },
    title: { type: String, trim: true, maxlength: 80 },
    subtitle: { type: String, trim: true, maxlength: 100 },
    professionalTitle: { type: String, trim: true, maxlength: 100 },
  },
  { timestamps: true }
);

export default mongoose.model('HomeContent', homeContentSchema);
