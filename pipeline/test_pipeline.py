import os, sys, json, subprocess, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shoshi import score, reviews, categories, sources

class T(unittest.TestCase):
    def test_formula_pass(self):
        s = score.score({"rating": 4.8, "review_count": 1200, "reviews": {"analyzed": 40, "defect_reviews": 2}, "seller_positive": 98}, "low")
        self.assertEqual(s["verdict"], "통과"); self.assertGreaterEqual(s["total"], 80)
    def test_recall_zero(self):
        self.assertEqual(score.score({"rating": 5, "review_count": 9999, "recall_match": True}, "low")["total"], 0)
    def test_high_risk_needs_kc(self):
        p = {"rating": 4.9, "review_count": 5000, "reviews": {"analyzed": 50, "defect_reviews": 0}, "seller_positive": 99}
        self.assertNotEqual(score.score(p, "high")["verdict"], "통과")
        p["kc_confirmed"] = True
        self.assertEqual(score.score(p, "high")["verdict"], "통과")
    def test_keywords(self):
        r = reviews.analyze_keywords("냄새가 나요\n좋아요\nbroke after a week\n추천")
        self.assertEqual((r["analyzed"], r["defect_reviews"], r["positive"]), (4, 2, 2))
    def test_risk(self):
        t = categories.risk_table(categories.load_public())
        self.assertEqual(t["kids_water"]["level"], "high"); self.assertEqual(t["home"]["level"], "low")
    def test_sign_stable(self):
        self.assertEqual(sources.ali_sign({"b": "2", "a": "1"}, "s"), sources.ali_sign({"a": "1", "b": "2"}, "s"))
    def test_run_fixtures(self):
        here = os.path.dirname(os.path.abspath(__file__))
        out = os.path.join(here, "out/test_run.json")
        subprocess.run([sys.executable, os.path.join(here, "run.py"), "--fixtures", "--out", out], check=True, capture_output=True)
        d = json.load(open(out, encoding="utf-8")); os.remove(out)
        self.assertTrue(d["fixtures"]); self.assertEqual(len(d["products"]), 3)

if __name__ == "__main__":
    unittest.main()
