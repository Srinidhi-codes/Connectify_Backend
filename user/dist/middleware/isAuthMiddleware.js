import jwt from "jsonwebtoken";
import { APIError } from "./errorHandlerMiddleware.js";
export const isAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new APIError("Please Login: No auth header", 401);
        }
        const token = authHeader.split(" ")[1];
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        if (!decode || !decode.user) {
            throw new APIError("Invalid token", 401);
        }
        req.user = decode.user;
        next();
    }
    catch (error) {
        throw new APIError("JWT Error: Please Login", 401);
    }
};
