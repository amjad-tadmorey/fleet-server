import mongoose, { Schema, Document, Model } from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const ORDER_EXPIREY = parseInt(process.env.ORDER_EXPIREY || "30"); // default 30 mins

export interface IOrder extends Document {
    created_at: Date;
    price: Number;
    deliveryFee: Number;
    location: {
        lat: number;
        lng: number;
        address: string;
    };
    user: mongoose.Types.ObjectId;
    items: any[]; // can extend later
    status: "new" | "closed" | "in-progress";
}

const orderSchema: Schema<IOrder> = new Schema({
    created_at: {
        type: Date,
        default: Date.now,
    },
    price: {
        type: Date,
        required: [true, 'An order must have a price'],
    },
    deliveryFee: {
        type: Date,
        required: [true, 'An order must have a delivery fee'],
    },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        address: { type: String, required: true },
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, 'An order must belong to a user'],
    },
    items: {
        type: [Schema.Types.Mixed] as unknown as any[], // fixed TS typing
        default: [],
    },
    status: {
        type: String,
        enum: ["new", "in-progress", "closed"],
        default: "new",
    },
});

// Auto-close order after X minutes
orderSchema.pre<IOrder>("save", function (next) {
    if (this.isNew) {
        setTimeout(async () => {
            const order = await Order.findById(this._id);
            if (order && order.status === "new") {
                order.status = "closed";
                await order.save();
                console.log(`Order ${order._id} automatically closed after ${ORDER_EXPIREY} minutes.`);
            }
        }, ORDER_EXPIREY * 60 * 1000);
    }
    next();
});

export const Order: Model<IOrder> = mongoose.model<IOrder>("Order", orderSchema);
