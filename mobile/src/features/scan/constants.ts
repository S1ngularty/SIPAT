/**
 * Hard cap for every video SIPAT accepts, whether recorded in-app or picked
 * from the gallery. Recorded clips stop on their own; picked clips longer than
 * this go through the trim editor first.
 */
export const MAX_VIDEO_DURATION_SECONDS = 15;
export const MAX_VIDEO_DURATION_MS = MAX_VIDEO_DURATION_SECONDS * 1000;
