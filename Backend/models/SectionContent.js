import mongoose from 'mongoose';

const sectionContentSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      enum: ['webdev', 'graphicart', 'fineart'],
      required: true,
      unique: true, // only one record per section
    },
    // Both are optional: when missing, the site falls back to its default text
    title: { type: String, trim: true, maxlength: 80 },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('SectionContent', sectionContentSchema);