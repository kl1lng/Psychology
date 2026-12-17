"""Phillips and Eysenck definitions follow the published keys (see scripts/build_psy_tests.py)."""
import unittest

from app.schemas.assessment import AnswerItem, RiskLevel
from app.services.scoring_engine import load_test_config, score_assessment

PHILLIPS_PLUS = {11, 20, 22, 24, 25, 30, 35, 36, 38, 39, 41, 43, 44}
PHILLIPS_FACTOR_SIZES = {
    "total": 58, "general_anxiety": 22, "social_stress": 11, "success_frustration": 13,
    "self_expression_fear": 6, "knowledge_test_fear": 6, "expectations_fear": 5,
    "low_stress_resistance": 5, "teacher_relations": 8,
}


def answer_all(config, chooser):
    return [AnswerItem(question_id=q["id"], answer=chooser(q["id"])) for q in config["questions"]]


class PhillipsKeyTests(unittest.TestCase):
    def setUp(self):
        self.config = load_test_config("phillips_school")

    def test_structure_matches_method(self):
        self.assertEqual(len(self.config["questions"]), 58)
        sizes = {s["id"]: len(s["keys"]) for s in self.config["scales"]}
        self.assertEqual(sizes, PHILLIPS_FACTOR_SIZES)
        for q in self.config["questions"]:
            self.assertTrue(q["text"]["ru"] and q["text"]["kk"])
            self.assertNotEqual(q["text"]["ru"], q["text"]["kk"])

    def test_anxious_answer_is_mismatch_with_key(self):
        for scale in self.config["scales"]:
            for key in scale["keys"]:
                self.assertEqual(key["a"], 0 if key["q"] in PHILLIPS_PLUS else 1)

    def test_keyed_answers_give_zero_anxiety(self):
        calm = score_assessment("phillips_school", answer_all(self.config, lambda q: 1 if q in PHILLIPS_PLUS else 0))
        self.assertTrue(all(s.raw_score == 0 for s in calm["scales"]))
        self.assertEqual(calm["overall_risk"], RiskLevel.LOW)

    def test_risk_follows_whole_test_share(self):
        # 30 of 58 anxious answers (51.7%) is "raised"; 44 (75.9%) is "high".
        def risk_with(n_anxious):
            anxious = set(range(1, n_anxious + 1))
            return score_assessment("phillips_school", answer_all(
                self.config, lambda q: (0 if q in PHILLIPS_PLUS else 1) if q in anxious else (1 if q in PHILLIPS_PLUS else 0)))["overall_risk"]
        self.assertEqual(risk_with(29), RiskLevel.LOW)
        self.assertEqual(risk_with(30), RiskLevel.MEDIUM)
        self.assertEqual(risk_with(43), RiskLevel.MEDIUM)
        self.assertEqual(risk_with(44), RiskLevel.HIGH)


class EysenckKeyTests(unittest.TestCase):
    def setUp(self):
        self.config = load_test_config("eysenck_epi_a")

    def test_key_matches_method(self):
        keys = {s["id"]: s["keys"] for s in self.config["scales"]}
        yes = lambda sid: sorted(k["q"] for k in keys[sid] if k["a"] == 1)
        no = lambda sid: sorted(k["q"] for k in keys[sid] if k["a"] == 0)
        self.assertEqual(yes("extraversion"), [1, 3, 8, 10, 13, 17, 22, 25, 27, 39, 44, 46, 49, 53, 56])
        self.assertEqual(no("extraversion"), [5, 15, 20, 29, 32, 34, 37, 41, 51])
        self.assertEqual(len(yes("neuroticism")), 24)
        self.assertEqual(yes("lie"), [6, 24, 36])
        self.assertEqual(no("lie"), [12, 18, 30, 42, 48, 54])
        all_items = {k["q"] for scale in keys.values() for k in scale}
        self.assertEqual(all_items, set(range(1, 58)))

    def test_only_neuroticism_sets_risk(self):
        n_items = {k["q"] for s in self.config["scales"] if s["id"] == "neuroticism" for k in s["keys"]}
        extravert_liar = score_assessment("eysenck_epi_a", answer_all(self.config, lambda q: 0 if q in n_items else 1))
        self.assertEqual(extravert_liar["overall_risk"], RiskLevel.LOW)
        very_high = score_assessment("eysenck_epi_a", answer_all(self.config, lambda q: 1 if q in n_items else 0))
        self.assertEqual(very_high["overall_risk"], RiskLevel.HIGH)


if __name__ == "__main__":
    unittest.main()
