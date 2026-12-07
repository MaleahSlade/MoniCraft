import mongoose from 'mongoose';

const sectionContentSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      enum: ['webdev', 'graphicart'],
      required: true,
      unique: true, // only one description per section
    },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('SectionContent', sectionContentSchema);