"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addTimeStamp = exports.requestLogger = void 0;
var requestLogger = function (req, res, next) {
    var timeStamp = new Date().toISOString();
    var method = req.method;
    var url = req.url;
    var userAgent = req.get("User-Agent");
    console.log("[".concat(timeStamp, "] ").concat(method, " ").concat(url, " - ").concat(userAgent));
    next();
};
exports.requestLogger = requestLogger;
var addTimeStamp = function (req, res, next) {
    req.timeStamp = new Date().toISOString();
    next();
};
exports.addTimeStamp = addTimeStamp;
