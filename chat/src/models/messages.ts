import mongoose, { Document, Schema, Types } from "mongoose";

export interface IMessage extends Document {
  chatId: Types.ObjectId;
  sender: string;
  text?: string;
  image?: {
    url: string;
    publicId: string;
  };
  messageType: "text" | "image";
  replyTo?: Types.ObjectId | IMessage; // Populated message
  reactions: {
    userId: string;
    emoji: string;
  }[];
  seen: boolean;
  seenAt?: Date;
  deletedFor: string[];
  deletedForEveryone: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },
    sender: {
      type: String,
      required: true, // Fixed typo 'requred'
    },
    text: String,
    image: {
      url: String,
      publicId: String,
    },
    messageType: {
      type: String,
      enum: ["text", "image"],
      default: "text",
    },
    replyTo: {
      type: Schema.Types.ObjectId,
      ref: "Messages",
      default: null,
    },
    reactions: [
      {
        userId: { type: String, required: true },
        emoji: { type: String, required: true },
      },
    ],
    seen: {
      type: Boolean,
      default: false,
    },
    seenAt: {
      type: Date,
      default: null,
    },
    deletedFor: {
      type: [String],
      default: [],
    },
    deletedForEveryone: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Messages = mongoose.model<IMessage>("Messages", messageSchema);

