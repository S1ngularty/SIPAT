import { UserService } from "../user/user.service.js";
import type { NotificationService } from "../notification/notification.service.js";
import type { AnnouncementRepository } from "./announcement.repository.js";
import type {
  AnnouncementDto,
  AnnouncementListOptions,
  CreateAnnouncementInput,
  IAnnouncement,
  PublishAnnouncementResult,
  UpdateAnnouncementInput,
} from "./announcement.types.js";

const toDto = (announcement: IAnnouncement): AnnouncementDto => ({
  id: announcement._id.toString(),
  title: announcement.title,
  body: announcement.body,
  status: announcement.status,
  scheduledAt: announcement.scheduledAt ?? null,
  publishedAt: announcement.publishedAt ?? null,
  createdBy: announcement.createdBy,
  ...(announcement.createdByName
    ? { createdByName: announcement.createdByName }
    : {}),
  createdAt: announcement.createdAt,
  updatedAt: announcement.updatedAt,
});

export class AnnouncementService {
  constructor(
    private readonly announcementRepository: AnnouncementRepository,
    private readonly notificationService: NotificationService,
  ) {}

  async create(
    input: CreateAnnouncementInput,
    actor: { clerkId: string; name?: string },
  ): Promise<AnnouncementDto> {
    const announcement = await this.announcementRepository.create({
      title: input.title,
      body: input.body,
      // A scheduled announcement is published by the hourly job; without a
      // date it stays a draft until the admin schedules or publishes it.
      status: input.scheduledAt ? "scheduled" : "draft",
      scheduledAt: input.scheduledAt ?? null,
      createdBy: actor.clerkId,
      ...(actor.name ? { createdByName: actor.name } : {}),
    });

    return toDto(announcement);
  }

  async update(
    id: string,
    input: UpdateAnnouncementInput,
  ): Promise<AnnouncementDto> {
    const existing = await this.announcementRepository.findById(id);

    if (!existing) {
      throw new Error("Announcement not found");
    }

    const updates: UpdateAnnouncementInput & { publishedAt?: Date | null } = {};

    if (input.title !== undefined) updates.title = input.title;
    if (input.body !== undefined) updates.body = input.body;

    // Scheduling always wins over a bare status change, because the date is
    // what the cron job actually reads.
    if (input.scheduledAt !== undefined) {
      updates.scheduledAt = input.scheduledAt;
      updates.status = input.scheduledAt ? "scheduled" : "draft";
    } else if (input.status !== undefined) {
      updates.status = input.status;

      if (input.status === "draft") {
        updates.scheduledAt = null;
      }
    }

    if (
      updates.status === "scheduled" &&
      !(updates.scheduledAt ?? existing.scheduledAt)
    ) {
      throw new Error("A scheduled announcement needs a schedule date");
    }

    const updated = await this.announcementRepository.update(id, updates);

    if (!updated) {
      throw new Error("Announcement not found");
    }

    return toDto(updated);
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.announcementRepository.delete(id);

    if (!deleted) {
      throw new Error("Announcement not found");
    }
  }

  async getById(id: string): Promise<AnnouncementDto | null> {
    const announcement = await this.announcementRepository.findById(id);

    return announcement ? toDto(announcement) : null;
  }

  async list(options: AnnouncementListOptions = {}): Promise<{
    data: AnnouncementDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const result = await this.announcementRepository.list({
      page: options.page ?? 1,
      limit: Math.min(options.limit ?? 20, 100),
      filter: options.filter ?? {},
    });

    return {
      data: result.data.map(toDto),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }

  /** Publish immediately, then deliver to every active farmer. */
  async publishNow(id: string): Promise<PublishAnnouncementResult> {
    const existing = await this.announcementRepository.findById(id);

    if (!existing) {
      throw new Error("Announcement not found");
    }

    if (existing.status === "published") {
      return { announcement: toDto(existing), recipients: 0 };
    }

    const claimed = await this.announcementRepository.claimForPublishing(id);

    if (!claimed) {
      throw new Error("Announcement could not be published");
    }

    const recipients = await this.deliver(claimed);

    return { announcement: toDto(claimed), recipients };
  }

  /**
   * Hourly scheduler entry point. Claims each due announcement before delivery
   * so two runs (or two API instances) never notify the same farmers twice.
   */
  async publishDue(
    now: Date = new Date(),
  ): Promise<Array<{ id: string; recipients: number }>> {
    const due = await this.announcementRepository.findDue(now);
    const published: Array<{ id: string; recipients: number }> = [];

    for (const announcement of due) {
      const id = announcement._id.toString();

      try {
        const claimed = await this.announcementRepository.claimForPublishing(id);

        if (!claimed) continue;

        const recipients = await this.deliver(claimed);

        published.push({ id, recipients });
        console.log(
          `Announcement ${id} published to ${recipients} farmer(s).`,
        );
      } catch (error) {
        console.error(`Failed to publish announcement ${id}:`, error);
      }
    }

    return published;
  }

  /** Write one inbox row per farmer and push to their registered devices. */
  private async deliver(announcement: IAnnouncement): Promise<number> {
    const recipients = await UserService.getAnnouncementRecipients();

    return this.notificationService.broadcast(recipients, {
      type: "announcement",
      title: announcement.title,
      body: announcement.body,
      data: { announcementId: announcement._id.toString() },
    });
  }
}
