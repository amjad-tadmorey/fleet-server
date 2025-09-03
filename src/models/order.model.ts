import mongoose, { Schema, Document, Model } from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const ORDER_EXPIRY = parseInt(process.env.ORDER_EXPIRY || "30"); // default 30 mins

export interface IOrder extends Document {
    created_at: Date;
    price: number;
    deliveryFee: number;
    from: {
        type: "Point";
        coordinates: [number, number]; // [lng, lat]
        address: string;
    };
    to: {
        type: "Point";
        coordinates: [number, number]; // [lng, lat]
        address: string;
    };
    user: mongoose.Types.ObjectId;
    driver: mongoose.Types.ObjectId;
    recipientName: String;
    recipientNumber: String;
    recipientAdress: String;
    items: any[]; // can extend later
    status: "new" | "closed" | "in-progress" | "completed" | "canceled";
    expiresAt: Date;
}

const orderSchema: Schema<IOrder> = new Schema({
    created_at: {
        type: Date,
        default: Date.now,
    },
    price: {
        type: Number,
        required: [true, 'An order must have a price'],
    },
    deliveryFee: {
        type: Number,
        required: [true, 'An order must have a delivery fee'],
    },
    from: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], required: true }, // [lng, lat]
        address: String,
    },
    to: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], required: true }, // [lng, lat]
        address: String,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, 'An order must belong to a user'],
    },
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    recipientName: {
        type: String,
        required: [true, 'An order must have a recipientName'],
    },
    recipientNumber: {
        type: String,
        required: [true, 'An order must have a recipientNumber'],
    },
    recipientAdress: {
        type: String,
        required: [true, 'An order must have a recipientAdress'],
    },
    items: {
        type: [Schema.Types.Mixed] as unknown as any[], // fixed TS typing
        default: [],
    },
    status: {
        type: String,
        enum: ["new", "in-progress", "closed", "completed", "canceled"],
        default: "new",
    },
    expiresAt: { type: Date }, // no default here

});


orderSchema.index({ location: "2dsphere" });

orderSchema.pre<IOrder>("save", function (next) {
    if (!this.expiresAt) {
        this.expiresAt = new Date(this.created_at.getTime() + ORDER_EXPIRY * 60 * 1000);
    }
    next();
});



export const Order: Model<IOrder> = mongoose.model<IOrder>("Order", orderSchema);
