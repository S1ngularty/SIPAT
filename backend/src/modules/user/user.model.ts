import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";
import type { IUser, UserRole } from "./user.types.js";

const userSchema = new Schema<IUser>(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      // `sparse` keeps the unique index buildable for users created before
      // `email` was persisted (they simply have no value for it).
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["user", "admin", "city_admin"] as UserRole[],
      default: "user",
      index: true,
    },
    phoneNumber: {
      type: String,
      sparse: true,
      trim: true,
    },
    expoPushToken: {
      type: String,
      default: null,
      trim: true,
    },
    farmLocation: {
      province: {
        type: String,
        trim: true,
      },
      municipality: {
        type: String,
        trim: true,
      },
      barangay: {
        type: String,
        trim: true,
      },
    },
    preferredCrops: [
      {
        type: String,
        enum: ["tomato", "eggplant", "pepper", "potato", ],
      },
    ],
    isSeenRegistrationBoard: {
      type: Boolean,
      required: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    // No schema default on purpose: users created before this flag existed must
    // read back as `undefined` (treated as "already seen") instead of being
    // pushed through registration onboarding again.
    // hasSeenOnboardScreen: {
    //   type: Boolean,
    // },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: "users",
    versionKey: false,
  },
);

// Compound indexes for common query patterns
userSchema.index({ clerkId: 1, isActive: 1 });
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({
  "farmLocation.province": 1,
  "farmLocation.municipality": 1,
});
userSchema.index({ preferredCrops: 1 });
// Only devices that registered for push notifications have a token; `sparse`
// keeps the index small and lets non-null lookups stay fast.
userSchema.index({ expoPushToken: 1 }, { sparse: true });

export type UserDocument = HydratedDocument<IUser>;

export const UserModel: Model<IUser> = mongoose.model<IUser>(
  "User",
  userSchema,
);
