import { rest } from "./islands/index";

export default function sparkTransition(band: HTMLElement): () => void {
  const visibility = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) band.dataset.inview = "";
            else delete band.dataset.inview;
          });
        },
        { rootMargin: "15% 0px" }
      )
    : undefined;
  visibility?.observe(band);
  const wake = rest([band]);

  return () => {
    visibility?.disconnect();
    wake();
  };
}
