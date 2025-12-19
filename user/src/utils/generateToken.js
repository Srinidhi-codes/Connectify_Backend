"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = void 0;
var jsonwebtoken_1 = require("jsonwebtoken");
var dotenv_1 = require("dotenv");
dotenv_1.default.config();
var JWT_SECRET = process.env.JWT_SECRET;
var generateToken = function (user) {
    return jsonwebtoken_1.default.sign({ user: user }, JWT_SECRET, { expiresIn: "15d" });
};
exports.generateToken = generateToken;
