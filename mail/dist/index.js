import express from "express";
import "./config/env.js";
import { startSendOtpConsumer } from "./consumer.js";
startSendOtpConsumer();
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server running on PORT: ${PORT}`);
});
//# sourceMappingURL=index.js.map