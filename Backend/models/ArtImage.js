import mongoose from 'mongoose';

// An uploaded artwork picture, kept apart so listing the pieces stays fast
const artImageSchema = new mongoose.Schema(
  {
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('ArtImage', artImageSchema);
