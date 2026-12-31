import mongoose from 'mongoose';

// The Designs From the Desk page. There is only one, edited by the Site Owner
const dftdPageSchema = new mongoose.Schema(
  { content: { type: mongoose.Schema.Types.Mixed, required: true } },
  { timestamps: true, minimize: false }
);

export default mongoose.model('DftdPage', dftdPageSchema);
