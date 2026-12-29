const PRODUCT_ID = /^[\w.-]{1,80}$/;

export const withProduct = (href: string, search: string): string => {
	const id = new URLSearchParams(search).get("id") ?? "";
	if (!PRODUCT_ID.test(id)) return href;
	return href.replace(/subject=[^&]*/, `$&%3A%20${id}`).replace(/body=[^&]*/, `$&${id}`);
};

if (typeof globalThis.document?.querySelectorAll === "function") {
	for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-report-mistake]")) {
		link.href = withProduct(link.href, window.location.search);
	}
}
