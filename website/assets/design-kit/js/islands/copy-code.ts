export default function copyCode(root: HTMLElement): void {
  const body = document.body;
  const copyLabel = body.dataset.copyLabel ?? "Copy code";
  const copiedLabel = body.dataset.copiedLabel ?? "Copied";

  const icon = (name: string): string => {
    const paths: Record<string, string> = {
      copy: "M6 1.5A1.5 1.5 0 0 0 4.5 3v7A1.5 1.5 0 0 0 6 11.5h6A1.5 1.5 0 0 0 13.5 10V3A1.5 1.5 0 0 0 12 1.5zM4 4H3a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 3 14h6a1.5 1.5 0 0 0 1.5-1.5V12H4z",
      check: "M13.4 3.6 6 11 2.6 7.6 1.2 9l4.8 4.8 8.8-8.8z",
    };
    return `<svg class="copy-code-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${paths[name]}"/></svg>`;
  };

  for (const code of root.querySelectorAll<HTMLElement>("pre > code")) {
    const pre = code.parentElement;
    if (!pre || pre.parentElement?.classList.contains("code-block")) continue;

    const wrapper = document.createElement("div");
    wrapper.className = "code-block";
    pre.before(wrapper);
    wrapper.append(pre);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.title = copyLabel;
    button.innerHTML = `${icon("copy")}${icon("check")}<span class="visually-hidden">${copyLabel}</span>`;
    wrapper.append(button);
    const srLabel = button.querySelector<HTMLElement>(".visually-hidden");

    const reset = (): void => {
      button.dataset.copied = "false";
      button.title = copyLabel;
      if (srLabel) srLabel.textContent = copyLabel;
    };

    button.addEventListener("click", () => {
      void navigator.clipboard
        .writeText(code.textContent ?? "")
        .then(() => {
          button.dataset.copied = "true";
          button.title = copiedLabel;
          if (srLabel) srLabel.textContent = copiedLabel;
          window.setTimeout(reset, 2000);
        })
        .catch(() => {
          reset();
        });
    });
  }
}
