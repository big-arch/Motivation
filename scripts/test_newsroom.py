"""Regression checks for the private news evidence, publication and stable reader links."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from newsroom import PRESS, canonical, news_id
import refresh_sections as sections
import update_feeds as feeds


SOURCE = {"name": "Газета", "feed": "https://example.org/rss", "topic": "Бизнес", "lang": "ru"}
PRESS_URL = "https://www.cbr.ru/press/PR/?file=12122026_123000test.htm"
PARAGRAPHS = [f"Абзац {n}. " + "Завод начинает выпуск деталей в новом корпусе. " * 8
              for n in range(1, 4)]
FULL = "<nav>Навигация</nav>" + "".join(f"<p>{line}</p>" for line in PARAGRAPHS)


def rss(url, body=FULL):
    return f"""<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><item>
        <title>Решение регулятора (12.12.2026)</title><pubDate>2026-12-12T10:00:00Z</pubDate>
        <link>{url}</link><description>Короткий анонс.</description>
        <content:encoded><![CDATA[{body}]]></content:encoded>
    </item></channel></rss>""".encode()


class NewsroomTest(unittest.TestCase):
    def test_public_rss_card_and_private_full_text_are_separate(self):
        drafts = {}
        url = "https://example.org/news/1"
        row, = feeds.news_entries(rss(url), SOURCE, drafts)
        self.assertEqual(row["summary"], "Короткий анонс.")
        self.assertEqual(drafts[url].splitlines()[::2], [p.strip() for p in PARAGRAPHS])
        self.assertNotIn("Абзац", json.dumps(row, ensure_ascii=False))
        self.assertNotIn("article", row)
        self.assertNotIn("body", row)
        self.assertEqual(feeds.news_entries(rss(url), SOURCE), [row])

    def test_official_release_has_its_own_link_and_readable_paragraphs(self):
        row, = feeds.news_entries(rss(PRESS_URL), dict(SOURCE, feed=PRESS))
        self.assertEqual(row["url"], PRESS_URL)
        self.assertEqual(row["article"], {
            "title": "Решение регулятора", "mode": "source", "topic": SOURCE["topic"],
            "id": news_id(PRESS_URL), "paragraphs": [p.strip() for p in PARAGRAPHS]
        })

    def test_only_eligible_complete_releases_get_verbatim_text(self):
        for feed, url, content in [
            (SOURCE["feed"], PRESS_URL, FULL),
            (PRESS, PRESS_URL.replace("cbr.ru", "cbr.ru.example.org"), FULL),
            (PRESS, "https://www.cbr.ru/press/", FULL),
            (PRESS, PRESS_URL, FULL+"<table><tr><td>Ставка</td><td>10%</td></tr></table>"),
            (PRESS, PRESS_URL, FULL+"<iframe></iframe>"),
            (PRESS, PRESS_URL, FULL+"<p>Далее…</p>"),
        ]:
            with self.subTest(feed=feed, url=url, ending=content[-30:]):
                row, = feeds.news_entries(rss(url, content), dict(SOURCE, feed=feed), {})
                self.assertNotIn("article", row)

    def test_reader_id_ignores_campaign_but_keeps_document_identity(self):
        tracked = PRESS_URL + "&utm_source=mail&UTM_campaign=issue&fbclid=tracking#intro"
        self.assertEqual(canonical(tracked), PRESS_URL)
        self.assertEqual(news_id(tracked), news_id(PRESS_URL))
        self.assertNotEqual(news_id(tracked), news_id(PRESS_URL.replace("test.htm", "another.htm")))

    def test_published_article_survives_catalog_window_and_section_refresh(self):
        def item(number):
            return {"source": SOURCE["name"], "lang": "en", "title": "Market analysis",
                    "published": f"2026-11-{number:02d}T09:00:00Z", "url": f"https://example.org/n/{number}"}

        def snapshot(rows):
            checked = "2026-12-01T09:00:00Z"
            return {"schema": 2, "updated": checked, "items": rows, "sources": [dict(SOURCE, checked=checked)]}

        url = item(1)["url"] + "?utm_source=journal"
        article = dict(id=news_id(url), title="Компания подала заявление о банкротстве",
                       paragraphs=PARAGRAPHS, mode="ai", topic="Бизнес")
        old = dict(item(1), title="Company files for bankruptcy", url=url, article=article)
        deployed = snapshot([old] + [item(i) for i in range(2, 29)])
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            data = root/"data"
            data.mkdir()
            # Only the deployed baseline knows about the article. A pinned local seed would mask a regression.
            sections.write(data/"news.json", snapshot([item(28)]))
            with patch.object(feeds, "ROOT", root), patch.object(feeds, "download", return_value=json.dumps(deployed).encode()), \
                    patch.object(feeds, "collect_source", return_value=[item(29)]):
                feeds.refresh("news", [SOURCE], "https://example.org")
            catalog = json.loads((data/"news.json").read_text("utf8"))
            by_url = {r["url"]: r for r in catalog["items"]}
            self.assertNotIn(item(2)["url"], by_url)
            self.assertEqual(by_url[url], old)
            for kind in ["videos", "open-books"]:
                sections.write(data/(kind+".json"), snapshot([item(20)]))
            sections.write(data/"audio.json", snapshot([
                dict(item(21), source="Основатели", title="Как команда построила бизнес")]))
            sections.write(data/"sections.json", {"sections": {
                "support": [dict(item(22), label="Колонка автора")],
                "resources": [dict(item(23), label="Статья", title="Как начать бизнес")]
            }})
            sections.write(data/"video-analysis.json", {"youtube:test": {}})
            with patch.object(sections, "FEEDS", []):
                sections.refresh(data)
                link, = json.loads((data/"sections.json").read_text("utf8"))["sections"]["museum"]
                self.assertEqual(link["newsId"], news_id(link["url"]))
                self.assertEqual(link["title"], article["title"])
                self.assertEqual(link["lang"], "ru")
                self.assertNotIn("article", link)
                self.assertNotIn("utm_", link["url"])
                status = json.loads((data/"site-status.json").read_text("utf8"))
                self.assertEqual(status["catalogs"]["news"]["articles"], 1)
                sections.write(data/"news.json", snapshot([item(29)]))
                sections.refresh(data)
                restored, = json.loads((data/"sections.json").read_text("utf8"))["sections"]["museum"]
                self.assertEqual(restored, link)


if __name__ == "__main__":
    unittest.main()
