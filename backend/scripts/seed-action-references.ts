
/**
 * Seed / import action reference data.
 *
 * Usage (run from `backend/`):
 *   npm run seed:action-references
 *   npm run seed:action-references -- --file ./seeds/other.json
 *   npm run seed:action-references -- --dry-run
 *   npm run seed:action-references -- --drop
 *
 * The import is idempotent: records are matched on their stable
 * `actionRef` and updated in place, so re-running never creates duplicates.
 */
import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";

import { ActionRefRepository } from "../src/modules/action-reference/actionRef.repository.js";
import { createActionReferenceSchema } from "../src/modules/action-reference/actionRef.validation.js";
import { ActionRefModel } from "../src/modules/action-reference/actionRef.model.js";

import type { CreateActionReference } from "../src/modules/action-reference/actionRef.types.js";

interface SettledItem {
  valid: CreateActionReference[];
  invalid: { index: number; actionRef?: string; errors: unknown }[];
}

function readFlag(name: string): boolean {
  return process.argv.includes(name);
}

function readOption(name: string): string | undefined {
  const index = process.argv.indexOf(name);

  if (index === -1) return undefined;

  return process.argv[index + 1];
}

/**
 * Accepts a bare array, `{ actionReferences: [...] }`,
 * or `{ data: [...] }`.
 */
function extractItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const candidate = record.actionReferences ?? record.data;

    if (Array.isArray(candidate)) return candidate;
  }

  throw new Error(
    "Seed file must be an array or an object with an `actionReferences` / `data` array",
  );
}

function validateItems(items: unknown[]): SettledItem {
  const valid: CreateActionReference[] = [];

  const invalid: {
    index: number;
    actionRef?: string;
    errors: unknown;
  }[] = [];

  const seen = new Set<string>();

  items.forEach((item, index) => {
    const parsed = createActionReferenceSchema.safeParse(item);

    if (!parsed.success) {
      invalid.push({
        index,
        errors: parsed.error.flatten(),
      });
      return;
    }

    if (seen.has(parsed.data.actionRef)) {
      invalid.push({
        index,
        actionRef: parsed.data.actionRef,
        errors: {
          _errors: [
            `Duplicate actionRef "${parsed.data.actionRef}" in seed file`,
          ],
        },
      });

      return;
    }

    seen.add(parsed.data.actionRef);
    valid.push(parsed.data);
  });

  return { valid, invalid };
}

async function main(): Promise<void> {
  const filePath = path.resolve(
    process.cwd(),
    readOption("--file") ?? "seeds/action-references.json",
  );

  const dryRun = readFlag("--dry-run");
  const shouldDrop = readFlag("--drop");

  const raw = await readFile(filePath, "utf8");
  const payload = JSON.parse(raw) as unknown;
  const items = extractItems(payload);

  const { valid, invalid } = validateItems(items);

  console.log(`Loaded ${items.length} record(s) from ${filePath}`);
  console.log(`  valid: ${valid.length}`);
  console.log(`  invalid: ${invalid.length}`);

  if (invalid.length > 0) {
    console.error("\nInvalid records:");
    console.error(JSON.stringify(invalid, null, 2));
  }

  if (dryRun) {
    console.log("\n--dry-run: no changes written.");
    return;
  }

  if (valid.length === 0) {
    console.error("\nNothing to import. Aborting.");
    process.exitCode = 1;
    return;
  }

  const dbUri = process.env.DB_URI;

  if (!dbUri) {
    throw new Error("DB_URI is not set (check backend/.env)");
  }

  await mongoose.connect(dbUri);

  console.log(`\nConnected to database: ${mongoose.connection.host}`);

  try {
    if (shouldDrop) {
      const deleted = await ActionRefModel.deleteMany({}).exec();

      console.log(
        `--drop: removed ${deleted.deletedCount ?? 0} existing record(s)`,
      );
    }

    const repository = new ActionRefRepository();
    const result = await repository.upsertMany(valid);

    console.log("\nImport complete:");
    console.log(`  processed : ${result.total}`);
    console.log(`  matched   : ${result.matched}`);
    console.log(`  modified  : ${result.modified}`);
    console.log(`  upserted  : ${result.upserted}`);
    console.log(`  collection: ${ActionRefModel.collection.name}`);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected.");
  }

  if (invalid.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(
    "\nSeed failed:",
    error instanceof Error ? error.message : error,
  );

  process.exitCode = 1;
  void mongoose.disconnect();
});
