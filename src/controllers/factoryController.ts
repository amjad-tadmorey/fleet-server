import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";
import catchAsync from "../utils/catchAsync";
import ApiFeatures from "../utils/ApiFeatures";
import { emitEvent } from "../utils/emitter";

/**
 * Get all documents
 */
export const getAll = (Model: any) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const features = new ApiFeatures(Model.find(), req.query)
            .filter()
            .sort()
            .limitFields()
            .paginate();

        const docs = await features.query;

        res.status(200).json({
            success: true,
            results: docs.length,
            data: docs,
        });
    });

/**
 * Get one document by ID
 */
export const getOne = (Model: any) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.findById(req.params.id);
        if (!doc) return next(new AppError("No document found with that ID", 404));

        res.status(200).json({ success: true, data: doc });
    });

/**
 * Create a document
 */
export const createOne = (Model: any, resource: string) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.create(req.body);
        emitEvent(resource, "created", doc);
        res.status(201).json({ success: true, data: doc });
    });

/**
 * Create many documents
 */
export const createMany = (Model: any) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        if (!Array.isArray(req.body)) {
            return next(new AppError("Request body must be an array", 400));
        }

        const docs = await Model.insertMany(req.body);

        res.status(201).json({
            success: true,
            count: docs.length,
            data: docs,
        });
    });

/**
 * Update a document by ID
 */
export const updateOne = (Model: any, resource: string) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!doc) return next(new AppError("No document found with that ID", 404));
        emitEvent(resource, "updated", doc);
        res.status(200).json({ success: true, data: doc });
    });

/**
 * Delete a document by ID
 */
export const deleteOne = (Model: any, resource: string) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.findByIdAndDelete(req.params.id);
        emitEvent(resource, "updated", doc);
        if (!doc) return next(new AppError("No document found with that ID", 404));

        res.status(204).json({ success: true, data: null });
    });
