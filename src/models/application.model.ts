import mongoose, { Schema, Document, Model } from "mongoose";

export interface IApplication extends Document {
    created_at: Date;
    name: string;
    phoneNumber: string;
    email: string;
    status: "new" | "approved" | "rejected";
}

const applicationSchema: Schema<IApplication> = new Schema({
    created_at: {
        type: Date,
        default: Date.now,
    },
    name: {
        type: String,
        required: [true, 'An application must have a name'],
    },
    phoneNumber: {
        type: String,
        required: [true, 'An application must have a phone number'],
        unique: true
    },
    email: {
        type: String,
        required: [true, 'An application must have an email'],
        unique: true
    },
    status: {
        type: String,
        enum: ["new", "approved", "rejected"],
        default: "new",
    },
});

export const Application: Model<IApplication> = mongoose.model<IApplication>("Application", applicationSchema);
