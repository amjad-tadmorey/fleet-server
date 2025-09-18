import { Request, Response, NextFunction } from "express";
import { IOrder, Order } from "../models/order.model";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import * as factory from "./factoryController";
import ApiFeatures from "../utils/ApiFeatures";
import { emitEvent } from "../utils/emitter";
import { sendPushNotification } from "../utils/pushNotification";
import { getCancelScenario } from "../utils/cancelScenarios";

// ----------------------
// Get all orders (with role check)
// ----------------------
export const getAllOrders = catchAsync(
    async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
        if (!req.user) return next(new AppError("Unauthorized", 401));

        let filter: any = {};

        // restrict based on user type
        if (req.user.type === "user") {
            filter.user = req.user._id; // only his orders
        }

        // Build query using ApiFeatures
        const features = new ApiFeatures(
            Order.find(filter)
                .populate({ path: "user", select: "name email type" })
                .populate({ path: "driver", select: "name email type" }),
            req.query
        )
            .filter()
            .sort()
            .limitFields()
            .paginate();

        const orders = await features.query;

        res.status(200).json({
            success: true,
            results: orders.length,
            data: orders,
        });
    }
);

// ----------------------
// Get one order (with role check)
// ----------------------
export const getOrder = catchAsync(async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError("Unauthorized", 401));

    const order = await Order.findById(req.params.id)
        .populate({ path: "user", select: "name email type" })
        .populate({ path: "driver", select: "name email type" });

    if (!order) return next(new AppError("No order found with that ID", 404));

    if (req.user.type === "user" && order.user._id.toString() !== req.user._id.toString()) {
        return next(new AppError("You are not allowed to view this order", 403));
    }
    if (req.user.type === "driver") {
        return next(new AppError("Drivers cannot access orders this way", 403));
    }

    res.status(200).json({ success: true, data: order });
});

// ----------------------
// Create an order
// ----------------------
export const createOrder = catchAsync(async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError("User must be logged in to create an order", 401));

    let newOrder = await Order.create({
        ...req.body,
        user: req.user._id,
    });

    newOrder = await newOrder.populate([
        { path: "user", select: "name email type" },
        { path: "driver", select: "name email type" }
    ]);

    emitEvent("Order", "created", newOrder);

    res.status(201).json({ success: true, data: newOrder });
});

// ----------------------
// Update an order
// ----------------------
export const updateOrder = catchAsync(
    async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
        if (!req.user) return next(new AppError("Unauthorized", 401));

        let updateData: any = req.body;
        let order;

        if (req.user.type === "driver") {
            // Drivers can only claim a "new" order and update driver/status
            const statusToSet = req.body.status || "in-progress";
            order = await Order.findOneAndUpdate(
                { _id: req.params.id },
                { driver: req.user._id, status: statusToSet },
                { new: true, runValidators: true }
            ).populate([
                { path: "user", select: "name email type" },
                { path: "driver", select: "name email type" },
            ]);

            if (!order) {
                return next(
                    new AppError("This order is already taken or closed", 403)
                );
            }
        } else {
            // Admins and super-admins can fully update
            order = await Order.findByIdAndUpdate(req.params.id, updateData, {
                new: true,
                runValidators: true,
            }).populate([
                { path: "user", select: "name email type" },
                { path: "driver", select: "name email type" },
            ]);

            if (!order) return next(new AppError("No order found with that ID", 404));
        }

        emitEvent("Order", "updated", order);

        // --- send notification when status changes ---
        if (req.body.status && order.expoPushToken) {
            try {
                await sendPushNotification(
                    order.expoPushToken,
                    "Order Update 📦",
                    `Your order #${order._id} status changed to "${req.body.status}".`
                );
            } catch (err) {
                console.error("Failed to send push notification:", err);
            }
        }

        res.status(200).json({ success: true, data: order });
    }
);




// 1. Cancel Request (preview only)
export const cancelRequest = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const order: IOrder | null = await Order.findById(id);

        if (!order) {
            res.status(404).json({ error: "Order not found" });
            return;
        }

        const now = new Date();
        const elapsedMinutes = (now.getTime() - order.statusUpdatedAt.getTime()) / 60000;

        const { warningMessage, feeCharge } = getCancelScenario(order.status, elapsedMinutes, order);

        res.json({ warningMessage, feeCharge });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

// 2. Cancel Order (apply update + user_feedback)
export const cancelOrder = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = (req as any).user?.id; // from auth middleware

        const order: IOrder | null = await Order.findById(id);

        if (!order) {
            res.status(404).json({ error: "Order not found" });
            return;
        }

        const now = new Date();
        const elapsedMinutes = (now.getTime() - order.statusUpdatedAt.getTime()) / 60000;

        const { warningMessage, feeCharge, feedback } = getCancelScenario(order.status, elapsedMinutes, order);

        order.status = "canceled";
        order.canceledAt = now;
        order.cancelFee = feeCharge;

        order.user_feedback = {
            user_id: userId,
            feedback: feedback || "a", // default to "a" if none
        };

        order.isActive = false

        await order.save();

        res.json({
            message: warningMessage,
            feeCharge,
            user_feedback: order.user_feedback,
        });

        emitEvent("Order", "updated", order);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};
// ----------------------
// Delete (admin only, already restricted in route)
// ----------------------
export const deleteOrder = factory.deleteOne(Order, 'Order');

// ----------------------
// Nearby Orders (driver only, already restricted in route)
// ----------------------
export const getOrdersForDriver = catchAsync(async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    const { lat, lng } = req.query;
    if (!lat || !lng) return next(new AppError("Please provide latitude and longitude", 400));

    const latNum = parseFloat(lat as string);
    const lngNum = parseFloat(lng as string);
    const radNum = parseFloat(process.env.SEARCH_RADIUS_METERS as string);

    const radiusInRadians = radNum / 6371; // Earth radius km

    const orders = await Order.find({
        status: "new",
        location: {
            $geoWithin: {
                $centerSphere: [[lngNum, latNum], radiusInRadians],
            },
        },
    }).populate([
        { path: "user", select: "name email type" },
        { path: "driver", select: "name email type" }
    ]);

    res.status(200).json({ success: true, results: orders.length, data: orders });
});
