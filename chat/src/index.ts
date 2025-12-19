import express from "express"
import "./config/env.js"; 
import connectDB from "./config/db.js";
import chatRoutes from "./routers/chatRoutes.js"
import { globalErrorhandler } from "./middleware/errorHandlerMiddleware.js";
import { urlVersioning } from "./middleware/apiVersionMiddleware.js";
import { addTimeStamp, requestLogger } from "./middleware/loggerMiddleware.js";
import cors from "cors";
import { app, server } from "./config/socket.js";


connectDB();

app.use(express.json());
app.use(cors());
const PORT = process.env.PORT;

// app.use(requestLogger);
// app.use(addTimeStamp);
app.use(globalErrorhandler);
app.use(urlVersioning("v1"));
app.use("/api/v1", chatRoutes)
 
server.listen(PORT,()=>{
    console.log(`Server running on PORT: ${PORT}`)
});
