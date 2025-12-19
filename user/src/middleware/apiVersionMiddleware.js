"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contentTypeVersioning = exports.headerVersioning = exports.urlVersioning = void 0;
var urlVersioning = function (version) { return function (req, res, next) {
    if (req.path.startsWith("/api/".concat(version))) {
        next();
    }
    else {
        res.status(404).json({
            success: false,
            error: "API version is not supported",
        });
    }
}; };
exports.urlVersioning = urlVersioning;
var headerVersioning = function (version) { return function (req, res, next) {
    if (req.get("Accept-Version") === version) {
        next();
    }
    else {
        res.status(404).json({
            success: false,
            error: "API version is not supported",
        });
    }
}; };
exports.headerVersioning = headerVersioning;
var contentTypeVersioning = function (version) { return function (req, res, next) {
    var contentType = req.get("Content-Type");
    if (contentType &&
        contentType.includes("application/vnd.api.".concat(version, "+json"))) {
        next();
    }
    else {
        res.status(404).json({
            success: false,
            error: "API version is not supported",
        });
    }
}; };
exports.contentTypeVersioning = contentTypeVersioning;
