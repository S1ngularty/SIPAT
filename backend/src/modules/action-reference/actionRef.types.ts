export interface LocalizedText {
  en: string;
  tl: string;
}

export interface ActionReference {
  actionRef: string;
  label: LocalizedText;
  description: LocalizedText;
  imageUrl: string;
}

export type CreateActionReference = ActionReference;
export type ActionReferenceList = ActionReference[];
export type UpdateActionReference = ActionReference;
export type DeleteActionReference = Pick<ActionReference, "actionRef">;
export type GetActionReference = ActionReference | null;


export interface ActionReferenceBulkUpsertResult {
    matched: number;
    modified: number;
    upserted: number;
    total: number;
}