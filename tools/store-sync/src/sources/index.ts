import { join } from "node:path";
import type { Source } from "../core/types.ts";
import { bundles } from "./bundles/index.ts";
import { peerful } from "./peerful/index.ts";
import { worksheets } from "./worksheets/index.ts";

export const SOURCES: Record<string, (storeRoot: string) => Source> = {
	bundles: (store) => bundles(join(store, "tools", "store-sync", "bundles")),
	worksheets: (store) =>
		worksheets(
			join(store, "..", "..", "tools", "play", "pq-teachers", "worksheet-pipeline", "dist", "deliverables"),
			join(store, "website", "data", "levels.json"),
		),
	peerful: (store) => peerful(join(store, "..", "personal", "peerful")),
};
