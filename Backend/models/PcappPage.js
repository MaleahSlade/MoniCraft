import mongoose from 'mongoose';

// The PCAPP page. There is only one, edited by the Site Owner
const pcappPageSchema = new mongoose.Schema(
  { content: { type: mongoose.Schema.Types.Mixed, required: true } },
  { timestamps: true, minimize: false }
);

export default mongoose.model('PcappPage', pcappPageSchema);
