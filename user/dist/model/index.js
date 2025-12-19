import mongoose, { Schema } from "mongoose";
const userSchema = new Schema({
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
}, { timestamps: true });
export const User = mongoose.model("User", userSchema);
