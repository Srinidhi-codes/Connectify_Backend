import mongoose, { Schema } from "mongoose";
const chatSchema = new Schema({
    users: [{
            type: String,
            required: true
        }],
    latestMessage: {
        text: String,
        sender: String
    },
    deletedFor: {
        type: [String],
        default: [],
    },
    chatClearedAt: [{
            userId: { type: String },
            clearedAt: { type: Date, default: Date.now }
        }]
}, { timestamps: true });
export const Chat = mongoose.model("Chat", chatSchema);
