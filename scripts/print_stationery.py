"""Rebuild the optional print edition from the same prompts as the online diary.

Run locally with Python, reportlab, Node and the Ubuntu Regular/Bold TTF files.
The generated asset is checked in. Deployment does not require these fonts or ReportLab.
"""
import argparse
import json
from pathlib import Path
import subprocess

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A5
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://big-arch.github.io/Motivation/#stationery/templates/"
WIDTH, HEIGHT = A5
L, R, BOTTOM = 32, WIDTH - 32, 49
INK, GREY, RULE, VERMILION = "#191919", "#55565B", "#BBBCC0", "#E95422"


def read_sheets():
    script = """
    const src=require('node:fs').readFileSync('js/stationery-sheets.js','utf8');
    const rows=require('node:vm').runInNewContext(src+';Object.entries(stationerySheets)');
    process.stdout.write(JSON.stringify(rows));
    """
    return json.loads(subprocess.check_output(["node", "-e", script], cwd=ROOT))


def text(c, x, y, value, size=10, font="Body", color=INK, right=False):
    c.setFillColor(HexColor(color))
    c.setFont(font, size)
    draw = c.drawRightString if right else c.drawString
    draw(x, y, value)


def rule(c, x1, y1, x2, y2, shade=RULE, weight=.45):
    c.setStrokeColor(HexColor(shade))
    c.setLineWidth(weight)
    c.line(x1, y1, x2, y2)


def rows(c, x, width, top, bottom):
    count = max(1, round((top - bottom) / 22))
    for i in range(1, count + 1):
        y = top - (top - bottom) * i / count
        rule(c, x, y, x + width, y)


def field(c, label, top, bottom, x=L, width=R-L, dots=False, label_rows=1):
    # Ubuntu does not contain the open-circle event marker. Draw that mark as a vector.
    event = label.startswith("○ ")
    if event:
        c.setStrokeColor(HexColor(INK))
        c.setLineWidth(.85)
        c.circle(x+3.4, top+3.5, 2.9, stroke=1, fill=0)
        label = label[2:]
    lines = simpleSplit(label, "Heading", 10.4, width)
    for i, line in enumerate(lines):
        text(c, x + (10 if event else 0), top - i * 13, line, 10.4, "Heading")
    top -= (max(len(lines), label_rows) - 1) * 13 + 4
    if dots:
        c.setFillColor(HexColor("#B7BABF"))
        for h in range(0, int(width), 14):
            for v in range(16, int(top-bottom) + 1, 14):
                c.circle(x+h, top-v, .64, stroke=0, fill=1)
    else:
        rows(c, x, width, top, bottom)


def write_page(c, idx, total, key, sheet):
    title = sheet["title"]
    c.bookmarkPage(key)
    c.addOutlineEntry(f"{idx:02d}  {title}", key, level=0)
    text(c, L, HEIGHT-40, "FOUNDER", 16, "Helvetica-Bold")
    text(c, L + pdfmetrics.stringWidth("FOUNDER", "Helvetica-Bold", 16), HEIGHT-40, ".", 16, "Helvetica-Bold", VERMILION)
    text(c, R-120, HEIGHT-40, "Дата", 9, color=GREY)
    rule(c, R-92, HEIGHT-41, R, HEIGHT-41, GREY)
    rule(c, L, HEIGHT-53, R, HEIGHT-53, INK, .85)
    rule(c, L, HEIGHT-53, L+26, HEIGHT-53, VERMILION, 2.2)
    point = min(23, (R-L) * 100 / pdfmetrics.stringWidth(title, "Heading", 100))
    text(c, L, HEIGHT-89, title, point, "Heading")
    top = HEIGHT-111
    for line in simpleSplit(sheet["tip"], "Body", 10.8, R-L-6):
        text(c, L, top, line, 10.8, color=GREY)
        top -= 14
    top -= 23
    labels = [row[0] for row in sheet["fields"]]
    if key == "cornell":
        split = L + (R-L) * .33
        end = BOTTOM + 110
        field(c, labels[1], top, end, width=split-L-9)
        field(c, labels[0], top, end, x=split+11, width=R-split-11, label_rows=2)
        rule(c, split, top+9, split, end, GREY, .65)
        field(c, labels[2], end-29, BOTTOM)
    elif key == "line":
        text(c, L, top, labels[0]+"?", 11, "Heading")
        for d, name in enumerate(["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]):
            step = (top-14-BOTTOM)/7
            y = top-14-d*step
            text(c, L, y-21, name, 10, "Heading", GREY)
            rows(c, L+25, R-L-25, y, y-step+3)
    else:
        weights = [1, 2, 1] if key == "sketch" else [1] * len(labels)
        part = (top - BOTTOM - (len(labels)-1)*27) / sum(weights)
        for i, (label, weight) in enumerate(zip(labels, weights)):
            end = top - part * weight
            field(c, label, top, end, dots=(key=="sketch" and i==1))
            top = end - 27
    title_link = "Открыть этот шаблон в дневнике FOUNDER"
    text(c, L, 26, title_link, 8.6, color=GREY)
    link_width = pdfmetrics.stringWidth(title_link, "Body", 8.6)
    rule(c, L, 23, L+link_width, 23)
    c.linkURL(SITE+key, (L, 20, L+link_width, 37), relative=0, thickness=0)
    text(c, R, 26, f"{idx:02d}  /  {total}", 9, "Heading", right=True)
    c.showPage()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fonts", type=Path, required=True, help="Directory with Ubuntu-R.ttf and Ubuntu-B.ttf")
    args = parser.parse_args()
    pdfmetrics.registerFont(TTFont("Body", str(args.fonts / "Ubuntu-R.ttf")))
    pdfmetrics.registerFont(TTFont("Heading", str(args.fonts / "Ubuntu-B.ttf")))
    sheets = read_sheets()
    path = ROOT / "assets" / "stationery" / "founder-notebook.pdf"
    c = canvas.Canvas(str(path), pagesize=A5, pageCompression=1, invariant=1, lang="ru-RU")
    c.setTitle("FOUNDER. Блокнот для печати")
    c.setSubject("Шаблоны для рабочих и личных записей, формат A5")
    c.setAuthor("FOUNDER.")
    for idx, (key, sheet) in enumerate(sheets, 1):
        write_page(c, idx, len(sheets), key, sheet)
    c.save()
    print(f"{len(sheets)} pages, {path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
