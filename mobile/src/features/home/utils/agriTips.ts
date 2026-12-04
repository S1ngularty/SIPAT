import tips from "../../../data/agri-tips.json";
import type { Language } from "../../../i18n/types";

export type AgriTip = {
  id: string;
  title: string;
  description: string;
  category: string;
  crops: string[];
};

type RawAgriTip = AgriTip & {
  titleEn?: string;
  descriptionEn?: string;
};

const AGRI_TIPS = tips as RawAgriTip[];

/**
 * One tip per app session.
 *
 * The index is picked once, when this module is first evaluated, so the tip
 * stays stable while the app is open and refreshes on the next launch.
 */
const SESSION_TIP_INDEX = AGRI_TIPS.length
  ? Math.floor(Math.random() * AGRI_TIPS.length)
  : -1;

/** The tip to show this session, localized, or `null` when the list is empty. */
export const getSessionTip = (language: Language = "tl"): AgriTip | null => {
  if (SESSION_TIP_INDEX < 0) return null;

  const tip = AGRI_TIPS[SESSION_TIP_INDEX];

  if (language === "en") {
    return {
      ...tip,
      title: tip.titleEn ?? tip.title,
      description: tip.descriptionEn ?? tip.description,
    };
  }

  return {
    id: tip.id,
    title: tip.title,
    description: tip.description,
    category: tip.category,
    crops: tip.crops,
  };
};
