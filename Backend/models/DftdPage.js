import mongoose from 'mongoose';

// The Designs From the Desk page. There is only one, edited by the Site Owner
const dftdPageSchema = new mongoose.Schema(
  {
    content: { type: mongoose.Schema.Types.Mixed, required: true },
    // Where its card sits under More work: how many projects come before it
    position: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('DftdPage', dftdPageSchema);
