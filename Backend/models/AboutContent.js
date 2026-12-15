import mongoose from 'mongoose';

const aboutContentSchema = new mongoose.Schema(
  {
    // Every about record uses the same key, so only one can ever exist
    key: { type: String, default: 'about', unique: true },
    title: { type: String, trim: true, maxlength: 80 },
    subtitle: { type: String, trim: true, maxlength: 100 },
    body: { type: String, trim: true, maxlength: 10000 },
    photo: { type: String, trim: true }, // image URL, optional
  },
  { timestamps: true }
);

export default mongoose.model('AboutContent', aboutContentSchema);
