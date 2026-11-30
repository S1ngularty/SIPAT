import { Schema, model } from "mongoose";
import type { HydratedDocument } from "mongoose";
import type { ActionReference } from "../action-reference/actionRef.types.js";
import type {
  Diagnosis,
  GroqRecommendation,
  GroqTerm,
} from "./diagnosis.types.js";

/**
 * A glossary entry returned by the LLM. `_id: false` keeps the stored/returned
 * shape identical to `GroqTerm`, so the API and mobile app see exactly
 * `id`, `term`, `definition`.
 */
const groqTermSchema = new Schema<GroqTerm>(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },

    term: {
      type: String,
      required: true,
      trim: true,
    },

    definition: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/**
 * One recommended action. `actionRef` is optional and points at an
 * `action_reference` record when the LLM matched one.
 */
const groqRecommendationSchema = new Schema<GroqRecommendation>(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },

    actionRef: {
      type: String,
      required: false,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/**
 * Snapshot of the action command the LLM referenced, resolved from the
 * `action_reference` collection when the analysis was generated. Stored with
 * the analysis so the client keeps the label/description/image even if the
 * reference record changes later.
 */
const diagnosisActionReferenceSchema = new Schema<ActionReference>(
  {
    actionRef: {
      type: String,
      required: true,
      trim: true,
    },

    label: {
      en: { type: String, required: true },
      tl: { type: String, required: true },
    },

    description: {
      en: { type: String, required: true },
      tl: { type: String, required: true },
    },

    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const diagnosisSchema = new Schema<Diagnosis>(
  {
    diagnosisName: {
      type: String,
      required: false,
    },
    videoId: {
      type: Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      unique: true,
      index: true,
    },

    results: {
      type: [
        {
          trackId: {
            type: Number,
            required: true,
          },

          crop: {
            type: String,
            required: true,
            trim: true,
          },

          condition: {
            type: String,
            required: true,
            trim: true,
          },

          confidence: {
            type: Number,
            required: true,
            min: 0,
            max: 1,
          },

          duration: {
            type: Number,
            required: true,
            min: 0,
          },

          observations: {
            type: Number,
            required: true,
            min: 0,
          },

          evidenceKey: {
            type: String,
            required: true,
            trim: true,
          },
        },
      ],
      default: [],
    },

    analysis: {
      summary: String,
      recommendations: {
        type: [groqRecommendationSchema],
        default: [],
      },
      terms: {
        type: [groqTermSchema],
        default: [],
      },
      actions: {
        type: [diagnosisActionReferenceSchema],
        default: [],
      },
    },
    isSaved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export type DiagnosisDoc = HydratedDocument<Diagnosis>;

export const DiagnosisModel = model("Diagnosis", diagnosisSchema);
