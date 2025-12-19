import type { Response, NextFunction, Request } from "express";
import type { IUser } from "../model/index.js";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { APIError } from "./errorHandlerMiddleware.js";


export interface AuthenticatedRequest extends Request{
    user?: IUser | null;
} 

export const isAuth = async(req:AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> =>{
    try {
        const authHeader = req.headers.authorization
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            throw new APIError("Please Login: No auth header",401)
        }
        const token = authHeader.split(" ")[1]
        const decode = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload
        if(!decode || !decode.user){
            throw new APIError("Invalid token",401)
        }
        req.user = decode.user
        next()
    } catch (error) {
        throw new APIError("JWT Error: Please Login", 401)
    }
}