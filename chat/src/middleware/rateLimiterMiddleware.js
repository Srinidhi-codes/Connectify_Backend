"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBasicRateLimiter = void 0;
var express_rate_limit_1 = require("express-rate-limit");
var createBasicRateLimiter = function (maxRequests, time) {
    return (0, express_rate_limit_1.default)({
        max: maxRequests,
        windowMs: time,
        message: "Too many requests, please try again later",
        standardHeaders: true,
        legacyHeaders: false,
    });
};
exports.createBasicRateLimiter = createBasicRateLimiter;
