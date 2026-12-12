import { NotificationModel } from "./notification.model.js";
import type {
  CreateNotificationInput,
  INotification,
  INotificationListOptions,
  INotificationListResult,
} from "./notification.types.js";

/** Insert in bounded batches so an announcement to many farmers stays small. */
const INSERT_CHUNK_SIZE = 500;

export class NotificationRepository {
  async create(
    input: CreateNotificationInput,
  ): Promise<INotification> {
    return NotificationModel.create({
      ...input,
      data: input.data ?? {},
    });
  }

  /** One document per recipient; used by the announcement fan-out. */
  async createMany(
    inputs: CreateNotificationInput[],
  ): Promise<number> {
    if (inputs.length === 0) return 0;

    let inserted = 0;

    for (let index = 0; index < inputs.length; index += INSERT_CHUNK_SIZE) {
      const batch = inputs.slice(index, index + INSERT_CHUNK_SIZE);

      const created = await NotificationModel.insertMany(
        batch.map((input) => ({ ...input, data: input.data ?? {} })),
        { ordered: false },
      );

      inserted += created.length;
    }

    return inserted;
  }

  async findByUser(
    options: INotificationListOptions,
  ): Promise<INotificationListResult> {
    const { page = 1, limit = 20, filter } = options;
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = { userId: filter.userId };

    if (filter.type) query.type = filter.type;
    if (filter.isRead !== undefined) query.isRead = filter.isRead;

    const [data, total, unread] = await Promise.all([
      NotificationModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      NotificationModel.countDocuments(query).exec(),
      NotificationModel.countDocuments({
        userId: filter.userId,
        isRead: false,
      }).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      unread,
    };
  }

  async countUnread(
    userId: string,
    type?: INotification["type"],
  ): Promise<number> {
    return NotificationModel.countDocuments({
      userId,
      isRead: false,
      ...(type ? { type } : {}),
    }).exec();
  }

  /** Marks one notification read; scoped by user so ids cannot be guessed. */
  async markRead(
    userId: string,
    notificationId: string,
  ): Promise<INotification | null> {
    return NotificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { $set: { isRead: true, readAt: new Date() } },
      { new: true },
    ).exec();
  }

  async markAllRead(userId: string, type?: INotification["type"]) {
    return NotificationModel.updateMany(
      {
        userId,
        isRead: false,
        ...(type ? { type } : {}),
      },
      { $set: { isRead: true, readAt: new Date() } },
    ).exec();
  }
}

export const notificationRepository = new NotificationRepository();
