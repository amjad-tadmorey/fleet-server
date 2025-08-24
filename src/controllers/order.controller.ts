import { Request, Response, NextFunction } from "express";
import { Order } from "../models/order.model";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import * as factory from "./factoryController";

// ----------------------
// Basic CRUD using generic factory
// ----------------------

// Get all orders
export const getAllOrders = factory.getAll(Order);

// Get one order by ID
export const getOrder = factory.getOne(Order);

// Create an order (attach logged-in user and auto-close)
export const createOrder = catchAsync(async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError("User must be logged in to create an order", 401));

    // Create order with logged-in user
    let newOrder = await Order.create({
        ...req.body,
        user: req.user._id,
    });

    // Populate user field
    newOrder = await newOrder.populate({
        path: "user",
        select: "name email type", // fields you want to include
    });

    res.status(201).json({ success: true, data: newOrder });
});

// Update an order
export const updateOrder = factory.updateOne(Order);

// Delete an order
export const deleteOrder = factory.deleteOne(Order);

// ----------------------
// Extra: Get nearby orders
// ----------------------
export const getNearbyOrders = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { lat, lng, radius = 5 } = req.query; // radius in km

    if (!lat || !lng) return next(new AppError("Please provide latitude and longitude", 400));

    // Using Haversine formula for simple distance calculation
    const earthRadius = 6371; // km
    const latNum = parseFloat(lat as string);
    const lngNum = parseFloat(lng as string);
    const radNum = parseFloat(radius as string);

    const orders = await Order.find({
        status: "new",
        "location.lat": { $gte: latNum - radNum / earthRadius, $lte: latNum + radNum / earthRadius },
        "location.lng": { $gte: lngNum - radNum / earthRadius, $lte: lngNum + radNum / earthRadius },
    });

    res.status(200).json({
        success: true,
        results: orders.length,
        data: orders,
    });
});
