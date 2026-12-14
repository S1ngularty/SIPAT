import { AnnouncementModel } from "./announcement.model.js";
import type {
  AnnouncementListOptions,
  AnnouncementListResult,
  CreateAnnouncementInput,
  IAnnouncement,
  UpdateAnnouncementInput,
} from "./announcement.types.js";

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export class AnnouncementRepository {
  async create(
    input: CreateAnnouncementInput & {
      status: IAnnouncement["status"];
      createdBy: string;
      createdByName?: string;
    },
  ): Promise<IAnnouncement> {
    return AnnouncementModel.create({
      title: input.title,
      body: input.body,
      status: input.status,
      scheduledAt: input.scheduledAt ?? null,
      createdBy: input.createdBy,
      ...(input.createdByName ? { createdByName: input.createdByName } : {}),
    });
  }

  async findById(id: string): Promise<IAnnouncement | null> {
    return AnnouncementModel.findById(id).exec();
  }

  async update(
    id: string,
    updates: UpdateAnnouncementInput & { publishedAt?: Date | null },
  ): Promise<IAnnouncement | null> {
    return AnnouncementModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    ).exec();
  }

  async delete(id: string): Promise<boolean> {
    const result = await AnnouncementModel.findByIdAndDelete(id).exec();

    return result !== null;
  }

  async list(
    options: AnnouncementListOptions = {},
  ): Promise<AnnouncementListResult> {
    const { page = 1, limit = 20, filter = {} } = options;
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = {};

    if (filter.status) query.status = filter.status;

    if (filter.search?.trim()) {
      const regex = new RegExp(escapeRegex(filter.search.trim()), "i");
      query.$or = [{ title: regex }, { body: regex }];
    }

    const [data, total] = await Promise.all([
      AnnouncementModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      AnnouncementModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /** Scheduled announcements whose delivery time has arrived. */
  async findDue(now: Date = new Date()): Promise<IAnnouncement[]> {
    return AnnouncementModel.find({
      status: "scheduled",
      scheduledAt: { $ne: null, $lte: now },
    })
      .sort({ scheduledAt: 1 })
      .exec();
  }

  /**
   * Atomically move one due announcement to `published`. Returns `null` when
   * another process already published it, which keeps delivery exactly-once
   * if the API ever runs in more than one instance.
   */
  async claimForPublishing(
    id: string,
  ): Promise<IAnnouncement | null> {
    return AnnouncementModel.findOneAndUpdate(
      { _id: id, status: { $ne: "published" } },
      { $set: { status: "published", publishedAt: new Date() } },
      { new: true },
    ).exec();
  }
}

export const announcementRepository = new AnnouncementRepository();
