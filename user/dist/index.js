import express from "express";
import "./config/env.js";
import { globalErrorhandler } from "./middleware/errorHandlerMiddleware.js";
import { urlVersioning } from "./middleware/apiVersionMiddleware.js";
import { addTimeStamp, requestLogger } from "./middleware/loggerMiddleware.js";
import connectDB from "./config/db.js";
import { createClient } from "redis";
import userRoutes from "./routes/userRoutes.js";
import { connectRabbitMQ } from "./config/rabbitMq.js";
import cors from "cors";
connectDB();
connectRabbitMQ();
const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
export const redisClient = createClient({
    url: redisUrl, // always string ✅
});
redisClient.connect().then(() => console.log("Connected to Redis")).catch(console.error);
const app = express();
app.use(express.json());
app.use(cors());
const PORT = process.env.PORT || 5000;
app.use(requestLogger);
app.use(addTimeStamp);
app.use(urlVersioning("v1"));
app.use("/api/v1", userRoutes);
app.use(globalErrorhandler);
app.listen(PORT, () => {
    console.log(`Server running on PORT: ${PORT}`);
});
