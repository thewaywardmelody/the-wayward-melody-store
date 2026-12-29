type MediaType = "image" | "video" | "audio";

interface GalleryItem {
  src: string;
  type: MediaType;
  alt: string;
  srcset: string;
  width: number;
  height: number;
  poster: string;
  captions: string;
  captionsLang: string;
  captionsLabel: string;
}

const imageExtensions = ["webp", "png", "jpg", "jpeg", "gif", "avif", "jxl"];
const videoExtensions = ["mp4", "webm", "ogv"];
const audioExtensions = ["mp3", "m4a", "ogg", "wav", "flac", "aac"];

const getExtension = (path: string): string => {
  const clean = path.split("?")[0].split("#")[0];
  const dot = clean.lastIndexOf(".");
  return dot === -1 ? "" : clean.slice(dot + 1).toLowerCase();
};

const getMediaType = (path: string): MediaType => {
  const extension = getExtension(path);
  if (videoExtensions.includes(extension)) return "video";
  if (audioExtensions.includes(extension)) return "audio";
  return "image";
};

const readType = (value: string | undefined, src: string): MediaType => {
  if (value === "image" || value === "video" || value === "audio") return value;
  return getMediaType(src);
};

const readItems = (gallery: HTMLElement): GalleryItem[] =>
  Array.from(gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-thumb]"))
    .map((button) => {
      const src = button.dataset.src ?? "";
      return {
        src,
        type: readType(button.dataset.type, src),
        alt: button.dataset.alt ?? "",
        srcset: button.dataset.srcset ?? "",
        width: Number.parseInt(button.dataset.width ?? "0", 10) || 0,
        height: Number.parseInt(button.dataset.height ?? "0", 10) || 0,
        poster: button.dataset.poster ?? "",
        captions: button.dataset.captions ?? "",
        captionsLang: button.dataset.captionsLang ?? "en",
        captionsLabel: button.dataset.captionsLabel ?? "English",
      };
    })
    .filter((item) => item.src.length > 0);

const getMediaNodes = (gallery: HTMLElement) => ({
  image: gallery.querySelector<HTMLImageElement>("[data-gallery-image]"),
  video: gallery.querySelector<HTMLVideoElement>("[data-gallery-video]"),
  audio: gallery.querySelector<HTMLAudioElement>("[data-gallery-audio]"),
});

interface GalleryLabels {
  image: string;
  video: string;
  audio: string;
  of: string;
  enlarged: string;
  close: string;
  keyboard: string;
  videoTitle: string;
  audioTitle: string;
  caption: string;
}

// The labels come from i18n through data attributes on the gallery. The
// English fallbacks only apply to a template that forgot to pass them.
const readLabels = (gallery: HTMLElement): GalleryLabels => ({
  image: gallery.dataset.labelImage ?? "Image",
  video: gallery.dataset.labelVideo ?? "Video",
  audio: gallery.dataset.labelAudio ?? "Audio",
  of: gallery.dataset.labelOf ?? "of",
  enlarged: gallery.dataset.labelEnlarged ?? "Enlarged media",
  close: gallery.dataset.labelClose ?? "Close",
  keyboard:
    gallery.dataset.labelKeyboard ??
    "Product media. Use the left and right arrow keys to browse.",
  videoTitle: gallery.dataset.labelVideoTitle ?? "Product video",
  audioTitle: gallery.dataset.labelAudioTitle ?? "Product audio",
  caption: gallery.dataset.labelCaption ?? "English",
});

const getTypeLabel = (labels: GalleryLabels, type: MediaType): string => {
  if (type === "video") return labels.video;
  if (type === "audio") return labels.audio;
  return labels.image;
};

const addCaptions = (video: HTMLVideoElement, item: GalleryItem): void => {
  if (!item.captions) return;
  const track = document.createElement("track");
  track.kind = "captions";
  track.src = item.captions;
  track.srclang = item.captionsLang || "en";
  track.label = item.captionsLabel || "English";
  track.default = true;
  video.append(track);
};

const getCurrentItem = (gallery: HTMLElement): GalleryItem | null => {
  const items = readItems(gallery);
  if (items.length === 0) return null;
  const index = Number.parseInt(gallery.dataset.galleryIndex ?? "0", 10) || 0;
  return items[((index % items.length) + items.length) % items.length];
};

const showItem = (gallery: HTMLElement, index: number): void => {
  const items = readItems(gallery);
  if (items.length === 0) return;

  const nextIndex = ((index % items.length) + items.length) % items.length;
  const item = items[nextIndex];
  gallery.dataset.galleryIndex = String(nextIndex);

  const labels = readLabels(gallery);
  const nodes = getMediaNodes(gallery);
  if (nodes.image) nodes.image.hidden = true;
  if (nodes.video) {
    nodes.video.hidden = true;
    nodes.video.pause();
  }
  if (nodes.audio) {
    nodes.audio.hidden = true;
    nodes.audio.pause();
  }

  if (item.type === "image" && nodes.image) {
    nodes.image.src = item.src;
    if (item.srcset) {
      nodes.image.srcset = item.srcset;
    } else {
      nodes.image.removeAttribute("srcset");
    }
    if (item.width > 0) nodes.image.width = item.width;
    if (item.height > 0) nodes.image.height = item.height;
    nodes.image.alt = item.alt;
    nodes.image.hidden = false;
  } else if (item.type === "video" && nodes.video) {
    nodes.video.replaceChildren();
    nodes.video.setAttribute("aria-label", labels.videoTitle);
    const source = document.createElement("source");
    source.src = item.src;
    source.type = `video/${getExtension(item.src) || "mp4"}`;
    nodes.video.append(source);
    addCaptions(nodes.video, item);
    if (item.poster) nodes.video.poster = item.poster;
    nodes.video.hidden = false;
    nodes.video.load();
  } else if (item.type === "audio" && nodes.audio) {
    nodes.audio.replaceChildren();
    nodes.audio.setAttribute("aria-label", labels.audioTitle);
    const source = document.createElement("source");
    source.src = item.src;
    source.type = `audio/${getExtension(item.src) || "mpeg"}`;
    nodes.audio.append(source);
    nodes.audio.hidden = false;
    nodes.audio.load();
  }

  const thumbs = Array.from(gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-thumb]"));
  thumbs.forEach((thumb, thumbIndex) => {
    thumb.setAttribute("aria-pressed", String(thumbIndex === nextIndex));
    thumb.tabIndex = thumbIndex === nextIndex ? 0 : -1;
  });

  const status = gallery.querySelector<HTMLElement>("[data-gallery-status]");
  if (status) {
    status.textContent = `${getTypeLabel(labels, item.type)} ${nextIndex + 1} ${labels.of} ${items.length}`;
  }

  const zoom = gallery.querySelector<HTMLButtonElement>("[data-gallery-zoom]");
  if (zoom) zoom.hidden = item.type !== "image";
};

export const setGalleryMedia = (gallery: HTMLElement, images: string[]): void => {
  const cleaned = images.map((value) => value.trim()).filter((value) => value.length > 0);
  if (cleaned.length === 0) return;

  const list = gallery.querySelector<HTMLElement>("[data-gallery-thumbs]");
  if (!list) return;

  const labels = readLabels(gallery);
  const title = gallery.dataset.galleryAlt ?? "";
  const types = cleaned.map((src) => getMediaType(src));
  const firstImage = cleaned.find((src, index) => types[index] === "image") ?? "";
  const items: GalleryItem[] = cleaned.map((src, index) => ({
    src,
    type: types[index],
    alt: index === 0 ? title : "",
    srcset: "",
    width: 0,
    height: 0,
    poster: types[index] === "video" ? firstImage : "",
    captions: "",
    captionsLang: "en",
    captionsLabel: labels.caption,
  }));

  list.replaceChildren();
  items.forEach((item, index) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "product-gallery-thumb";
    button.setAttribute("data-gallery-thumb", "");
    button.dataset.src = item.src;
    button.dataset.type = item.type;
    button.dataset.alt = item.alt;
    button.dataset.poster = item.poster;
    button.dataset.captions = item.captions;
    button.dataset.captionsLang = item.captionsLang;
    button.dataset.captionsLabel = item.captionsLabel;
    button.setAttribute(
      "aria-label",
      `${getTypeLabel(labels, item.type)} ${index + 1} ${labels.of} ${items.length}`,
    );
    button.setAttribute("aria-pressed", String(index === 0));
    button.tabIndex = index === 0 ? 0 : -1;

    const image = document.createElement("img");
    image.src = item.type === "image" ? item.src : `/css/thumbnail-${item.type}.webp`;
    image.alt = "";
    image.width = 40;
    image.height = 40;
    image.loading = "lazy";
    image.decoding = "async";
    button.append(image);
    li.append(button);
    list.append(li);
  });

  const hasMultiple = items.length > 1;
  for (const selector of ["[data-gallery-prev]", "[data-gallery-next]"]) {
    const button = gallery.querySelector<HTMLButtonElement>(selector);
    if (button) button.hidden = !hasMultiple;
  }

  gallery.dataset.galleryIndex = "0";
  showItem(gallery, 0);
};

// The native dialog restores focus in most browsers, but an explicit record
// keeps the keyboard path correct even when the opener was a pointer click.
let lightboxReturnFocus: HTMLElement | null = null;

const createLightbox = (): HTMLDialogElement => {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";

  const close = document.createElement("button");
  close.type = "button";
  close.className = "lightbox-close";

  const content = document.createElement("div");
  content.className = "lightbox-content";
  content.dataset.lightboxContent = "";

  dialog.append(close, content);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    content.replaceChildren();
    // Do not scroll the gallery back into view: the reader is usually exactly
    // where they left it, and a focus scroll reads as a jump to the top when
    // the opener sits above the fold.
    lightboxReturnFocus?.focus({ preventScroll: true });
    lightboxReturnFocus = null;
  });
  document.body.append(dialog);
  return dialog;
};

const openLightbox = (dialog: HTMLDialogElement, item: GalleryItem, gallery: HTMLElement): void => {
  const content = dialog.querySelector<HTMLElement>("[data-lightbox-content]");
  if (!content) return;
  const labels = readLabels(gallery);
  dialog.setAttribute("aria-label", labels.enlarged);
  const close = dialog.querySelector<HTMLButtonElement>(".lightbox-close");
  if (close) close.textContent = labels.close;
  content.replaceChildren();

  if (item.type === "image") {
    const image = document.createElement("img");
    image.addEventListener("load", () => dialog.style.setProperty("--ratio", String(image.naturalWidth / image.naturalHeight)));
    image.src = item.src;
    image.alt = item.alt;
    content.append(image);
  } else if (item.type === "video") {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    if (item.poster) video.poster = item.poster;
    const source = document.createElement("source");
    source.src = item.src;
    source.type = `video/${getExtension(item.src) || "mp4"}`;
    video.append(source);
    addCaptions(video, item);
    content.append(video);
  } else {
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "none";
    const source = document.createElement("source");
    source.src = item.src;
    source.type = `audio/${getExtension(item.src) || "mpeg"}`;
    audio.append(source);
    content.append(audio);
  }

  lightboxReturnFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!dialog.open) dialog.showModal();
};

const activateGallery = (gallery: HTMLElement, dialog: HTMLDialogElement): void => {
  // The stage only becomes a tab stop once the arrow keys actually work. In
  // the no-JS page it stays an ordinary image wrapper.
  const stage = gallery.querySelector<HTMLElement>("[data-gallery-stage]");
  if (stage) {
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", readLabels(gallery).keyboard);
    const hint = gallery.querySelector<HTMLElement>("[data-gallery-hint]");
    if (hint && hint.id) stage.setAttribute("aria-describedby", hint.id);
  }

  const step = (direction: number): void => {
    const current = Number.parseInt(gallery.dataset.galleryIndex ?? "0", 10) || 0;
    showItem(gallery, current + direction);
  };

  gallery.querySelector<HTMLButtonElement>("[data-gallery-prev]")?.addEventListener("click", () => step(-1));
  gallery.querySelector<HTMLButtonElement>("[data-gallery-next]")?.addEventListener("click", () => step(1));

  // Delegated so the thumbnails rebuilt for a variant keep working.
  const thumbs = gallery.querySelector<HTMLElement>("[data-gallery-thumbs]");
  thumbs?.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const thumb = target.closest<HTMLButtonElement>("[data-gallery-thumb]");
    if (!thumb) return;
    const index = Array.from(thumbs.querySelectorAll("[data-gallery-thumb]")).indexOf(thumb);
    if (index >= 0) showItem(gallery, index);
  });

  const focusSelectedThumb = (): void => {
    gallery
      .querySelector<HTMLButtonElement>('[data-gallery-thumb][aria-pressed="true"]')
      ?.focus();
  };

  gallery.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.target instanceof HTMLMediaElement) return;
    const fromThumb =
      event.target instanceof Element && event.target.closest("[data-gallery-thumb]") != null;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
      if (fromThumb) focusSelectedThumb();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
      if (fromThumb) focusSelectedThumb();
    } else if (event.key === "Home") {
      event.preventDefault();
      showItem(gallery, 0);
      if (fromThumb) focusSelectedThumb();
    } else if (event.key === "End") {
      event.preventDefault();
      showItem(gallery, readItems(gallery).length - 1);
      if (fromThumb) focusSelectedThumb();
    }
  });

  const image = gallery.querySelector<HTMLImageElement>("[data-gallery-image]");
  image?.addEventListener("click", () => {
    const item = getCurrentItem(gallery);
    if (item?.type === "image") openLightbox(dialog, item, gallery);
  });

  gallery.querySelector<HTMLButtonElement>("[data-gallery-zoom]")?.addEventListener("click", () => {
    const item = getCurrentItem(gallery);
    if (item?.type === "image") openLightbox(dialog, item, gallery);
  });

  if (!stage) return;

  let startX = 0;
  let startY = 0;
  let activePointer = -1;
  let swiped = false;

  stage.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.pointerType === "mouse") return;
    activePointer = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    swiped = false;
  });

  stage.addEventListener("pointerup", (event: PointerEvent) => {
    if (event.pointerId !== activePointer) return;
    activePointer = -1;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      swiped = true;
      step(deltaX < 0 ? 1 : -1);
    }
  });

  stage.addEventListener("pointercancel", () => {
    activePointer = -1;
  });

  // A swipe also fires a click on touch devices; do not let it open the lightbox.
  stage.addEventListener(
    "click",
    (event) => {
      if (!swiped) return;
      event.stopPropagation();
      event.preventDefault();
      swiped = false;
    },
    true,
  );
};

export default (): void => {
  const galleries = Array.from(document.querySelectorAll<HTMLElement>("[data-product-gallery]"));
  if (galleries.length === 0) return;

  const dialog = createLightbox();
  for (const gallery of galleries) {
    if (readItems(gallery).length > 0) showItem(gallery, 0);
    activateGallery(gallery, dialog);
  }
};
