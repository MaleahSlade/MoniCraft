import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['webdev', 'graphicart'], required: true },
    projectTitle: { type: String, trim: true },
    projectThumbnail: { type: String, required: true, trim: true }, // image URL
    projectUrl: {
      type: String,
      trim: true,
      // Required for web dev, optional for graphic art
      required: function () {
        return this.category === 'webdev';
      },
    },
    projectDescription: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
