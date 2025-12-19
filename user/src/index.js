"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = void 0;
var express_1 = require("express");
var dotenv_1 = require("dotenv");
var errorHandlerMiddleware_js_1 = require("./middleware/errorHandlerMiddleware.js");
var apiVersionMiddleware_js_1 = require("./middleware/apiVersionMiddleware.js");
var loggerMiddleware_js_1 = require("./middleware/loggerMiddleware.js");
var db_js_1 = require("./config/db.js");
var redis_1 = require("redis");
var userRoutes_js_1 = require("./routes/userRoutes.js");
var rabbitMq_js_1 = require("./config/rabbitMq.js");
dotenv_1.default.config();
(0, db_js_1.default)();
(0, rabbitMq_js_1.connectRabbitMQ)();
var redisUrl = (_a = process.env.REDIS_URL) !== null && _a !== void 0 ? _a : "redis://localhost:6379";
exports.redisClient = (0, redis_1.createClient)({
    url: redisUrl, // always string ✅
});
exports.redisClient.connect().then(function () { return console.log("Connected to Redis"); }).catch(console.error);
var app = (0, express_1.default)();
app.use(express_1.default.json());
var PORT = process.env.PORT || 5000;
app.use(loggerMiddleware_js_1.requestLogger);
app.use(loggerMiddleware_js_1.addTimeStamp);
app.use((0, apiVersionMiddleware_js_1.urlVersioning)("v1"));
app.use("/api/v1", userRoutes_js_1.default);
app.use(errorHandlerMiddleware_js_1.globalErrorhandler);
app.listen(PORT, function () {
    console.log("Server running on PORT: ".concat(PORT));
});
