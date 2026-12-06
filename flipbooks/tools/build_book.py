#!/usr/bin/env python3
"""Build one Tiny Star flipbook from its Lulu print PDFs.

Usage:
  python3 build_book.py --no 000000001 --title "Waiting for Dad" --author "Ethan T." \
      --interior path/to/interior.pdf [--cover path/to/cover.pdf] \
      --public-out flipbooks/site/books --private-out /mnt/project-files/flipbooks/private

Writes
  <public-out>/<no>/book.json, cover.webp, preview/page-01.webp ... page-12.webp   (public)
  <private-out>/<no>/full/page-01.webp ... page-NN.webp                            (never public)

Print files are 8.75 x 8.75 in with 0.125 in bleed. Pages are rendered at 150 dpi,
the bleed is cut off (8.5 x 8.5 in trim = 1275 px), and saved as WebP.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile

from PIL import Image, ImageStat

DPI = 150
BLEED_IN = 0.125
TRIM_IN = 8.5
PREVIEW_PAGES = 12
TARGET_MIN_KB, TARGET_MAX_KB = 150, 250


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def save_webp(img, path):
    """Save as WebP, nudging quality so a page lands near 150-250 KB without
    wasting bytes on simple drawings (simple pages may stay smaller)."""
    q = 82
    for _ in range(6):
        img.save(path, "WEBP", quality=q, method=6)
        kb = os.path.getsize(path) / 1024
        if kb > TARGET_MAX_KB and q > 50:
            q -= 8
        else:
            break
    return os.path.getsize(path) / 1024


def page_size_pts(pdf):
    out = subprocess.run(["pdfinfo", pdf], check=True, capture_output=True, text=True).stdout
    for line in out.splitlines():
        if line.startswith("Page size:"):
            parts = line.split()
            return float(parts[2]), float(parts[4])
    raise ValueError("no page size")


def render_dpi(pdf):
    """150 dpi for Lulu bleed files (8.75 in); otherwise the dpi that makes the
    short side 8.5 in at 150 dpi (1275 px), so any page size gives the same web size."""
    w, h = page_size_pts(pdf)
    if abs(w - 630) < 3 and abs(h - 630) < 3:
        return DPI
    return round(TRIM_IN * DPI * 72 / min(w, h), 3)


def trim_page(img):
    b = round(BLEED_IN * DPI)
    side = round(TRIM_IN * DPI)
    w, h = img.size
    box = (b, b, b + side, b + side)
    if w < box[2] or h < box[3]:
        # Not a bleed file: just square-crop the centre and resize to the trim size.
        s = min(w, h)
        img = img.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
        return img if img.size == (side, side) else img.resize((side, side), Image.LANCZOS)
    return img.crop(box)


def is_blank(img):
    st = ImageStat.Stat(img.convert("L"))
    return st.stddev[0] < 1.5


def front_cover(cover_pdf, tmp):
    """Cut the front cover (right panel) out of a back + spine + front cover PDF."""
    run(["pdftoppm", "-r", str(DPI), "-png", "-singlefile", cover_pdf, os.path.join(tmp, "cover")])
    img = Image.open(os.path.join(tmp, "cover.png")).convert("RGB")
    w, h = img.size
    b = round(BLEED_IN * DPI)
    side = round(TRIM_IN * DPI)
    if w > h * 1.5:  # full wrap: front is the right-hand panel
        x1 = w - b
        return img.crop((x1 - side, b, x1, b + side))
    return trim_page(img)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--author", required=True, help="public display name only, e.g. 'Ethan T.'")
    ap.add_argument("--interior", required=True)
    ap.add_argument("--cover")
    ap.add_argument("--public-out", required=True)
    ap.add_argument("--private-out", required=True)
    a = ap.parse_args()

    numbered = len(a.no) == 9 and a.no.isdigit()
    pub = os.path.join(a.public_out, a.no)
    priv = os.path.join(a.private_out, a.no, "full")
    for d in (os.path.join(pub, "preview"), priv):
        if os.path.isdir(d):
            shutil.rmtree(d)
        os.makedirs(d)

    report = {"no": a.no, "blank_pages": [], "sizes_kb": []}
    with tempfile.TemporaryDirectory() as tmp:
        run(["pdftoppm", "-r", str(render_dpi(a.interior)), "-png", a.interior, os.path.join(tmp, "p")])
        pngs = sorted(f for f in os.listdir(tmp) if f.startswith("p-") and f.endswith(".png"))
        n = len(pngs)
        for i, f in enumerate(pngs, 1):
            img = trim_page(Image.open(os.path.join(tmp, f)).convert("RGB"))
            if is_blank(img):
                report["blank_pages"].append(i)
            out = os.path.join(priv, f"page-{i:02d}.webp")
            report["sizes_kb"].append(round(save_webp(img, out)))
            if i <= PREVIEW_PAGES:
                shutil.copyfile(out, os.path.join(pub, "preview", f"page-{i:02d}.webp"))

        if a.cover:
            cov = front_cover(a.cover, tmp)
        else:  # no cover file: use the first interior page
            cov = trim_page(Image.open(os.path.join(tmp, pngs[0])).convert("RGB"))
        save_webp(cov, os.path.join(pub, "cover.webp"))

    book = {
        "tinyStarNo": a.no if numbered else None,
        "id": a.no,
        "title": a.title,
        "author": a.author,
        "pageCount": n,
        "previewPageCount": min(PREVIEW_PAGES, n),
        "pageSize": [round(TRIM_IN * DPI), round(TRIM_IN * DPI)],
        "status": "preview-ready" if numbered else "preview-ready, Tiny Star No. pending",
    }
    with open(os.path.join(pub, "book.json"), "w") as fh:
        json.dump(book, fh, indent=2, ensure_ascii=False)
    report.update(pages=n, avg_kb=round(sum(report["sizes_kb"]) / n), max_kb=max(report["sizes_kb"]))
    print(json.dumps(report))


if __name__ == "__main__":
    sys.exit(main())
