import mongoose, {Document, Schema} from "mongoose"

export interface IChat extends Document{
    users: string[];
    latestMessage:{
        text: string;
        sender: string;
    };
    deletedFor: string[];
    chatClearedAt: {
        userId: string;
        clearedAt: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const chatSchema:Schema<IChat> = new Schema({
    users: [{
        type: String, 
        required: true
    }],
    latestMessage:{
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

},{timestamps: true});

export const Chat = mongoose.model<IChat>("Chat", chatSchema);