import mongoose, { Document, Schema } from 'mongoose';

export interface IDeletionRequest extends Document {
  email: string;
  tokenHash: string;
  status: 'pending' | 'completed';
  expiresAt: Date;
  completedAt: Date | null;
  createdAt: Date;
}

const deletionRequestSchema = new Schema<IDeletionRequest>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending'
    },
    expiresAt: {
      type: Date,
      required: true,
      // Auto-clean records 7 days after expiration
      index: { expireAfterSeconds: 7 * 24 * 60 * 60 }
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

export const DeletionRequest = mongoose.model<IDeletionRequest>(
  'DeletionRequest',
  deletionRequestSchema
);
