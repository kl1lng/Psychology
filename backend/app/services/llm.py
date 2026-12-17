"""
Optional Gemini replies for the student chat.

Used only for free-text messages that the rule-based router answers with its
generic fallback (crisis words, topic buttons, breathing and FAQ never reach
the model). Without GEMINI_API_KEY, or on any API error, the caller keeps the
rule-based reply, so the chat works the same as before.
"""

import logging
from typing import Dict, List, Optional

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

SYSTEM_PROMPT = """Ты — SENIMEN, бот психологической поддержки школьной платформы для учеников 5–11 классов в Казахстане.
Твоя задача: первичная эмоциональная поддержка и активное слушание.

Правила:
1. Не ставь диагнозов и не назначай лечение, лекарства или обследования. Ты не врач и не психолог.
2. Отвечай коротко: 2–3 простых предложения, без списков и без заголовков.
3. Сначала признай чувства ученика, потом задай один мягкий вопрос или предложи одно простое действие (подышать медленно, записать мысли, сделать перерыв, поговорить с близким взрослым).
4. Если ученику тяжело, проблема повторяется или он просит помощи, предложи поговорить со школьным психологом (кнопка «Поговорить с психологом» в чате).
5. Если есть хоть намёк на опасность, насилие или мысли о том, чтобы навредить себе: скажи, что это важно, попроси сразу сказать взрослому или психологу и дай номера 150 (бесплатная линия доверия для детей и молодёжи, круглосуточно) и 112.
6. Не спрашивай и не запоминай имя, фамилию, адрес, телефон, школу или класс.
7. Отвечай на языке ученика: казахском или русском. Обращайся на «ты»."""

HISTORY_LIMIT = 10


def is_enabled() -> bool:
    return bool(settings.gemini_api_key.strip())


def _to_contents(history: List[Dict[str, str]]) -> List[Dict]:
    contents: List[Dict] = []
    for item in history[-HISTORY_LIMIT:]:
        role = "model" if str(item["role"]).upper() == "BOT" else "user"
        text = (item.get("content") or "").strip()
        if not text:
            continue
        if contents and contents[-1]["role"] == role:
            contents[-1]["parts"][0]["text"] += "\n" + text
        else:
            contents.append({"role": role, "parts": [{"text": text}]})
    # The conversation sent to Gemini must start with the student.
    while contents and contents[0]["role"] != "user":
        contents.pop(0)
    return contents


async def gemini_reply(history: List[Dict[str, str]]) -> Optional[str]:
    """history: [{"role": "STUDENT"|"BOT", "content": str}], oldest first, ending with the student."""
    if not is_enabled():
        return None
    contents = _to_contents(history)
    if not contents or contents[-1]["role"] != "user":
        return None
    body = {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.6, "maxOutputTokens": 400},
        "store": False,
    }
    try:
        async with httpx.AsyncClient(timeout=settings.gemini_timeout_seconds) as client:
            resp = await client.post(
                GEMINI_URL.format(model=settings.gemini_model),
                headers={"x-goog-api-key": settings.gemini_api_key.strip()},
                json=body,
            )
        if resp.status_code != 200:
            logger.warning("Gemini returned HTTP %s", resp.status_code)
            return None
        data = resp.json()
        parts = data["candidates"][0]["content"]["parts"]
        text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
        return text or None
    except Exception as exc:  # network, timeout, blocked or malformed answer
        logger.warning("Gemini request failed: %s", type(exc).__name__)
        return None
