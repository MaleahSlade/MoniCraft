import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    // Shown with the user's testimonial. Older accounts may not have them yet
    firstName: { type: String, trim: true, maxlength: 50 },
    lastName: { type: String, trim: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Required for email sign-ups; GitHub users can add it after logging in
    //Designates users on the site 
   classification: {
    type: String,
    enum: ['Reviewer', 'Site Owner'],
    default: 'Reviewer',
    required: true,
    },
    // Email sign-ups only. select: false keeps it out of query results
    password: {
      type: String,
      minlength: 8,
      select: false,
      required: function () {
        // On updates, password may not be loaded, so only check new users
        return this.isNew && !this.githubId;
      },
    },
    // Forgot-password link: only a fingerprint of the token is stored
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    // Used to find returning GitHub users. sparse lets others omit it
    githubId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

// Hash the password before saving
userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Use this at login to check a password
userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);