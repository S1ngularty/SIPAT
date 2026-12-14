import type { Document, Types } from "mongoose";

export type UserRole = "user" | "admin" | "city_admin";

export interface IUser extends Document {
  _id: Types.ObjectId;
  clerkId: string;
  email?: string;
  name: string;
  role: UserRole;
  phoneNumber?: string;
  /**
   * Expo push token of the device that most recently signed in. Used to notify
   * the farmer when an analysis finishes or an announcement is published.
   */
  expoPushToken?: string | null;
  farmLocation?: {
    province?: string;
    municipality?: string;
    barangay?: string;
  };
  preferredCrops?: string[];
  isSeenRegistrationBoard?: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateUser {
  clerkId: string;
  email: string;
  name: string;
  role?: UserRole;
  phoneNumber?: string;
  expoPushToken?: string | null;
  farmLocation?: {
    province?: string;
    municipality?: string;
    barangay?: string;
  };
  preferredCrops?: string[];
  isSeenRegistrationBoard?: boolean;
  isActive?: boolean;
  lastLoginAt?: Date;
}

export interface IUpdateUser {
  name?: string | undefined;
  role?: UserRole;
  phoneNumber?: string | undefined;
  farmLocation?:
    | {
        province?: string | undefined;
        municipality?: string | undefined;
        barangay?: string | undefined;
      }
    | undefined;
  preferredCrops?: string[] | undefined;
  isSeenRegistrationBoard?: boolean | undefined;
  isActive?: boolean;
  lastLoginAt?: Date;
}

export interface IUserFilter {
  clerkId?: string | undefined;
  email?: string | undefined;
  role?: UserRole | undefined;
  isActive?: boolean | undefined;
  province?: string | undefined;
  municipality?: string | undefined;
  preferredCrops?: string[] | undefined;
}

/**
 * Active farmer who should receive an announcement. The push token is optional
 * because every farmer gets an inbox row, but only devices that registered a
 * token can be pushed to.
 */
export interface IUserAnnouncementRecipient {
  clerkId: string;
  expoPushToken?: string | null;
}

export interface IUserProjection {
  includePhoneNumber?: boolean;
  includeFarmLocation?: boolean;
  includePreferredCrops?: boolean;
  includeTimestamps?: boolean;
}

export interface IUserListOptions {
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "updatedAt" | "name" | "email";
  sortOrder?: "asc" | "desc";
  filter?: IUserFilter;
  projection?: IUserProjection;
}

export interface IUserListResult {
  users: IUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
