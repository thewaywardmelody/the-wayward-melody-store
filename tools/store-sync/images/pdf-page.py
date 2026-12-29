import base64
import sys

import pymupdf

LEAST_DEPTH = 0.25
FOOTER = 0.93
INK = 235

pymupdf.TOOLS.mupdf_display_errors(False)
width, height = int(sys.argv[1]), int(sys.argv[2])


def filled(page):
    small = page.get_pixmap(matrix=pymupdf.Matrix(0.2, 0.2), colorspace=pymupdf.csGRAY, alpha=False)
    rows = range(int(small.height * LEAST_DEPTH), int(small.height * FOOTER))
    return any(min(small.samples[y * small.stride : y * small.stride + small.width]) < INK for y in rows)


for line in sys.stdin:
    try:
        document = pymupdf.open(stream=base64.b64decode(line), filetype="pdf")
        page = next((page for page in document if filled(page)), document[0])
        zoom = min(width / page.rect.width, height / page.rect.height)
        png = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False).tobytes("png")
        print(base64.b64encode(png).decode(), flush=True)
    except Exception as error:
        print("!" + " ".join(str(error).split()), flush=True)
