import { Request, Response, NextFunction } from "express";
import jwt, { SignOptions, Secret } from "jsonwebtoken";
import User, { IUser } from "../models/user.model";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import { config } from "../config/config";
import * as crypto from "crypto";
import * as factory from "./factoryController";


export const getAllUsers = factory.getAll(User);
export const getOneUser = factory.getOne(User);
export const updateUser = factory.updateOne(User, "User");
export const deleteUser = factory.deleteOne(User, "User");


const signToken = (id: string, role: string): string => {
    const payload = { id, role };
    const secret: Secret = config.jwt.secret as Secret;

    const options: SignOptions = { expiresIn: config.jwt.expiresIn as any }; // cast string to any

    return jwt.sign(payload, secret, options);
};

// Send token response
const createSendToken = (user: IUser, statusCode: number, res: Response) => {
    const token = signToken(user._id.toString(), user.type);
    res.status(statusCode).json({ success: true, token, data: { user } });
};

export const loginDriver = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { email, pin } = req.body;

        if (!email || !pin) {
            return next(new AppError("Please provide email and PIN", 400));
        }

        // Find user by email only, tenant is stored on the user object
        const user = await User.findOne({ email }).select("+pin");

        if (!user || !(await user.correctPin(pin))) {
            return next(new AppError("Incorrect email or PIN", 401));
        }

        // At this point, user.tenant is available for multi-tenant logic
        createSendToken(user, 200, res);
    }
);

export const login = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { email, pin } = req.body;
        console.log(email, pin);

        if (!email || !pin) {
            return next(new AppError("Please provide email and PIN", 400));
        }

        // Find user by email
        const user = await User.findOne({ email }).select("+pin");
        console.log(user);

        if (!user || !(await user.correctPin(pin))) {
            return next(new AppError("Incorrect email or PIN", 401));
        }

        // Send token to create session
        createSendToken(user, 200, res);
    }
);

export const signup = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { name, pin, email, phoneNumber } = req.body;
        console.log(name);
        console.log(email);
        console.log(phoneNumber);
        console.log(pin);

        if (!name || !pin || !email || !phoneNumber) {
            return next(new AppError("Name, PIN and Email and phoneNumber are required", 400));
        }

        // Create the new user
        const newUser = await User.create({
            name,
            email,
            phoneNumber,
            pin,
            type: "user", // default role
        });

        // Generate JWT token with id and role
        const token = signToken(newUser._id.toString(), newUser.type);

        res.status(201).json({
            success: true,
            data: { user: newUser },
            token, // return the token to create session
        });
    }
);

export const createDriverUser = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { name, pin, email, phoneNumber } = req.body;

        if (!name || !pin || !phoneNumber) {
            return next(new AppError("Name, PIN, and phoneNumber and email are required", 400));
        }

        const newUser = await User.create({
            name,
            pin,
            type: 'driver',
            email,
            phoneNumber
        });

        res.status(201).json({ success: true, data: { user: newUser } });
    }
);

export const createAdminUser = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { name, pin, email } = req.body;

        if (!name || !pin) {
            return next(new AppError("Name, PIN, and type are required", 400));
        }

        const newUser = await User.create({
            name,
            pin,
            type: 'admin',
            email,
        });

        res.status(201).json({ success: true, data: { user: newUser } });
    }
);

export const forgotPin = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { email } = req.body;

        if (!email) return next(new AppError("Please provide email", 400));

        const user = await User.findOne({ email });
        if (!user) return next(new AppError("No user with that email", 404));

        const resetToken = user.createPinResetToken();
        await user.save({ validateBeforeSave: false });

        // In production: send resetToken via email link
        // e.g., `${req.protocol}://${req.get("host")}/api/v1/auth/resetPin/${resetToken}`
        res.status(200).json({
            success: true,
            message: `Reset token (send via email in production): ${resetToken}`,
        });
    }
);

export const resetPin = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const hashedToken = crypto
            .createHash("sha256")
            .update(req.params.token)
            .digest("hex");
        console.log(hashedToken);

        const user = await User.findOne({
            pinResetToken: hashedToken,
            pinResetExpires: { $gt: new Date() },
        }).select("+pin");

        if (!user) return next(new AppError("Token is invalid or expired", 400));

        user.pin = req.body.pin;
        user.pinResetToken = undefined;
        user.pinResetExpires = undefined;
        await user.save();

        res.status(200).json({ success: true, message: "PIN reset successfully" });
    }
);