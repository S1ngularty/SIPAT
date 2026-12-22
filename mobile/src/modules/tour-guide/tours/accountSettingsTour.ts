import type { TourDefinition } from "guideway";
import type { TranslationKey } from "../../../i18n";

export const ACCOUNT_SETTINGS_TOUR_ID = "account-settings";

/** Step copy keys; resolved by the tooltip in the active language. */
const copy = {
  profile: {
    title: "tour.account.profile.title",
    body: "tour.account.profile.body",
  },
  account: {
    title: "tour.account.account.title",
    body: "tour.account.account.body",
  },
  farm: {
    title: "tour.account.farm.title",
    body: "tour.account.farm.body",
  },
  preferences: {
    title: "tour.account.preferences.title",
    body: "tour.account.preferences.body",
  },
  support: {
    title: "tour.account.support.title",
    body: "tour.account.support.body",
  },
  logout: {
    title: "tour.account.logout.title",
    body: "tour.account.logout.body",
  },
} as const satisfies Record<string, { title: TranslationKey; body: TranslationKey }>;

export const accountSettingsTour: TourDefinition = {
  id: ACCOUNT_SETTINGS_TOUR_ID,
  steps: [
    {
      id: "account-profile",
      ...copy.profile,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      placement: "bottom",
    },
    {
      id: "account-account",
      ...copy.account,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      placement: "bottom",
    },
    {
      id: "account-farm",
      ...copy.farm,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      placement: "bottom",
    },
    {
      id: "account-preferences",
      ...copy.preferences,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      placement: "bottom",
    },
    {
      id: "account-support",
      ...copy.support,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      placement: "bottom",
    },
    {
      id: "account-logout",
      ...copy.logout,
      cutout: { shape: "rounded", padding: 4, radius: 20 },
      placement: "top",
    },
  ],
};
