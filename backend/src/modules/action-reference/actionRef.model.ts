import { Schema, model, type Model } from "mongoose";
import type { HydratedDocument } from "mongoose";
import type { ActionReference } from "./actionRef.types.js";

const ActionRefSchema = new Schema<ActionReference>(
  {
    actionRef: {
      type: String,
      required: true,
      index: true,
      unique: true,
    },
    label: {
      en: {
        type: String,
        required: true,
      },
      tl: {
        type: String,
        required: true,
      },
    },
    description: {
      en: {
        type: String,
        required: true,
      },
      tl: {
        type: String,
        required: true,
      },
    },
    imageUrl: {
      type: String,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "action_reference",
  },
);

export type ActionRefModelType = Model<ActionReference>;

export type ActionRefDocument = HydratedDocument<ActionReference>;

export const ActionRefModel = model("ActionRef", ActionRefSchema)