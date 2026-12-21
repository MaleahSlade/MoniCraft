import mongoose from 'mongoose';

// One image-and-text block on a project's own page
const sectionSchema = new mongoose.Schema(
  {
    image: { type: String, trim: true }, // image URL
    title: { type: String, trim: true },
    text: { type: String, trim: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['webdev', 'graphicart'], required: true },
    projectTitle: { type: String, trim: true },
    projectThumbnail: { type: String, required: true, trim: true }, // image URL
    // Extra preview images for the overview card (graphic design shows 1-4 in total)
    detailImages: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (images) => images.length <= 3,
        message: 'A project can have up to 4 preview images.',
      },
    },
    projectUrl: {
      type: String,
      trim: true,
      // Required for web dev, optional for graphic art
      required: function () {
        return this.category === 'webdev';
      },
    },
    repoUrl: { type: String, trim: true }, // code repository link (optional)
    projectDescription: { type: String, trim: true },
    // Shown only on the project's own page
    pageDescription: { type: String, trim: true },
    sections: [sectionSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
