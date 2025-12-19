import mongoose, { Schema } from "mongoose";
const messageSchema = new Schema({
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
}, { timestamps: true });
export const Messages = mongoose.model("Messages", messageSchema);
