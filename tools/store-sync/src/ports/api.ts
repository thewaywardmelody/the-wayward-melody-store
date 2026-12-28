export interface SignedPut {
	url: string;
	headers: Record<string, string>;
}

export type IntentAnswer =
	| { fileId: string; deduplicated: true }
	| {
			fileId: string;
			deduplicated: false;
			versionId: string;
			upload:
				| { kind: "single"; request: SignedPut }
				| { kind: "multipart"; partSize: number; parts: Array<SignedPut & { partNumber: number }> };
	  };

export interface Intent {
	name: string;
	bytes: number;
	sha256: string;
	partSha256?: string[];
	folder?: string;
	tags?: string[];
	replaceFileId?: string;
}

export interface Words {
	title: string;
	description: string;
	locale: string;
}

export interface StoreProduct {
	id: string;
	status: string;
	price: string;
	fileIds: string[];
}

export interface StoreApi {
	storedBytes(): Promise<number>;
	findProduct(slug: string): Promise<StoreProduct | null>;
	getProduct(id: string): Promise<StoreProduct>;
	createProduct(input: Words & { slug: string; price: string }): Promise<StoreProduct>;
	describeProduct(id: string, words: Words): Promise<void>;
	setPrice(id: string, price: string): Promise<void>;
	publish(id: string): Promise<void>;
	attach(productId: string, fileId: string): Promise<void>;
	createIntent(input: Intent): Promise<IntentAnswer>;
	putPart(request: SignedPut, bytes: Uint8Array): Promise<string | null>;
	complete(fileId: string, versionId: string, parts?: Array<{ partNumber: number; etag: string }>): Promise<void>;
	fileBytes(fileId: string): Promise<number>;
}

export interface HttpStoreOptions {
	baseUrl: string;
	storeId: string;
	key: string;
}

const CURRENCY = "EUR";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export const redact = (text: string, key: string) => (key === "" ? text : text.split(key).join("[key]"));

const productOf = (raw: any): StoreProduct => ({
	id: raw.id,
	status: raw.status,
	price: raw.variants[0]?.prices.find((p: any) => p.currency === CURRENCY)?.amount ?? "",
	fileIds: raw.files.map((f: any) => f.fileId),
});

const caller = ({ baseUrl, key }: HttpStoreOptions) => {
	const address = new URL(baseUrl);
	if (address.protocol !== "https:" && !LOCAL_HOSTS.has(address.hostname))
		throw new Error("KK_API_URL must start with https, so the key is never sent in the open");
	const base = baseUrl.replace(/\/$/, "");
	return async (method: string, path: string, body?: unknown): Promise<any> => {
		const response = await fetch(`${base}${path}`, {
			method,
			headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
			...(body === undefined ? {} : { body: JSON.stringify(body) }),
		});
		const json: any = await response.json().catch(() => null);
		if (!response.ok) throw new Error(redact(`${method} ${path} answered ${response.status} ${JSON.stringify(json?.error ?? "")}`, key));
		return json ?? {};
	};
};

const putPart = async (request: SignedPut, bytes: Uint8Array) => {
	const response = await fetch(request.url, { method: "PUT", headers: request.headers, body: bytes }).catch(() => null);
	if (response === null || !response.ok) throw new Error(`the storage upload failed (${response?.status ?? "no answer"})`);
	return response.headers.get("etag");
};

export const httpStore = (options: HttpStoreOptions): StoreApi => {
	const call = caller(options);
	const products = `/v1/stores/${options.storeId}/products`;

	const findProduct = async (slug: string) => {
		let cursor: string | null = null;
		do {
			const page: any = await call("GET", `${products}${cursor === null ? "" : `?cursor=${encodeURIComponent(cursor)}`}`);
			const found = page.products.find((p: any) => p.slug === slug);
			if (found !== undefined) return productOf(found);
			cursor = page.cursor ?? null;
		} while (cursor !== null);
		return null;
	};

	return {
		findProduct,
		putPart,
		storedBytes: async () => (await call("GET", "/v1/files/overview")).stats.bytes,
		getProduct: async (id) => productOf(await call("GET", `${products}/${id}`)),
		createProduct: async ({ slug, title, description, locale, price }) =>
			productOf(
				await call("POST", products, {
					slug,
					kind: "digital",
					status: "draft",
					title,
					description,
					locale,
					variants: [{ sku: slug, prices: [{ currency: CURRENCY, amount: price }] }],
				}),
			),
		describeProduct: async (id, { title, description, locale }) =>
			void (await call("PUT", `${products}/${id}/translations/${locale}`, { title, description })),
		setPrice: async (id, price) => {
			const variant = (await call("GET", `${products}/${id}`)).variants[0];
			if (variant === undefined) throw new Error(`product ${id} has no variant to price`);
			const prices = variant.prices.map((p: any) => (p.currency === CURRENCY ? { ...p, amount: price } : p));
			await call("PATCH", `${products}/${id}/variants/${variant.id}`, { prices });
		},
		publish: async (id) => void (await call("PATCH", `${products}/${id}`, { status: "published" })),
		attach: async (productId, fileId) => void (await call("POST", `${products}/${productId}/files`, { fileIds: [fileId] })),
		createIntent: (input) => call("POST", "/v1/files/upload-intents", input),
		complete: async (fileId, versionId, parts) =>
			void (await call("POST", `/v1/files/${fileId}/complete`, { versionId, ...(parts === undefined ? {} : { parts }) })),
		fileBytes: async (fileId) => {
			const { file, versions } = await call("GET", `/v1/files/${fileId}`);
			return versions.find((v: any) => v.id === file.currentVersionId)?.byteSize ?? 0;
		},
	};
};
