import mongoose from 'mongoose';

// One image-and-text block on a project's own page
const sectionSchema = new mongoose.Schema(
  {
    image: { type: String, trim: true }, // image URL
    title: { type: String, trim: true },
    text: { type: String, trim: true },
    link: { type: String, trim: true }, // where the image goes when clicked (optional)
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['webdev', 'graphicart'], required: true },
    projectTitle: { type: String, trim: true },
    // Position on its category page, set by the Site Owner. New projects have none and show first
    order: { type: Number },
    projectThumbnail: { type: String, required: true, trim: true }, // image URL
    // Extra images for a graphic design project page (up to 4 with the thumbnail)
    detailImages: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (images) => images.length <= 3,
        message: 'A project can have up to 4 images here.',
      },
    },
    // The MS 447 newsletter project: View Live Project opens the newsletter page on this site
    newsletter: { type: Boolean, default: false },
    projectUrl: {
      type: String,
      trim: true,
      // Required for web dev (except the newsletter), optional for graphic art
      required: function () {
        return this.category === 'webdev' && !this.newsletter;
      },
    },
    repoUrl: { type: String, trim: true }, // code repository link (optional)
    projectDescription: { type: String, trim: true },
    // Shown only on the project's own page
    pageDescription: { type: String, trim: true },
    sections: [sectionSchema],
    // Graphic design project page (all optional; empty parts are not shown)
    graphic: {
      client: { type: String, trim: true },
      role: { type: String, trim: true },
      process: { type: String, trim: true }, // How I made it
      quote: { type: String, trim: true },
      quoteBy: { type: String, trim: true },
      request: { type: String, trim: true }, // what the client asked me to change
      response: { type: String, trim: true }, // what I did
    },
    // Web development: ideas not built yet, shown at the bottom of the page (optional)
    nextSteps: {
      intro: { type: String, trim: true },
      items: [sectionSchema],
    },
    // Web development case study (all optional; empty parts are not shown)
    caseStudy: {
      heroImage: { type: String, trim: true }, // large image URL at the top
      role: { type: String, trim: true },
      collaborator: { type: String, trim: true },
      problem: { type: String, trim: true },
      iterations: [{ _id: false, feedback: { type: String, trim: true }, change: { type: String, trim: true } }],
      challenge: { type: String, trim: true },
      tried: { type: String, trim: true },
      fix: { type: String, trim: true },
      quote: { type: String, trim: true },
      quoteBy: { type: String, trim: true }, // who said the quote
      outcome: { type: String, trim: true },
      next: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
