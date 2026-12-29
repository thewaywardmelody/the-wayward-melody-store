import base64
import sys

import pymupdf

LEAST_DEPTH = 0.25
FOOTER = 0.93
INK = 235
KEPT = 0.35
EDGE = 30
SHARP = 2

pymupdf.TOOLS.mupdf_display_errors(False)
width, height = int(sys.argv[1]), int(sys.argv[2])


def filled(page):
    small = page.get_pixmap(matrix=pymupdf.Matrix(0.2, 0.2), colorspace=pymupdf.csGRAY, alpha=False)
    rows = range(int(small.height * LEAST_DEPTH), int(small.height * FOOTER))
    return any(min(small.samples[y * small.stride : y * small.stride + small.width]) < INK for y in rows)


def dark(page, top=0.0, bottom=FOOTER):
    small = page.get_pixmap(matrix=pymupdf.Matrix(0.2, 0.2), colorspace=pymupdf.csGRAY, alpha=False)
    return sum(
        sum(value < INK for value in small.samples[y * small.stride : y * small.stride + small.width])
        for y in range(int(small.height * top), int(small.height * bottom))
    )


def drawn(page, zoom, clip=None):
    png = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip, alpha=False).tobytes("png")
    return base64.b64encode(png).decode()


def later(document):
    banner = next((page.number for page in document if filled(page)), 0)
    inks = {page.number: dark(page) for page in document}
    others = [number for number in inks if number != banner]
    most = max((inks[number] for number in others), default=0)
    chosen = sorted((number for number in others if inks[number] >= most * KEPT and inks[number] > 0), key=lambda number: -inks[number])[:2]
    pages = [document[number] for number in chosen or [banner]]
    return " ".join(f"{page.number + 1}:{page.rect.width}:{page.rect.height}:{drawn(page, SHARP)}" for page in pages)


def key(document):
    page = document[0]
    boxes = [pymupdf.Rect(block[:4]) for block in page.get_text("blocks")] + [drawing["rect"] for drawing in page.get_drawings()]
    used = [box for box in boxes if box.y1 < page.rect.height * FOOTER and box.width < page.rect.width * 0.98]
    clip = page.rect
    if used:
        left, top = min(box.x0 for box in used), min(box.y0 for box in used)
        right, bottom = max(box.x1 for box in used), max(box.y1 for box in used)
        clip = pymupdf.Rect(left - EDGE, top - EDGE, right + EDGE, bottom + EDGE) & page.rect
    return f"1:{clip.width}:{clip.height}:{drawn(page, SHARP, clip)}"


def banner(document):
    page = next((page for page in document if filled(page)), document[0])
    return drawn(page, min(width / page.rect.width, height / page.rect.height))


KINDS = {"banner": banner, "later": later, "key": key}

for line in sys.stdin:
    try:
        kind, data = line.split()
        document = pymupdf.open(stream=base64.b64decode(data), filetype="pdf")
        print(KINDS[kind](document), flush=True)
    except Exception as error:
        print("!" + " ".join(str(error).split()), flush=True)
