// Muted video previews on product cards.
//
// The server renders the poster image and a hidden <video>; hovering the card
// starts the clip, leaving it pauses and rewinds. The video is decorative
// (aria-hidden, no controls), muted, and never starts for visitors who ask for
// reduced motion or on touch, where there is no hover.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let active: HTMLVideoElement | null = null;

const stop = (video: HTMLVideoElement): void => {
  video.pause();
  video.hidden = true;
  try {
    video.currentTime = 0;
  } catch {
    // Metadata may not be loaded yet; nothing to rewind.
  }
  if (active === video) active = null;
};

const stopAll = (): void => {
  document
    .querySelectorAll<HTMLVideoElement>("[data-preview-video]")
    .forEach((video) => stop(video));
  active = null;
};

const start = (video: HTMLVideoElement): void => {
  if (reducedMotion.matches) return;
  if (active && active !== video) stop(active);
  video.hidden = false;
  active = video;
  const playback = video.play();
  if (playback) {
    playback.catch(() => {
      // A blocked or missing source leaves the poster image in place.
      video.hidden = true;
      if (active === video) active = null;
    });
  }
};

export default (): void => {
  const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-preview-src]"));
  if (cards.length === 0) return;

  for (const card of cards) {
    const video = card.querySelector<HTMLVideoElement>("[data-preview-video]");
    if (!video) continue;

    card.addEventListener("pointerenter", (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      start(video);
    });
    card.addEventListener("pointerleave", () => stop(video));
    card.addEventListener("pointercancel", () => stop(video));
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
  });
  window.addEventListener("pagehide", stopAll);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) stopAll();
  });
};
