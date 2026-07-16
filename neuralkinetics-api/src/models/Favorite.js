import mongoose from 'mongoose';

/**
 * A pinned/favorited AI result, tied to a user.
 * Same shape as History but represents "saved important results."
 */
const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    workspaceId: String,
    featureId: String,
    featureLabel: String,
    result: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.model('Favorite', favoriteSchema);
