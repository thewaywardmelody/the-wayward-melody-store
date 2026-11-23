import { addSwipeListener, SwipeDirection } from "./gestures";
import { convertTimezoneToShippingZone } from "./shippingZones";

type MediaNode = HTMLImageElement | HTMLAudioElement | HTMLVideoElement;

const getThumbnailContainers = (carousel: HTMLElement): HTMLElement[] =>
  Array.from(carousel.getElementsByClassName("image-carousel-thumbnails")) as HTMLElement[];

const getThumbnailChildren = (carousel: HTMLElement): HTMLButtonElement[][] =>
  getThumbnailContainers(carousel).map(
    (container) => Array.from(container.children) as HTMLButtonElement[],
  );

const getExtension = (path: string): string => {
  const splitPath = path.split(".");
  return splitPath[splitPath.length - 1].toLowerCase();
};

const itemIsImage = (path: string): boolean =>
  ["png", "jpg", "jpeg", "webp", "gif", "avif", "jxl"].includes(getExtension(path));

const itemIsVideo = (path: string): boolean => ["mp4", "ogg", "webm"].includes(getExtension(path));

const itemIsAudio = (path: string): boolean =>
  ["mp3", "ogg", "m4a", "flac", "aac", "wav"].includes(getExtension(path));

const getCarouselImages = (carousel: HTMLElement): string[] =>
  (carousel.dataset.images ?? "").split("|").filter((value) => value.length > 0);

const getCarouselIndex = (carousel: HTMLElement): number =>
  Number.parseInt(carousel.dataset.carouselIndex ?? "0", 10);

const getAllMediaNodes = (carousel: HTMLElement): MediaNode[] =>
  Array.from(
    carousel.querySelectorAll<MediaNode>(
      ".image-carousel-image, .image-carousel-audio, .image-carousel-video",
    ),
  );

const refreshThumbnails = (carousel: HTMLElement, images: string[]): void => {
  for (const container of getThumbnailContainers(carousel)) {
    container.replaceChildren();
    images.forEach((filePath, index) => {
      let imageSource = filePath;
      if (itemIsAudio(filePath)) imageSource = "/css/thumbnail-audio.webp";
      if (itemIsVideo(filePath)) imageSource = "/css/thumbnail-video.webp";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "image-carousel-thumb";
      button.dataset.index = String(index);

      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.src = imageSource;
      img.alt = "";
      img.width = 32;
      img.height = 32;

      button.append(img);
      button.addEventListener("click", () => loadCarouselItemAtIndex(carousel, index));
      container.append(button);
    });
  }
};

const loadCarouselItemAtIndex = (carousel: HTMLElement, targetIndex = -1): void => {
  const images = getCarouselImages(carousel);
  if (images.length === 0) return;

  let index = targetIndex === -1 ? getCarouselIndex(carousel) : targetIndex;
  index = ((index % images.length) + images.length) % images.length;
  carousel.dataset.carouselIndex = String(index);

  const item = images[index];
  const mediaNodes = getAllMediaNodes(carousel);
  for (const node of mediaNodes) {
    node.hidden = true;
    if (node instanceof HTMLMediaElement) node.pause();
  }

  for (const thumbnailSet of getThumbnailChildren(carousel)) {
    thumbnailSet.forEach((thumbnail, thumbnailIndex) => {
      thumbnail.classList.toggle("is-active", thumbnailIndex === index);
    });
  }

  if (itemIsImage(item)) {
    for (const node of mediaNodes) {
      if (node instanceof HTMLImageElement) {
        node.src = item;
        node.hidden = false;
      }
    }
    return;
  }

  if (itemIsVideo(item) || itemIsAudio(item)) {
    for (const node of mediaNodes) {
      if (itemIsVideo(item) && node instanceof HTMLVideoElement) {
        node.replaceChildren();
        const source = document.createElement("source");
        source.src = item;
        node.append(source);
        node.hidden = false;
        node.load();
      }
      if (itemIsAudio(item) && node instanceof HTMLAudioElement) {
        node.replaceChildren();
        const source = document.createElement("source");
        source.src = item;
        node.append(source);
        node.hidden = false;
        node.load();
      }
    }
  }
};

const appendDynamicText = (container: HTMLElement, texts: string[]): void => {
  const line = document.createElement("div");
  line.className = "product-variant-facts";
  line.textContent = texts.join(" · ");
  container.append(line);
};

const loadVariantFromDropdown = (
  dropdown: HTMLSelectElement,
  carousel: HTMLElement,
  lightbox: HTMLDialogElement,
  scope: HTMLElement = carousel,
): void => {
  const prevButtons = Array.from(
    carousel.getElementsByClassName("image-carousel-prev"),
  ) as HTMLElement[];
  const nextButtons = Array.from(
    carousel.getElementsByClassName("image-carousel-next"),
  ) as HTMLElement[];
  for (const button of prevButtons) button.hidden = true;
  for (const button of nextButtons) button.hidden = true;

  const firstImage = carousel.querySelector("img");
  carousel.dataset.images = firstImage?.src ?? "";

  const buttonContainers = Array.from(
    scope.getElementsByClassName("product-variant-buttons"),
  ) as HTMLElement[];
  if (buttonContainers.length !== 1) return;

  const buttonContainer = buttonContainers[0];
  const selected = Array.from(
    buttonContainer.querySelectorAll<HTMLButtonElement>(
      `[data-item-id="${dropdown.value}"]`,
    ),
  );
  if (selected.length !== 1) return;

  const selectedButton = selected[0];
  selectedButton.hidden = false;

  for (const other of Array.from(
    buttonContainer.getElementsByClassName("snipcart-add-item"),
  ) as HTMLButtonElement[]) {
    if (other !== selectedButton) other.hidden = true;
  }

  const images = (selectedButton.dataset.itemImages ?? "").split("|").filter(Boolean);
  if (images.length === 0) return;

  carousel.dataset.images = images.join("|");
  const hasMultipleImages = images.length > 1;
  for (const button of prevButtons) button.hidden = !hasMultipleImages;
  for (const button of nextButtons) button.hidden = !hasMultipleImages;

  refreshThumbnails(carousel, images);
  loadCarouselItemAtIndex(carousel, 0);
  attachMediaListeners(carousel, lightbox);

  const textContainer = scope.getElementsByClassName(
    "product-variant-dynamic-text",
  )[0] as HTMLElement | undefined;
  if (!textContainer) return;
  textContainer.replaceChildren();

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const shippingZonesRaw = selectedButton.dataset.itemShippingZones ?? "";
  const facts: string[] = [];

  if (shippingZonesRaw.length > 0) {
    const shippingZones = shippingZonesRaw.split("|");
    const canShip = shippingZones.includes(convertTimezoneToShippingZone(timezone));
    const response = canShip
      ? "That means this product/variant ships to you!"
      : `Unfortunately, this specific product/variant only ships to ${shippingZones.join(", ")}.`;

    const shipping = document.createElement("p");
    shipping.className = "product-shipping-note";
    shipping.textContent = `Our wizards guess that you're near ${timezone}. ${response}`;
    const reminder = document.createElement("span");
    reminder.className = "product-shipping-reminder";
    reminder.textContent = " (Wrong? Don't worry! At checkout you can input your shipping address.)";
    shipping.append(reminder);
    textContainer.append(shipping);

    if (selectedButton.dataset.itemWeight) {
      facts.push(`Weight (g): ${selectedButton.dataset.itemWeight}`);
    }
    if (selectedButton.dataset.itemWidth) {
      facts.push(
        `Size (cm): ${selectedButton.dataset.itemWidth} x ${selectedButton.dataset.itemHeight} x ${selectedButton.dataset.itemLength} (WxHxL)`,
      );
    }
    if (selectedButton.dataset.itemPlatform) {
      facts.push(`Platform: ${selectedButton.dataset.itemPlatform}`);
    }
  }

  if (selectedButton.dataset.itemSku) {
    facts.push(`SKU: ${selectedButton.dataset.itemSku}`);
  }
  if (facts.length > 0) appendDynamicText(textContainer, facts);
};

const createLightbox = (): HTMLDialogElement => {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Enlarged image");

  const close = document.createElement("button");
  close.type = "button";
  close.className = "lightbox-close";
  close.textContent = "Close";

  const image = document.createElement("img");
  image.alt = "";

  dialog.append(close, image);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.body.append(dialog);
  return dialog;
};

const attachMediaListeners = (carousel: HTMLElement, lightbox: HTMLDialogElement): void => {
  for (const node of getAllMediaNodes(carousel)) {
    if (node.dataset.gesturesAttached === "true") continue;
    node.dataset.gesturesAttached = "true";

    addSwipeListener(
      node,
      (direction) => {
        const step = direction === SwipeDirection.LEFT || direction === SwipeDirection.UP ? 1 : -1;
        loadCarouselItemAtIndex(carousel, getCarouselIndex(carousel) + step);
      },
      () => {
        if (!(node instanceof HTMLImageElement)) return;
        if (node.hidden) return;
        const image = lightbox.querySelector("img");
        if (!image) return;
        image.src = node.src;
        image.alt = node.alt;
        lightbox.showModal();
      },
    );
  }

  for (const button of Array.from(
    carousel.getElementsByClassName("image-carousel-prev"),
  ) as HTMLElement[]) {
    if (button.dataset.gesturesAttached === "true") continue;
    button.dataset.gesturesAttached = "true";
    button.addEventListener("click", () =>
      loadCarouselItemAtIndex(carousel, getCarouselIndex(carousel) - 1),
    );
  }

  for (const button of Array.from(
    carousel.getElementsByClassName("image-carousel-next"),
  ) as HTMLElement[]) {
    if (button.dataset.gesturesAttached === "true") continue;
    button.dataset.gesturesAttached = "true";
    button.addEventListener("click", () =>
      loadCarouselItemAtIndex(carousel, getCarouselIndex(carousel) + 1),
    );
  }
};

const activateCarousel = (carousel: HTMLElement, lightbox: HTMLDialogElement): void => {
  // The purchase controls live beside the gallery on product pages, so the
  // variant picker searches the closest product shell before falling back.
  const scope = (carousel.closest(".product-hero") as HTMLElement | null) ?? carousel;

  for (const dropdown of Array.from(
    scope.getElementsByClassName("product-variant-dropdown"),
  ) as HTMLSelectElement[]) {
    loadVariantFromDropdown(dropdown, carousel, lightbox, scope);
    dropdown.addEventListener("change", () =>
      loadVariantFromDropdown(dropdown, carousel, lightbox, scope),
    );
  }

  if (getCarouselImages(carousel).length > 0) {
    loadCarouselItemAtIndex(carousel, 0);
  }
  attachMediaListeners(carousel, lightbox);
};

export default (): void => {
  const lightbox = createLightbox();
  for (const carousel of Array.from(
    document.getElementsByClassName("image-carousel"),
  ) as HTMLElement[]) {
    activateCarousel(carousel, lightbox);
  }
};
