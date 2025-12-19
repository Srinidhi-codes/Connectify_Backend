import mongoose from "mongoose";
import { APIError } from "../middleware/errorHandlerMiddleware.js";
const connectDB = async () => {
    const url = process.env.MONGO_URI;
    if (!url) {
        throw new APIError("MONGO_URI is not defined", 500);
    }
    try {
        await mongoose.connect(url, {
            dbName: "ChatAppMicroservice"
        });
        console.log("Connected to MongoDB");
    }
    catch (error) {
        throw new APIError("Failed to connect to MongoDB", 500);
    }
};
export default connectDB;
