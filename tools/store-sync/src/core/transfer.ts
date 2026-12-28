import type { StoreApi } from "../ports/api.ts";

export interface ByteSource {
	size: number;
	slice(start: number, end: number): Promise<Uint8Array>;
}

export interface TransferOptions {
	multipartAt: number;
	partBytes: number;
}

export const STORE_TRANSFER: TransferOptions = { multipartAt: 100 * 1024 * 1024, partBytes: 64 * 1024 * 1024 };

export interface FileDetails {
	folder?: string;
	tags?: string[];
	replaceFileId?: string;
}

const sha256 = (bytes: Uint8Array) => new Bun.CryptoHasher("sha256").update(bytes).digest("hex");

const hashInParts = async (source: ByteSource, partBytes: number) => {
	const total = new Bun.CryptoHasher("sha256");
	const partSha256: string[] = [];
	for (let start = 0; start < source.size; start += partBytes) {
		const part = await source.slice(start, Math.min(start + partBytes, source.size));
		total.update(part);
		partSha256.push(sha256(part));
	}
	return { sha256: total.digest("hex"), partSha256 };
};

export const transferFile = async (
	api: StoreApi,
	name: string,
	source: ByteSource,
	details: FileDetails = {},
	options: TransferOptions = STORE_TRANSFER,
): Promise<string> => {
	const chunked = source.size >= options.multipartAt;
	const hashes = chunked
		? await hashInParts(source, options.partBytes)
		: { sha256: sha256(await source.slice(0, source.size)) };
	const answer = await api.createIntent({ name, bytes: source.size, ...details, ...hashes });
	if (answer.deduplicated) return answer.fileId;
	const { upload } = answer;
	if (upload.kind === "single") {
		await api.putPart(upload.request, await source.slice(0, source.size));
		await api.complete(answer.fileId, answer.versionId);
		return answer.fileId;
	}
	const receipts: Array<{ partNumber: number; etag: string }> = [];
	for (const part of upload.parts) {
		const start = (part.partNumber - 1) * upload.partSize;
		const etag = await api.putPart(part, await source.slice(start, Math.min(start + upload.partSize, source.size)));
		if (etag === null) throw new Error(`storage gave no receipt for part ${part.partNumber}`);
		receipts.push({ partNumber: part.partNumber, etag });
	}
	await api.complete(answer.fileId, answer.versionId, receipts);
	return answer.fileId;
};
