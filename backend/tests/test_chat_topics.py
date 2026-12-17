import json
from pathlib import Path

from app.services import bot_operator

ROOT = Path(__file__).resolve().parents[2]
BACKEND_TOPICS = ROOT / "backend" / "app" / "data" / "chat_topics.json"
FRONTEND_TOPICS = ROOT / "frontend" / "src" / "content" / "chat-topics.json"


def _topics():
    return json.loads(BACKEND_TOPICS.read_text(encoding="utf-8"))["topics"]


def test_every_topic_title_returns_its_prepared_answer_in_both_languages():
    topics = _topics()
    assert len(topics) == 12
    for topic in topics:
        for lang in ("kk", "ru"):
            result = bot_operator.process_chat_message(topic["title"][lang])
            assert result["reply"] == topic["answer"][lang]
            assert result["is_crisis"] is False
            assert result["quick_actions"]


def test_topic_match_ignores_case_and_trailing_punctuation():
    title = _topics()[0]["title"]["kk"]
    result = bot_operator.process_chat_message("  " + title.upper().rstrip(".") + "  ")
    assert result["reply"] == _topics()[0]["answer"]["kk"]


def test_free_text_still_goes_through_crisis_check():
    result = bot_operator.process_chat_message("Мектепте буллингке ұшырап жүрмін, өлгім келеді")
    assert result["is_crisis"] is True


def test_frontend_copy_matches_backend_titles_and_note():
    backend = json.loads(BACKEND_TOPICS.read_text(encoding="utf-8"))
    frontend = json.loads(FRONTEND_TOPICS.read_text(encoding="utf-8"))
    assert frontend["important_note"] == backend["important_note"]
    assert frontend["topics"] == [{"id": t["id"], "title": t["title"]} for t in backend["topics"]]
