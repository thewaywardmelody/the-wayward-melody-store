import base64
import sys

import pymupdf

pymupdf.TOOLS.mupdf_display_errors(False)
width, height = int(sys.argv[1]), int(sys.argv[2])

for line in sys.stdin:
    try:
        page = pymupdf.open(stream=base64.b64decode(line), filetype="pdf")[0]
        zoom = min(width / page.rect.width, height / page.rect.height)
        png = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False).tobytes("png")
        print(base64.b64encode(png).decode(), flush=True)
    except Exception as error:
        print("!" + " ".join(str(error).split()), flush=True)
