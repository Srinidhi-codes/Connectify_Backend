"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorhandler = exports.asyncHandler = exports.APIError = void 0;
var APIError = /** @class */ (function (_super) {
    __extends(APIError, _super);
    function APIError(message, statusCode) {
        var _this = _super.call(this, message) || this;
        _this.statusCode = statusCode;
        _this.name = "APIError"; //set the error type to API Error
        return _this;
        //  Error.captureStackTrace(this, this.constructor);
    }
    return APIError;
}(Error));
exports.APIError = APIError;
// asyncHandler automatically catches all async errors and sends them to your global error handler
//  no need to write try catch block just need to invoke this.
var asyncHandler = function (fn) { return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
}; };
exports.asyncHandler = asyncHandler;
var globalErrorhandler = function (err, req, res, next) {
    console.error(err.stack); //log the error stack
    if (err instanceof APIError) {
        return res.status(err.statusCode).json({
            status: "Error",
            message: err.message,
        });
    }
    //handle mongoose validation ->
    else if (err.name === "validationError") {
        return res.status(400).json({
            status: "error",
            message: "validation Error",
        });
    }
    else {
        return res.status(500).json({
            status: "error",
            message: "An unexpected error occured",
        });
    }
};
exports.globalErrorhandler = globalErrorhandler;
