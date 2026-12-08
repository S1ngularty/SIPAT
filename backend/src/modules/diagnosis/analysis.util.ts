import type { ActionReference } from "../action-reference/actionRef.types.js";
import type { DiagnosisResult, GroqAnalysis } from "./diagnosis.types.js";

/**
 * Crop labels have appeared in several forms over time: raw detector labels
 * (`tomato_leaf`), human-readable labels (`Tomato Leaf`), and the localized
 * labels written by the processing pipeline (`kamatis`). Normalise all of them
 * to one canonical local key.
 */
const CROP_ALIASES: Record<string, string> = {
  eggplant_leaf: "talong",
  eggplant_fruit: "talong",
  eggplant: "talong",
  talong: "talong",
  tomato_leaf: "kamatis",
  tomato_lear: "kamatis",
  tomato: "kamatis",
  kamatis: "kamatis",
  chili_leaves: "sili",
  chili_leaf: "sili",
  chili: "sili",
  sili: "sili",
  potato_leaf: "patatas",
  potato: "patatas",
  patatas: "patatas",
  unknown: "unknown",
};

const LOCAL_CROP_LABELS = new Set(["talong", "kamatis", "sili", "patatas"]);

export const canonicalCropKey = (crop: string): string => {
  const key = crop.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return CROP_ALIASES[key] ?? key;
};

/**
 * The LLM receives the same local crop names the mobile app shows so its
 * summary reads naturally.
 */
export const normalizeCropLabel = (crop: string): string => {
  const key = canonicalCropKey(crop);
  return LOCAL_CROP_LABELS.has(key) ? key : "unknown";
};

/** Action refs are stored with a leading slash; tolerate both forms. */
export const normalizeActionRef = (value: string): string => {
  const trimmed = value.trim();
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

/**
 * Collects every action command the LLM used, resolves it against the records
 * read from `action_reference`, and attaches the unique records to the
 * analysis. Unknown refs are dropped instead of being persisted as dangling
 * pointers.
 */
export const attachActionReferences = (
  analysis: GroqAnalysis,
  references: ActionReference[],
): GroqAnalysis => {
  const byActionRef = new Map(
    references.map((reference) => [
      normalizeActionRef(reference.actionRef),
      reference,
    ]),
  );

  const used: ActionReference[] = [];
  const seen = new Set<string>();

  const recommendations = analysis.recommendations.map((recommendation) => {
    if (!recommendation.actionRef) return recommendation;

    const key = normalizeActionRef(recommendation.actionRef);
    const reference = byActionRef.get(key);

    if (!reference) return { text: recommendation.text };

    if (!seen.has(key)) {
      seen.add(key);
      used.push(reference);
    }

    return { ...recommendation, actionRef: reference.actionRef };
  });

  return { ...analysis, recommendations, actions: used };
};

/** Detection shape expected by the Groq analysis prompt. */
export interface GroqDetection {
  track_id: string;
  crop: string;
  condition: string;
  confidence: string;
  duration: string;
  observations: string;
  evidence_key: string;
}

/**
 * Convert a stored diagnosis result back into the prompt shape. Re-analysis
 * after an evidence correction uses this so the LLM sees exactly the evidence
 * that remains in the diagnosis.
 */
export const toGroqDetection = (result: DiagnosisResult): GroqDetection => ({
  track_id: String(result.trackId),
  crop: normalizeCropLabel(result.crop),
  condition: result.condition,
  confidence: String(result.confidence),
  duration: String(result.duration),
  observations: String(result.observations),
  evidence_key: result.evidenceKey,
});
