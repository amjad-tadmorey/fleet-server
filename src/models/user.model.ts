import mongoose, { Schema, Document, Types } from "mongoose";
import * as crypto from "crypto";
import bcrypt from "bcrypt";

export interface IUser extends Document {
    _id: string;
    name: string;
    phoneNumber: string;
    pin: string;
    type: "super-admin" | "admin" | "user" | "driver";
    email?: string;
    pinChangedAt?: Date;
    pinResetToken?: string;
    pinResetExpires?: Date;
    correctPin(candidatePin: string): Promise<boolean>;
    createPinResetToken(): string;
}

const userSchema: Schema<IUser> = new Schema(
    {
        name: {
            type: String,
            required: [true, "Please provide a name"],
            trim: true,
        },
        phoneNumber: {
            type: String,
            required: [true, "Please provide a phoneNumber"],
        },
        pin: {
            type: String,
            required: [true, "Please provide a PIN"],
            minlength: [4, "PIN must be at least 4 digits"],
            maxlength: [6, "PIN must be at most 6 digits"],
            select: false, // never return PIN by default
        },
        type: {
            type: String,
            enum: ["super-admin", "admin", "user", "driver"],
            required: [true, 'a user must have a type']
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            unique: true,
        },
        pinResetToken: {
            type: String,
            select: false, // optional: don’t return in queries by default
        },
        pinResetExpires: Date,
        pinChangedAt: Date,
    },
    { timestamps: true }
);

// Encrypt PIN before saving
userSchema.pre<IUser>("save", async function (next) {
    if (!this.isModified("pin")) return next();
    this.pin = await bcrypt.hash(this.pin, 12);
    next();
});

// Check if entered PIN is correct
userSchema.methods.correctPin = async function (
    candidatePin: string
): Promise<boolean> {
    return await bcrypt.compare(candidatePin, this.pin);
};

userSchema.methods.createPinResetToken = function (): string {
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store hashed version in DB
    this.pinResetToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
    this.pinResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    return resetToken; // send this in email
};

const User = mongoose.model<IUser>("User", userSchema);

export default User;
