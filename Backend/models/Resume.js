import mongoose from 'mongoose';

// The resume on the About Me page. The file itself is kept in the database
const resumeSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'resume', unique: true }, // only one can exist
    fileName: { type: String, required: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);
