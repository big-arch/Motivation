"""Prepare plain-text input and stable permalinks for the news desk."""
import hashlib
import re
from html.parser import HTMLParser
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

PRESS = "https://www.cbr.ru/rss/RssPress"


def canonical(url):
    parsed = urlsplit(url)
    query = [(k, v) for k, v in parse_qsl(parsed.query, keep_blank_values=True)
             if not k.lower().startswith("utm_") and k.lower() not in {"fbclid", "gclid", "mc_cid", "mc_eid"}]
    return urlunsplit((parsed.scheme, parsed.netloc.lower(), parsed.path, urlencode(query), ""))


def news_id(url):
    return hashlib.sha256(canonical(url).encode()).hexdigest()[:16]


class Blocks(HTMLParser):
    """Extract untrusted feed text without embedding the publisher's HTML."""

    breaks = {"article", "div", "p", "ul", "ol", "h1", "h2", "h3", "h4", "br", "hr",
              "blockquote", "table", "tr", "section", "li", "figure"}
    skip = {"script", "style", "iframe", "svg", "noscript", "form", "nav", "aside", "template"}

    def __init__(self, markup):
        super().__init__()
        self.ignore = []
        self.lines, self.words = [], []
        self.table = False
        self.feed(markup)
        self.close()
        self.flush()

    def flush(self):
        line = " ".join("".join(self.words).split())
        if line and line != "•":
            self.lines.append(line)
        self.words.clear()

    def handle_starttag(self, tag, attrs):
        if tag in self.skip:
            self.ignore.append(tag)
        if self.ignore:
            return
        if tag in self.breaks:
            self.flush()
        if tag == "table":
            self.table = True
        if tag in ("td", "th"):
            self.words.append(" ")
        if tag == "li":
            self.words.append("• ")
        if tag == "sup":
            self.words.append("[")

    def handle_endtag(self, tag):
        if self.ignore:
            if tag == self.ignore[-1]:
                self.ignore.pop()
            return
        if tag in self.breaks:
            self.flush()
        if tag == "sup":
            self.words.append("]")

    def handle_data(self, data):
        if not self.ignore:
            self.words.append(data)


def read_feed_body(row, source, markup, drafts=None):
    if not markup:
        return
    body = Blocks(markup)
    blocks = body.lines
    plain = "\n\n".join(blocks)
    if len(plain) < 500 or plain.rstrip().endswith(("...", "…")):
        return
    url = row["url"]
    # CBR permits publication of site information with a hyperlink to the exact page.
    # https://www.cbr.ru/about/?PrtId=use . Avoid incomplete table or media transcripts.
    if (source["feed"] == PRESS and url.startswith("https://www.cbr.ru/press/PR/?file=")
            and not body.table and len(set(blocks)) >= 3 and len(" ".join(blocks)) >= 500 and not re.search(r"<(?:iframe|video)\b", markup, re.I)):
        row["article"] = {"id": news_id(url), "title": re.sub(r" \(\d\d\.\d\d\.\d{4}\)$", "", row["title"]),
                          "paragraphs": blocks, "mode": "source", "topic": source["topic"]}
    elif drafts is not None and len(plain) >= 900 and len(blocks) >= 3:
        # These are temporary evidence for the build runner, never the public edition.
        drafts[url] = plain[:14000]
