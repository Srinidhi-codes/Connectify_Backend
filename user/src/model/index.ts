import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  image?: {
    url: string;
    publicId: string;
  };
  status?: string;
  isEmailVerified: boolean;
  lastSeen: Date;
}

const userSchema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },

    image: {
      url: { type: String },
      publicId: { type: String },
    },

    status: {
      type: String,
      default: "Hey there! I am using ChatApp 👋",
      maxlength: 100,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
