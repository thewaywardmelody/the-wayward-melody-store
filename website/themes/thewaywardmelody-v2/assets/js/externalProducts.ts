/**
 * V1 fetches the product page this store links to and copies its buy-button
 * data into the card. Kept for parity; M08 owns the redesign.
 */
export default async (): Promise<void> => {
  for (const element of Array.from(
    document.getElementsByClassName("product-summary-external"),
  ) as HTMLElement[]) {
    const url = element.dataset.externalUrl;
    if (!url) continue;

    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const body = await response.text();

      const container = document.createElement("div");
      container.innerHTML = body;
      const buyButton = container.getElementsByClassName(
        "snipcart-add-item",
      )[0] as HTMLButtonElement | undefined;
      if (!buyButton) continue;

      const data = buyButton.dataset;
      const titleNode = element.getElementsByClassName("product-external-title")[0];
      const priceNode = element.getElementsByClassName("product-external-price")[0];
      const descriptionNode = element.getElementsByClassName("product-external-description")[0];
      const imageNode = element.getElementsByClassName(
        "product-external-image",
      )[0] as HTMLImageElement | undefined;

      if (titleNode) titleNode.textContent = data.itemName ?? "Unknown Name";
      if (priceNode) priceNode.textContent = data.itemPrice ?? "??.??";
      if (descriptionNode) descriptionNode.textContent = data.itemDescription ?? "No Description";
      if (imageNode && data.itemImage) imageNode.src = data.itemImage;
    } catch {
      // A remote page that cannot be read leaves the card's fallback text in place.
    }
  }
};
