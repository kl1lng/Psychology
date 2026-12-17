import asyncio

import httpx

from app.core.config import settings
from app.services import bot_operator, llm


def test_only_generic_fallback_is_marked_for_llm():
    assert bot_operator.process_chat_message("Сегодня просто странный день").get("llm_fallback") is True
    crisis = bot_operator.process_chat_message("я не хочу жить")
    assert crisis["is_crisis"] and not crisis.get("llm_fallback")
    assert not bot_operator.process_chat_message("Помоги подышать").get("llm_fallback")


def test_contents_start_with_student_and_merge_roles():
    contents = llm._to_contents([
        {"role": "BOT", "content": "Привет"},
        {"role": "STUDENT", "content": "раз"},
        {"role": "STUDENT", "content": "два"},
        {"role": "BOT", "content": "ответ"},
        {"role": "STUDENT", "content": "три"},
    ])
    assert [c["role"] for c in contents] == ["user", "model", "user"]
    assert contents[0]["parts"][0]["text"] == "раз\nдва"


def test_disabled_without_key(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "")
    assert asyncio.run(llm.gemini_reply([{"role": "STUDENT", "content": "привет"}])) is None


def _mock_client(monkeypatch, handler):
    real = httpx.AsyncClient

    def factory(*args, **kwargs):
        kwargs["transport"] = httpx.MockTransport(handler)
        return real(*args, **kwargs)

    monkeypatch.setattr(llm.httpx, "AsyncClient", factory)


def test_reply_and_request_shape(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    seen = {}

    def handler(request):
        seen["key"] = request.headers.get("x-goog-api-key")
        seen["body"] = request.content.decode()
        return httpx.Response(200, json={"candidates": [{"content": {"parts": [{"text": "Понимаю тебя."}]}}]})

    _mock_client(monkeypatch, handler)
    reply = asyncio.run(llm.gemini_reply([{"role": "STUDENT", "content": "мне грустно"}]))
    assert reply == "Понимаю тебя."
    assert seen["key"] == "test-key"
    assert '"store": false' in seen["body"] and "systemInstruction" in seen["body"]


def test_api_error_falls_back(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    _mock_client(monkeypatch, lambda request: httpx.Response(429, json={}))
    assert asyncio.run(llm.gemini_reply([{"role": "STUDENT", "content": "мне грустно"}])) is None
