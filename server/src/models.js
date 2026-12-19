import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  githubId: { type: Number, unique: true, index: true, required: true },
  username: { type: String, unique: true, index: true, required: true },
  name: { type: String, default: '' },
  avatarUrl: { type: String, default: '' },
  profileUrl: { type: String, default: '' },
  encryptedToken: { type: String, required: true },
  tokenScopes: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
  lastLoginAt: { type: Date, default: Date.now }
}, { timestamps: true });

const recapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  username: { type: String, required: true, index: true },
  year: { type: Number, required: true },
  analytics: { type: mongoose.Schema.Types.Mixed, required: true },
  isPublic: { type: Boolean, default: false },
  generatedAt: { type: Date, default: Date.now },
  isCompleteYear: { type: Boolean, default: false }
}, { timestamps: true });
recapSchema.index({ userId: 1, year: 1 }, { unique: true });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Recap = mongoose.models.Recap || mongoose.model('Recap', recapSchema);
