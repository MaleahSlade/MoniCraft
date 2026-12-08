import mongoose from 'mongoose';

const footerContentSchema = new mongoose.Schema(
  {
    // Every footer record uses the same key, so only one can ever exist
    key: { type: String, default: 'footer', unique: true },
    heading: { type: String, trim: true, maxlength: 80 },
    fullName: { type: String, trim: true, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, maxlength: 120 },
    linkedinUrl: { type: String, trim: true, maxlength: 300 },
    githubUrl: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

export default mongoose.model('FooterContent', footerContentSchema);