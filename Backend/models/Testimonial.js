import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    testimonial: { type: String, required: true, trim: true },
    // New and edited testimonials wait for the Site Owner. Ones saved before
    // this field existed have no status and stay visible
    status: { type: String, enum: ['pending', 'approved'] },
  },
  { timestamps: true }
);

export default mongoose.model('Testimonial', testimonialSchema);
