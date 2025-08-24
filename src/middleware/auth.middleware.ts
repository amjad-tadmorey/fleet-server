import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import AppError from "../utils/AppError";
import catchAsync from "../utils/catchAsync";
import { config } from "../config/config";

// Protect routes
export const protect = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        let token: string | undefined;

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) return next(new AppError("You are not logged in!", 401));

        const decoded = jwt.verify(token, config.jwt.secret) as any;
        const currentUser = await User.findById(decoded.id);
        if (!currentUser) return next(new AppError("User no longer exists", 401));

        // Attach user to request
        (req as any).user = currentUser;
        next();
    }
);

// Restrict access by type
export const restrictTo =
    (...types: string[]) =>
        (req: Request, res: Response, next: NextFunction) => {
            if (!types.includes((req as any).user.type)) {
                return next(new AppError("You do not have permission", 403));
            }
            next();
        };
