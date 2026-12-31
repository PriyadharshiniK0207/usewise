import mongoose, { Document, Schema } from 'mongoose';
import {
  DEFAULT_NOTIFICATION_HOUR,
  DEFAULT_NOTIFICATION_MINUTE,
  DEFAULT_REMINDER_DAYS,
  THEME_OPTIONS,
  ThemeOption
} from '../constants/item';

export interface UserPreferences {
  theme: ThemeOption;
  notificationHour: number;
  notificationMinute: number;
  defaultReminderDays: number[];
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  tokenVersion: number;
  preferences: UserPreferences;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const preferencesSchema = new Schema<UserPreferences>(
  {
    theme: {
      type: String,
      enum: THEME_OPTIONS,
      default: 'system'
    },
    notificationHour: {
      type: Number,
      min: 0,
      max: 23,
      default: DEFAULT_NOTIFICATION_HOUR
    },
    notificationMinute: {
      type: Number,
      min: 0,
      max: 59,
      default: DEFAULT_NOTIFICATION_MINUTE
    },
    defaultReminderDays: {
      type: [Number],
      default: () => [...DEFAULT_REMINDER_DAYS]
    }
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    tokenVersion: {
      type: Number,
      default: 0
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({
        theme: 'system',
        notificationHour: DEFAULT_NOTIFICATION_HOUR,
        notificationMinute: DEFAULT_NOTIFICATION_MINUTE,
        defaultReminderDays: [...DEFAULT_REMINDER_DAYS]
      })
    },
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false
    },
    passwordResetExpiresAt: {
      type: Date,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);

export const User = mongoose.model<IUser>('User', userSchema);
