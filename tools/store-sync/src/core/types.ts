export type Ai = Array<{ part: string; amount: "some" | "most"; edited?: boolean; note?: string }>;

export interface Item {
	id: string;
	title: string;
	searchTitle: string;
	text: string;
	contents: string[];
	price: number;
	shelf: string;
	level: number;
	subject: string;
	topics: string[];
	ai: Ai;
	languages: string[];
	file: string;
	images?: string[];
	contains?: string[];
	charm?: string;
	unstable?: string;
}

export interface Source {
	id: string;
	list(): AsyncIterable<Item>;
}

export interface Prints {
	source: string;
	image: string;
	page: string;
	price: string;
}

export type LedgerEntry = Partial<Prints> & { fileId?: string; productId?: string; syncedAt?: string };

export type Ledger = Record<string, LedgerEntry>;

export interface Action {
	item: string;
	do: "image" | "page" | "upload" | "price" | "none";
	why: string;
}
