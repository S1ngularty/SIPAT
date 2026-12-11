import { weatherService } from "../weather/index.js";
import { actionRefService } from "../action-reference/index.js";

import { VideoRepository } from "./video.repository.js";
import { VideoService } from "./video.service.js";
import { ThumbnailService } from "./thumbnail.service.js";
import { AIProcessingService } from "./ai-processing.service.js";
import { VideoController } from "./video.controller.js";

export const videoRepository = new VideoRepository();
export const thumbnailService = new ThumbnailService(videoRepository);

export const aiProcessingService = new AIProcessingService(
  videoRepository,
  weatherService,
  actionRefService,
);

export const videoService = new VideoService(
  videoRepository,
  thumbnailService,
  aiProcessingService,
);

export const videoController = new VideoController(
  videoService,
  thumbnailService,
);
