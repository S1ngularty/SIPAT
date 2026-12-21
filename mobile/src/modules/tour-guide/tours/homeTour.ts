import type { TourDefinition } from "guideway";
import type { TranslationKey } from "../../../i18n";

export const HOME_TOUR_ID = "home";

/**
 * Step copy lives in the translation dictionary. The tooltip resolves these
 * keys against the active language at render time, so changing language while
 * the app is open updates the tour copy too.
 */
const copy = {
  chat: {
    title: "tour.home.chat.title",
    body: "tour.home.chat.body",
  },
  notifications: {
    title: "tour.home.notifications.title",
    body: "tour.home.notifications.body",
  },
  weather: {
    title: "tour.home.weather.title",
    body: "tour.home.weather.body",
  },
  flora: {
    title: "tour.home.flora.title",
    body: "tour.home.flora.body",
  },
  recent: {
    title: "tour.home.recent.title",
    body: "tour.home.recent.body",
  },
  browse: {
    title: "tour.home.browse.title",
    body: "tour.home.browse.body",
  },
} as const satisfies Record<string, { title: TranslationKey; body: TranslationKey }>;

export const homeTour: TourDefinition = {
  id: HOME_TOUR_ID,
  showOnce:false,
  steps: [
    {
      id: "home-header-chat",
      ...copy.chat,
      cutout: { shape: "rounded", padding: 6, radius: 12 },
      placement: "bottom",
    },
    {
      id: "home-header-notification",
      ...copy.notifications,
      cutout: { shape: "rounded", padding: 6, radius: 12 },
      placement: "bottom",
    },
    {
      id: "home-weather",
      ...copy.weather,
      cutout: { shape: "rounded", padding: 4, radius: 22 },
      placement: "bottom",
    },
    {
      id: "home-chat-prompt",
      ...copy.flora,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      // The prompt bar sits low on the screen; put the tooltip above it so its
      // buttons are not squeezed against the bottom edge / dev overlay.
      placement: "top",
    },
    {
      id: "home-recent-diagnoses",
      ...copy.recent,
      cutout: { shape: "rounded", padding: 4, radius: 16 },
      placement: "bottom",
    },
    {
      id: "home-browse-problems",
      ...copy.browse,
      cutout: { shape: "rounded", padding: 4, radius: 16 },
      placement: "top",
    },
  ],
};
