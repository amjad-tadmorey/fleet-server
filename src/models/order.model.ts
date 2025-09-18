import mongoose, { Schema, Document, Model } from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const ORDER_EXPIRY = parseInt(process.env.ORDER_EXPIRY || "30"); // default 30 mins

export interface IPoint {
    point: number;
    lat: number;
    lng: number;
    address?: string;
}

export interface IFrom {
    lat: number;
    lng: number;
    address?: string;
}


export interface IOrder extends Document {
    created_at: Date;
    price: number;
    deliveryFee: number;
    user: mongoose.Types.ObjectId;
    driver: mongoose.Types.ObjectId;
    recipientName: String;
    recipientNumber: String;
    packageType: "small" | "medium" | "large";
    vehicleType: "car" | "van" | "truck";
    items: any[];
    from: IFrom;
    points: IPoint[];
    status: "new" | "closed" | "in-progress" | "delivered" | "canceled" | "driver-arrived" | "confirmed";
    rate: number;
    expiresAt: Date;
    expoPushToken: String;
    statusUpdatedAt: Date; // <-- just Date here, not { type, default }
    canceledAt?: Date;
    cancelFee?: number;
    isActive: boolean;
    user_feedback?: {
        user_id: Schema.Types.ObjectId;
        feedback: "a" | "b" | "c";
    };

    driver_feedback?: {
        driver_id: Schema.Types.ObjectId;
        rate?: number;
        feedback?: string;
    };

}

const pointSchema = new Schema({
    point: { type: Number, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String }, // optional
});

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
    packageType: {
        type: String,
        enum: ["small", "medium", "large"],
        required: [true, 'An order must have a packageType'],
    },
    vehicleType: {
        type: String,
        enum: ["car", "van", "truck"],
        required: [true, 'An order must have a vehicleType'],
    },
    items: {
        type: [Schema.Types.Mixed] as unknown as any[], // fixed TS typing
        default: [],
    },
    from: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        address: { type: String },
    },
    points: [pointSchema],
    status: {
        type: String,
        enum: ["new", "in-progress", "closed", "delivered", "canceled", "driver-arrived", "confirmed"],
        default: "new",
    },
    expiresAt: { type: Date }, // no default here
    expoPushToken: String,
    statusUpdatedAt: {
        type: Date,
        default: Date.now, // optional: initialize with creation time
    },

    canceledAt: Date,
    cancelFee: Number,
    isActive: {
        type: Boolean,
        default: true
    },
    user_feedback: {
        user_id: { type: Schema.Types.ObjectId, ref: "User" },
        feedback: { type: String, enum: ["a", "b", "c"] },
    },

    driver_feedback: {
        driver_id: { type: Schema.Types.ObjectId, ref: "User" },
        rate: { type: Number, min: 1, max: 5 },
        feedback: { type: String },
    },

});


orderSchema.index({ location: "2dsphere" });

orderSchema.pre<IOrder>("save", function (next) {
    if (!this.expiresAt) {
        this.expiresAt = new Date(this.created_at.getTime() + ORDER_EXPIRY * 60 * 1000);
    }
    next();
});

// Hook for document.save()
orderSchema.pre<IOrder>("save", function (next) {
    if (this.isModified("status")) {
        this.statusUpdatedAt = new Date();
    }

    // Set expiresAt if not defined
    if (!this.expiresAt) {
        this.expiresAt = new Date(this.created_at.getTime() + ORDER_EXPIRY * 60 * 1000);
    }

    next();
});

// Hook for findOneAndUpdate / updateOne / updateMany
orderSchema.pre("findOneAndUpdate", function (next) {
    const update = this.getUpdate() as any;

    if (update.status) {
        update.statusUpdatedAt = new Date();
    }

    next();
});



export const Order: Model<IOrder> = mongoose.model<IOrder>("Order", orderSchema);
