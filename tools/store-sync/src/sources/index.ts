import { join } from "node:path";
import type { Source } from "../core/types.ts";
import { worksheets } from "./worksheets/index.ts";

export const SOURCES: Record<string, (storeRoot: string) => Source> = {
	worksheets: (store) =>
		worksheets(
			join(store, "..", "teachers", "pq-teachers", "worksheet-pipeline", "dist", "deliverables"),
			join(store, "website", "data", "levels.json"),
		),
};
