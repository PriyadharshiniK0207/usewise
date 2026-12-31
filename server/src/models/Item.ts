import mongoose, { Document, Schema, Types } from 'mongoose';
import {
  DEFAULT_CURRENCY,
  DEFAULT_REMINDER_DAYS,
  ITEM_CATEGORIES,
  ItemCategory,
  REPEAT_CYCLES,
  RepeatCycle
} from '../constants/item';

export interface IRenewalEntry {
  _id: Types.ObjectId;
  previousExpiryDate: Date;
  newExpiryDate: Date;
  renewedAt: Date;
  pricePaid: number | null;
  note: string;
}

export interface IItem extends Document {
  userId: Types.ObjectId;
  name: string;
  category: ItemCategory;
  expiryDate: Date;
  notes: string;
  photo: string | null;
  price: number | null;
  currency: string;
  repeatCycle: RepeatCycle;
  reminderDays: number[];
  notificationsEnabled: boolean;
  isUsed: boolean;
  usedAt: Date | null;
  renewalHistory: IRenewalEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const renewalEntrySchema = new Schema<IRenewalEntry>(
  {
    previousExpiryDate: {
      type: Date,
      required: true
    },
    newExpiryDate: {
      type: Date,
      required: true
    },
    renewedAt: {
      type: Date,
      default: Date.now
    },
    pricePaid: {
      type: Number,
      min: 0,
      default: null
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ''
    }
  },
  { _id: true }
);

const itemSchema = new Schema<IItem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120
    },
    category: {
      type: String,
      required: true,
      enum: ITEM_CATEGORIES
    },
    expiryDate: {
      type: Date,
      required: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    photo: {
      type: String,
      default: null
    },
    price: {
      type: Number,
      min: 0,
      default: null
    },
    currency: {
      type: String,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
      default: DEFAULT_CURRENCY
    },
    repeatCycle: {
      type: String,
      enum: REPEAT_CYCLES,
      default: 'none'
    },
    reminderDays: {
      type: [Number],
      default: () => [...DEFAULT_REMINDER_DAYS]
    },
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    isUsed: {
      type: Boolean,
      default: false,
      index: true
    },
    usedAt: {
      type: Date,
      default: null
    },
    renewalHistory: {
      type: [renewalEntrySchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

itemSchema.index({ userId: 1, expiryDate: 1 });
itemSchema.index({ userId: 1, category: 1, expiryDate: 1 });

export const Item = mongoose.model<IItem>('Item', itemSchema);
