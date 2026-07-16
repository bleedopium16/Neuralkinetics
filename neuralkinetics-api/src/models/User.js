import mongoose from 'mongoose';

/**
 * A user account. The password is stored HASHED, never in plain text —
 * hashing happens in the signup route before saving.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // stored as a bcrypt hash
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
