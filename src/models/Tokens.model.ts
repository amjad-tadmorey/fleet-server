import mongoose, { Schema, Document } from "mongoose";

export interface IToken extends Document {
    token: string;
    userId?: mongoose.Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}

const TokenSchema: Schema<IToken> = new Schema(
    {
        token: { type: String, required: true, unique: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    },
    { timestamps: true }
);

// avoid model overwrite in watch mode
export default (mongoose.models.Token as mongoose.Model<IToken>) ||
    mongoose.model<IToken>("Token", TokenSchema);
