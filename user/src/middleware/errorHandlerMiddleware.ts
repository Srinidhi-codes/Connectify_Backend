// Custom error classes (like APIError) give you more control, cleaner responses, and proper error handling in Express
// This passes status code and error name for globalErrorHandler.
import type { Request, Response, NextFunction, RequestHandler } from "express";

export class APIError extends Error {
    public statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = "APIError"; //set the error type to API Error
    //  Error.captureStackTrace(this, this.constructor);
  }
}

// asyncHandler automatically catches all async errors and sends them to your global error handler
//  no need to write try catch block just need to invoke this.
export const asyncHandler = (fn:RequestHandler) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const globalErrorhandler = (err: any, req: Request, res: Response, next: NextFunction) => {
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
  } else {
    return res.status(500).json({
      status: "error",
      message: "An unexpected error occured",
    });
  }
};


