
import { ActionRefModel } from "./actionRef.model.js";
import type {
  CreateActionReference,
  ActionReferenceList,
  UpdateActionReference,
  DeleteActionReference,
  GetActionReference,
  ActionReference,
  ActionReferenceBulkUpsertResult,
} from "./actionRef.types.js";

export class ActionRefRepository {
  async create(input: CreateActionReference): Promise<ActionReference> {
    const created = await ActionRefModel.create(input);

    return created.toObject();
  }

  async upsertMany(
    inputs: CreateActionReference[],
  ): Promise<ActionReferenceBulkUpsertResult> {
    if (inputs.length === 0) {
      return { matched: 0, modified: 0, upserted: 0, total: 0 };
    }

    const result = await ActionRefModel.bulkWrite(
      inputs.map((input) => ({
        updateOne: {
          filter: { actionRef: input.actionRef },
          update: { $set: input },
          upsert: true,
        },
      })),
      { ordered: false },
    );

    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
      total: inputs.length,
    };
  }

  async findAll(): Promise<ActionReferenceList> {
    return ActionRefModel.find()
      .lean<ActionReference[]>()
      .exec();
  }

  async findByActionRef(
    actionRef: string,
  ): Promise<GetActionReference> {
    return ActionRefModel.findOne({ actionRef })
      .lean<ActionReference>()
      .exec();
  }

  async update(
    input: UpdateActionReference,
  ): Promise<GetActionReference> {
    return ActionRefModel.findOneAndUpdate(
      { actionRef: input.actionRef },
      { $set: input },
      { new: true, runValidators: true },
    )
      .lean<ActionReference>()
      .exec();
  }

  async delete(
    input: DeleteActionReference,
  ): Promise<GetActionReference> {
    return ActionRefModel.findOneAndDelete({
      actionRef: input.actionRef,
    })
      .lean<ActionReference>()
      .exec();
  }
}
