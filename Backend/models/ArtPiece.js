import mongoose from 'mongoose';

export const ART_CATEGORIES = ['charcoal', 'collage', 'mixedmedia'];

// One artwork on the Fine Art page
const artPieceSchema = new mongoose.Schema(
  {
    category: { type: String, enum: ART_CATEGORIES, required: true },
    title: { type: String, trim: true, maxlength: 100 }, // optional
    caption: { type: String, trim: true, maxlength: 500 }, // optional
    // A web link, or /art/images/<id> for a picture uploaded to this site
    image: {
      type: String,
      required: true,
      trim: true,
      match: [/^(https?:\/\/|\/art\/images\/[a-f0-9]{24}$)/i, 'The image must be a web link or an upload.'],
    },
    order: { type: Number }, // new pieces have none and show first
  },
  { timestamps: true }
);

export default mongoose.model('ArtPiece', artPieceSchema);
