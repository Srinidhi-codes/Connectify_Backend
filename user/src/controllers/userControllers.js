"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyUser = exports.loginUser = void 0;
var rabbitMq_js_1 = require("../config/rabbitMq.js");
var index_js_1 = require("../index.js");
var errorHandlerMiddleware_js_1 = require("../middleware/errorHandlerMiddleware.js");
var generateToken_js_1 = require("../utils/generateToken.js");
var index_js_2 = require("../model/index.js");
exports.loginUser = (0, errorHandlerMiddleware_js_1.asyncHandler)(function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var email, rateLimitKey, rateLimit, otp, message;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                email = req.body.email;
                rateLimitKey = "otp:ratelimit:".concat(email);
                return [4 /*yield*/, index_js_1.redisClient.get(rateLimitKey)];
            case 1:
                rateLimit = _a.sent();
                if (rateLimit) {
                    res.status(429).json({
                        message: "Too many requests. Please wait before requesting new OTP"
                    });
                    return [2 /*return*/];
                }
                otp = Math.floor(100000 + Math.random() * 90000).toString();
                return [4 /*yield*/, index_js_1.redisClient.set("otp:".concat(email), otp, { EX: 300 })];
            case 2:
                _a.sent();
                message = {
                    to: email,
                    subject: "Your OTP code:",
                    body: "Your OTP is: ".concat(otp, ". It is valid for 5 minutes.")
                };
                return [4 /*yield*/, (0, rabbitMq_js_1.publishToQueue)("send-otp", message)];
            case 3:
                _a.sent();
                res.status(200).json({
                    message: "OTP send to your email."
                });
                return [2 /*return*/];
        }
    });
}); });
exports.verifyUser = (0, errorHandlerMiddleware_js_1.asyncHandler)(function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, email, enteredOtp, storedOtp, user, name_1, token;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = req.body, email = _a.email, enteredOtp = _a.otp;
                if (!email || !enteredOtp) {
                    throw new errorHandlerMiddleware_js_1.APIError("Email and OTP Required", 400);
                }
                storedOtp = index_js_1.redisClient.get("otp:".concat(email));
                if (!storedOtp || storedOtp !== enteredOtp) {
                    throw new errorHandlerMiddleware_js_1.APIError("Invalid or Expired OTP", 400);
                }
                return [4 /*yield*/, index_js_1.redisClient.del("otp:".concat(email))];
            case 1:
                _b.sent();
                return [4 /*yield*/, index_js_2.User.findOne({ email: email })];
            case 2:
                user = _b.sent();
                if (!!user) return [3 /*break*/, 4];
                name_1 = email.slice(0, 8);
                return [4 /*yield*/, index_js_2.User.create({ name: name_1, email: email })];
            case 3:
                user = _b.sent();
                _b.label = 4;
            case 4:
                token = (0, generateToken_js_1.generateToken)(user);
                res.json({
                    message: "User verified",
                    user: user,
                    token: token
                });
                return [2 /*return*/];
        }
    });
}); });
