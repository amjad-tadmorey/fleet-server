import { Request, Response, NextFunction } from "express";

/**
 * Wraps an async function and automatically catches errors
 * so you don’t need try/catch in every controller.
 */
const catchAsync =
    (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
        (req: Request, res: Response, next: NextFunction) => {
            Promise.resolve(fn(req, res, next)).catch(next);
        };

export default catchAsync;
