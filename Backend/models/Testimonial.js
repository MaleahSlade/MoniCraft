import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    testimonial: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Testimonial', testimonialSchema);
