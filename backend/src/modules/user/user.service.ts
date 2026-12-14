import { UserRepository } from "./user.repository.js";
import type {
  IUser,
  ICreateUser,
  IUpdateUser,
  IUserListOptions,
  IUserListResult,
  UserRole,
} from "./user.types.js";

export class UserService {
  /**
   * Find or create user by Clerk ID
   * This is called after Clerk authentication to sync user data
   */
  static async findOrCreateByClerkId(
    clerkId: string,
    payload: ICreateUser,
  ): Promise<{ user: IUser; created: boolean }> {
    // Normalize email
    const normalizedPayload = {
      ...payload,
      email: payload.email.toLowerCase(),
    };

    const result = await UserRepository.findOrCreateByClerkId(
      clerkId,
      normalizedPayload,
    );

    // If user exists, update last login
    if (!result.created) {
      await UserRepository.updateLastLogin(clerkId);
    }

    return result;
  }

  /**
   * Provision city admin access for a Clerk account.
   *
   * The account is created when it does not exist yet, and an existing SIPAT
   * profile is promoted to `city_admin`. Used by the city admin registration
   * flow so a successful Clerk sign-up immediately gets a database profile.
   */
  static async ensureCityAdmin(
    clerkId: string,
    payload: { email: string; name: string },
  ): Promise<{ user: IUser; created: boolean }> {
    const existing = await UserRepository.findByClerkId(clerkId);

    if (existing) {
      await UserRepository.updateLastLogin(clerkId);

      if (existing.role === "admin" || existing.role === "city_admin") {
        return { user: existing, created: false };
      }

      const updated = await UserRepository.updateByClerkId(clerkId, {
        role: "city_admin",
      });

      if (!updated) {
        throw new Error("Unable to grant city admin access");
      }

      return { user: updated, created: false };
    }

    const user = await UserRepository.create({
      clerkId,
      email: payload.email.toLowerCase(),
      name: payload.name,
      role: "city_admin",
    });

    return { user, created: true };
  }

  /**
   * Save the Expo push token reported by the mobile app.
   *
   * The token is owned by the device, not the profile form, so it has its own
   * entry point and is never accepted through `PATCH /users/me`.
   */
  static async updatePushToken(
    clerkId: string,
    token: string,
  ): Promise<IUser | null> {
    const trimmed = token.trim();

    if (!trimmed) {
      throw new Error("Push token is required");
    }

    return UserRepository.updatePushToken(clerkId, trimmed);
  }

  /** Clear the device token (sign-out / notifications disabled). */
  static async clearPushToken(clerkId: string): Promise<IUser | null> {
    return UserRepository.updatePushToken(clerkId, null);
  }

  /** Active farmers who should receive announcement inbox rows. */
  static async getAnnouncementRecipients() {
    return UserRepository.getAnnouncementRecipients("user");
  }

  /** Drop tokens Expo rejected so the next fan-out does not retry them. */
  static async clearInvalidPushTokens(tokens: string[]): Promise<number> {
    return UserRepository.clearPushTokens(tokens);
  }

  /**
   * Get user by Clerk ID
   */
  static async getUserByClerkId(clerkId: string): Promise<IUser | null> {
    return UserRepository.findByClerkId(clerkId);
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string): Promise<IUser | null> {
    return UserRepository.findByEmail(email);
  }

  /**
   * Get user by MongoDB ID
   */
  static async getUserById(id: string): Promise<IUser | null> {
    return UserRepository.findById(id);
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(
    clerkId: string,
    updates: IUpdateUser,
  ): Promise<IUser | null> {
    // Prevent updating clerkId and email through this method
    const {
      name,
      role,
      phoneNumber,
      farmLocation,
      preferredCrops,
      isSeenRegistrationBoard,
    } = updates;

    const safeUpdates: Partial<IUpdateUser> = {};

    if (name !== undefined) safeUpdates.name = name;
    if (role !== undefined) safeUpdates.role = role;
    if (phoneNumber !== undefined) safeUpdates.phoneNumber = phoneNumber;
    if (farmLocation !== undefined) safeUpdates.farmLocation = farmLocation;
    if (preferredCrops !== undefined)
      safeUpdates.preferredCrops = preferredCrops;
    if (isSeenRegistrationBoard !== undefined)
      safeUpdates.isSeenRegistrationBoard = isSeenRegistrationBoard;

    return UserRepository.updateByClerkId(clerkId, safeUpdates);
  }

  /**
   * Update user role (admin only)
   */
  static async updateUserRole(
    clerkId: string,
    role: UserRole,
  ): Promise<IUser | null> {
    // Validate role
    if (!["user", "admin", "city_admin"].includes(role)) {
      throw new Error("Invalid role");
    }

    return UserRepository.updateByClerkId(clerkId, { role });
  }

  /**
   * Update preferred crops for a user
   */
  static async updatePreferredCrops(
    clerkId: string,
    crops: string[],
  ): Promise<IUser | null> {
    // Validate crops
    const validCrops = ["tomato", "eggplant", "pepper", "potato"];
    const invalidCrops = crops.filter((crop) => !validCrops.includes(crop));

    if (invalidCrops.length > 0) {
      throw new Error(`Invalid crops: ${invalidCrops.join(", ")}`);
    }

    // Remove duplicates
    const uniqueCrops = [...new Set(crops)];

    return UserRepository.updatePreferredCrops(clerkId, uniqueCrops);
  }

  /**
   * Deactivate user (soft delete)
   */
  static async deactivateUser(clerkId: string): Promise<IUser | null> {
    const user = await UserRepository.findByClerkId(clerkId);

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.isActive) {
      throw new Error("User is already deactivated");
    }

    return UserRepository.deactivateUser(clerkId);
  }

  /**
   * Reactivate user
   */
  static async reactivateUser(clerkId: string): Promise<IUser | null> {
    const user = await UserRepository.findByClerkId(clerkId);

    if (!user) {
      throw new Error("User not found");
    }

    if (user.isActive) {
      throw new Error("User is already active");
    }

    return UserRepository.reactivateUser(clerkId);
  }

  /**
   * Delete user permanently (admin only)
   */
  static async deleteUser(clerkId: string): Promise<boolean> {
    const user = await UserRepository.findByClerkId(clerkId);

    if (!user) {
      throw new Error("User not found");
    }

    return UserRepository.deleteUser(clerkId);
  }

  /**
   * Get paginated list of users
   */
  static async getUsersList(
    options: IUserListOptions = {},
  ): Promise<IUserListResult> {
    // Set default options
    const listOptions: IUserListOptions = {
      page: options.page || 1,
      limit: Math.min(options.limit || 10, 50), // Max 50 per page
      sortBy: options.sortBy || "createdAt",
      sortOrder: options.sortOrder || "desc",
      filter: options.filter || {},
    };

    return UserRepository.getUsersList(listOptions);
  }

  /**
   * Get all active users by role
   */
  static async getUsersByRole(role: UserRole): Promise<IUser[]> {
    if (!["user", "admin", "city_admin"].includes(role)) {
      throw new Error("Invalid role");
    }

    return UserRepository.getUsersByRole(role);
  }

  /**
   * Check if user has admin role
   */
  static async isAdmin(clerkId: string): Promise<boolean> {
    const user = await UserRepository.findByClerkId(clerkId, {
      includePhoneNumber: false,
      includeFarmLocation: false,
      includePreferredCrops: false,
      includeTimestamps: false,
    });

    return user?.role === "admin";
  }

  /**
   * Check if user exists
   */
  static async userExists(clerkId: string): Promise<boolean> {
    return UserRepository.existsByClerkId(clerkId);
  }

  /**
   * Check if email is already taken
   */
  static async emailExists(email: string): Promise<boolean> {
    return UserRepository.existsByEmail(email);
  }

  /**
   * Get user statistics (admin dashboard)
   */
  static async getUserStats(): Promise<{
    totalUsers: number;
    totalAdmins: number;
    activeUsers: number;
  }> {
    const [allUsers, admins, activeUsers] = await Promise.all([
      UserRepository.getUsersList({ limit: 1 }),
      UserRepository.countByRole("admin"),
      UserRepository.getUsersList({ limit: 1, filter: { isActive: true } }),
    ]);

    return {
      totalUsers: allUsers.total,
      totalAdmins: admins,
      activeUsers: activeUsers.total,
    };
  }
}
