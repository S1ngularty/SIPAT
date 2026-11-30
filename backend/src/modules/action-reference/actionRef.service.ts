
import { ActionRefRepository } from "./actionRef.repository.js";
import type {
  CreateActionReference,
  ActionReferenceList,
  UpdateActionReference,
  DeleteActionReference,
  GetActionReference,
  ActionReference,
  ActionReferenceBulkUpsertResult,
} from "./actionRef.types.js";

export class ActionRefService {
  constructor(
    private readonly repository: ActionRefRepository,
  ) {}

  async create(
    input: CreateActionReference,
  ): Promise<ActionReference> {
    return this.repository.create(input);
  }

  async upsertMany(
    inputs: CreateActionReference[],
  ): Promise<ActionReferenceBulkUpsertResult> {
    if (inputs.length === 0) {
      throw new Error("At least one action reference is required.");
    }

    return this.repository.upsertMany(inputs);
  }

  async findAll(): Promise<ActionReferenceList> {
    return this.repository.findAll();
  }

  async findByActionRef(
    actionRef: string,
  ): Promise<GetActionReference> {
    this.validateActionRef(actionRef);

    return this.repository.findByActionRef(actionRef);
  }

  async update(
    input: UpdateActionReference,
  ): Promise<GetActionReference> {
    this.validateActionRef(input.actionRef);

    return this.repository.update(input);
  }

  async delete(
    input: DeleteActionReference,
  ): Promise<GetActionReference> {
    this.validateActionRef(input.actionRef);

    return this.repository.delete(input);
  }

  private validateActionRef(actionRef: string): void {
    if (!actionRef || !actionRef.trim()) {
      throw new Error("Action reference is required.");
    }
  }
}
