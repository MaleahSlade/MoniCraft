import mongoose from 'mongoose';

// One issue of the MS 447 PTA newsletter
const newsletterIssueSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD
    preview: { type: String, trim: true }, // first line shown in the inbox list
    html: { type: String, required: true }, // the newsletter code as pasted
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('NewsletterIssue', newsletterIssueSchema);
