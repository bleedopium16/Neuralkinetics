import mongoose from 'mongoose';

/**
 * One saved AI run, tied to a user. Replaces the browser-only history.
 * `result` is flexible (any shape) since each feature returns different data.
 */
const historySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    workspaceId: String,
    featureId: String,
    featureLabel: String,
    result: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.model('History', historySchema);
