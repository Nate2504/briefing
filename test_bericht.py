"""Test ohne Netz und ohne KI-Kosten. Start: python test_bericht.py"""
import json, os, tempfile, unittest
from datetime import datetime
from pathlib import Path
from unittest import mock
import bericht as b

ITEM = {"title": "Lücke in ServiceNow", "text": "CVE-2026-1", "url": "https://a.example/1", "source": "CISA KEV", "date": "2026-12-28", "tags": ["Schwachstellen"], "kev": True}
KI = {"news": [{"id": 0, "track": "SecOps", "level": "hoch", "title": "T", "text": "x", "tags": ["Schwachstellen"], "industries": [], "you": {}, "url": "https://falsch.example"},
               {"id": 99, "track": "SecOps", "level": "hoch", "title": "erfunden"}],
      "termine": [{"id": 0, "date": "2027-02-01", "title": "Frist", "text": "", "tags": []}, {"id": 0, "date": "bald", "title": "", "text": "", "tags": []}]}


class T(unittest.TestCase):
    def setUp(self):
        d = Path(tempfile.mkdtemp())
        (d / "app").mkdir()
        self.cfg = d / "einstellungen.json"
        self.cfg.write_text('{"zeit":"7:00","tage":["Mo"]}')
        (d / "termine.json").write_text('[{"date":"2020-01-01","url":"a","title":"alt"},{"date":"2027-01-19","url":"b","title":"neu"}]')
        for k, v in {"ROOT": d, "DATA": d / "app" / "daten.json", "read_stock": lambda: None, "collect": lambda seen: [i for i in [ITEM] if i["url"] not in seen]}.items():
            p = mock.patch.object(b, k, v); p.start(); self.addCleanup(p.stop)
        self.at(28, 7)

    def at(self, day, h, m=0): b.now = lambda: datetime(2026, 12, day, h, m, tzinfo=b.TZ)  # 28. = Montag
    def last(self): return json.loads(b.DATA.read_text("utf-8"))["berichte"]

    def test_faellig(self):
        self.at(28, 6, 59); self.assertFalse(b.due())
        self.at(28, 7); self.assertTrue(b.due())
        self.at(29, 9); self.assertFalse(b.due())  # Dienstag nicht gewählt
        self.at(28, 8)
        with mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": ""}): b.make()
        self.assertFalse(b.due())

    def test_ohne_ki(self):
        with mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": ""}): b.make()
        r = self.last()[0]
        self.assertEqual((r["ki"], r["news"][0]["url"], [o["title"] for o in r["outlook"]]), (False, ITEM["url"], ["neu"]))

    def test_ki_links_nur_aus_quelle(self):
        news, dates = b.from_ai(KI, [ITEM])
        self.assertEqual([n["url"] for n in news], [ITEM["url"]]); self.assertEqual([d["date"] for d in dates], ["2027-02-01"])

    def test_ki_ausfall(self):
        with mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "x"}), mock.patch.object(b, "with_ai", side_effect=RuntimeError("weg")): b.make()
        self.assertFalse(self.last()[0]["ki"])

    def test_nichts_doppelt(self):
        with mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": ""}):
            b.make(); self.at(29, 8)
            with self.assertRaises(SystemExit): b.make()
        self.assertEqual(len(self.last()), 1)


if __name__ == "__main__": unittest.main()
