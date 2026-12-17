"""Demo data for showing the psychologist and admin screens.

Creates three classes of fictional students with Phillips and Eysenck results that are
scored by the real scoring engine, a few anonymous results, and school departments with
teachers. Teacher names are NOT stored in the repository: they are read at run time from
a JSON file ({"departments": [{"name", "code", "teachers": ["ФИО", ...]}]}).

Every demo user has an email starting with ``demo_`` and a random unusable password, so the
existing admin "clear demo data" tool and ``clear`` below remove them. Anonymous demo
results use student ids starting with ``guest_demo_``.

Usage (inside the backend container):
  python -m app.demo_seed seed --teachers /path/teachers.json
  python -m app.demo_seed clear
"""
import argparse
import json
import random
import secrets
import sys
import uuid
from datetime import datetime, timedelta, timezone

from app.core.database import get_database
from app.core.security import hash_password
from app.schemas.assessment import AnswerItem
from app.services.scoring_engine import load_test_config, score_assessment

DEMO_DOMAIN = "senimen.demo"
GUEST_PREFIX = "guest_demo_"
# Placeholder departments from standalone_init.sql, replaced by the school's real list.
PLACEHOLDER_DEPT_CODES = ["MIPH2026", "LANG2026", "SCI2026", "HUM2026", "TECH2026"]

CLASSES = [("7А", 16), ("8Ә", 18), ("9Б", 14)]

BOYS = ["Әли", "Нұрсұлтан", "Ерасыл", "Алихан", "Ахмет", "Темірлан", "Арсен", "Санжар", "Айбар", "Нұрислам",
        "Ернұр", "Мирас", "Дінмұхаммед", "Еламан", "Бекжан", "Ақжол", "Жанибек", "Абылай", "Асылжан", "Дамир",
        "Нұрдәулет", "Ерхан", "Алдияр", "Медет", "Амир"]
GIRLS = ["Аружан", "Айым", "Томирис", "Ақбота", "Інжу", "Жансая", "Айару", "Дильназ", "Аяулым", "Мадина",
         "Әйгерім", "Нұрай", "Сабина", "Аналия", "Жасмин", "Ақниет", "Камила", "Аминат", "Еркежан", "Балнұр",
         "Мерей", "Әсем", "Айдана", "Динара", "Гүлнұр"]
FATHERS = ["Серік", "Нұрлан", "Ерлан", "Бауыржан", "Асқар", "Мұрат", "Қайрат", "Талғат", "Ержан", "Дәурен",
           "Болат", "Марат", "Арман", "Жандос", "Ғалым", "Нұржан", "Айдос", "Самат", "Қанат", "Әділет"]
SURNAMES = ["Сейтқали", "Жұмабек", "Төлеген", "Ахметов", "Қасымов", "Нұрланов", "Мұхамедияр", "Әбдірахман",
            "Есенов", "Байжан", "Оспанов", "Сапарбек", "Ермеков", "Тұрсын", "Құдайберген", "Сәрсенбай",
            "Исаев", "Жақсылық", "Мұратов", "Әлімжан", "Бекболат", "Тілеуберді"]


def _student_name(rng: random.Random, used: set) -> str:
    while True:
        girl = rng.random() < 0.5
        first = rng.choice(GIRLS if girl else BOYS)
        surname = rng.choice(SURNAMES)
        if surname.endswith("ов") or surname.endswith("ев"):
            surname = surname + "а" if girl else surname
        father = rng.choice(FATHERS)
        patronymic = f"{father}{'қызы' if girl else 'ұлы'}"
        name = f"{surname} {first} {patronymic}"
        if name not in used:
            used.add(name)
            return name


def _answers(config: dict, probabilities: dict, rng: random.Random) -> list:
    """Answer each item so that the keyed answer of scale S is given with probability probabilities[S]."""
    keyed = {}
    for scale in config["scales"]:
        if scale["id"] == "total":
            continue
        for key in scale["keys"]:
            keyed.setdefault(key["q"], (scale["id"], key["a"]))
    answers = []
    for question in config["questions"]:
        scale_id, keyed_answer = keyed.get(question["id"], (None, 1))
        p = probabilities.get(scale_id, probabilities.get("*", 0.3))
        value = keyed_answer if rng.random() < p else 1 - keyed_answer
        answers.append(AnswerItem(question_id=question["id"], answer=value))
    return answers


def _phillips_profile(rng: random.Random, level: str) -> dict:
    base = {"low": rng.uniform(0.12, 0.32), "medium": rng.uniform(0.5, 0.62), "high": rng.uniform(0.74, 0.85)}[level]
    profile = {"*": base}
    # Give each child a slightly uneven factor picture, as real profiles are.
    for factor in ("knowledge_test_fear", "self_expression_fear", "social_stress", "teacher_relations"):
        profile[factor] = min(0.95, max(0.02, base + rng.uniform(-0.15, 0.2)))
    return profile


def _eysenck_profile(rng: random.Random) -> dict:
    return {"extraversion": rng.uniform(0.3, 0.85), "neuroticism": rng.uniform(0.15, 0.55), "lie": rng.uniform(0.1, 0.4)}


def _save_result(sb, student_id: str, test_id: str, config: dict, answers: list, when: datetime):
    scored = score_assessment(test_id, answers)
    result_id = str(uuid.uuid4())
    sb.table("assessment_results").insert({
        "id": result_id,
        "student_id": student_id,
        "test_id": test_id,
        "test_name": config["title"]["ru"],
        "risk_level": scored["overall_risk"].value,
        "reward_points": scored["reward_points"],
        "answers_json": scored["answers_json"],
        "created_at": when.isoformat(),
    }).execute()
    sb.table("question_responses").insert([
        {"id": str(uuid.uuid4()), "test_result_id": result_id, "question_id": row["question_id"],
         "selected_option": row["selected_option"], "score": int(row["score"]), "created_at": when.isoformat()}
        for row in scored["question_responses"]
    ]).execute()
    return scored["overall_risk"].value, scored["reward_points"]


def _school_day(rng: random.Random, days_ago_min: int, days_ago_max: int) -> datetime:
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    day = now - timedelta(days=rng.randint(days_ago_min, days_ago_max))
    # 09:00–15:00 Almaty time is 04:00–10:00 UTC.
    day = day.replace(hour=rng.randint(4, 9), minute=rng.randint(0, 59), second=0, microsecond=0)
    while day.weekday() >= 5 or day > now:
        day -= timedelta(days=1)
    return day


def clear(sb) -> dict:
    counts = {"users": 0, "results": 0}
    users = sb.table("users").select("id").like("email", f"demo_%@{DEMO_DOMAIN}").execute().data or []
    ids = [u["id"] for u in users]
    for i in range(0, len(ids), 50):
        chunk = ids[i:i + 50]
        counts["results"] += len(sb.table("assessment_results").delete().in_("student_id", chunk).execute().data or [])
        for table in ("psychologist_notes", "mood_entries", "qa_questions", "appointments"):
            try:
                sb.table(table).delete().in_("student_id", chunk).execute()
            except Exception:
                pass
        counts["users"] += len(sb.table("users").delete().in_("id", chunk).execute().data or [])
    counts["results"] += len(sb.table("assessment_results").delete().like("student_id", f"{GUEST_PREFIX}%").execute().data or [])
    return counts


def seed(sb, teachers_path: str, random_seed: int = 2026) -> dict:
    rng = random.Random(random_seed)
    with open(teachers_path, encoding="utf-8") as f:
        school = json.load(f)

    removed = clear(sb)
    phillips = load_test_config("phillips_school")
    eysenck = load_test_config("eysenck_epi_a")
    unusable = hash_password(secrets.token_urlsafe(32))

    # Departments and teachers.
    for code in PLACEHOLDER_DEPT_CODES:
        dept = sb.table("departments").select("id").eq("code", code).execute().data
        if dept and not (sb.table("users").select("id").eq("department_id", dept[0]["id"]).limit(1).execute().data):
            sb.table("departments").delete().eq("id", dept[0]["id"]).execute()
    teacher_rows = []
    for d in school["departments"]:
        found = sb.table("departments").select("id").eq("code", d["code"]).execute().data
        if found:
            dept_id = found[0]["id"]
            sb.table("departments").update({"name": d["name"]}).eq("id", dept_id).execute()
        else:
            dept_id = sb.table("departments").insert({"name": d["name"], "code": d["code"]}).execute().data[0]["id"]
        for name in d["teachers"]:
            teacher_rows.append({
                "id": str(uuid.uuid4()), "email": f"demo_t{len(teacher_rows) + 1:03d}@{DEMO_DOMAIN}",
                "full_name": name, "password_hash": unusable, "role": "teacher", "department_id": dept_id,
            })
    if teacher_rows:
        sb.table("users").insert(teacher_rows).execute()

    # Students: mostly calm results, some raised anxiety, a few high; many improved since last month.
    used_names: set = set()
    stats = {"students": 0, "results": 0, "risk": {}}
    for class_id, size in CLASSES:
        levels = ["low"] * size
        medium = max(2, round(size * 0.2))
        high = 1 if size < 16 else 2
        for i in rng.sample(range(size), medium + high)[:medium]:
            levels[i] = "medium"
        for i in [i for i, lv in enumerate(levels) if lv == "low"][:high]:
            levels[i] = "high"
        rng.shuffle(levels)
        for n, level in enumerate(levels, start=1):
            student_id = str(uuid.uuid4())
            sb.table("users").insert({
                "id": student_id, "email": f"demo_s{class_id[0]}{n:02d}_{secrets.token_hex(2)}@{DEMO_DOMAIN}",
                "full_name": _student_name(rng, used_names), "password_hash": unusable,
                "role": "student", "class_id": class_id, "created_at": _school_day(rng, 70, 80).isoformat(),
            }).execute()
            points = 0
            current = _phillips_profile(rng, level)
            # Most children who retook Phillips a month later feel calmer now: the earlier attempt is more anxious.
            if rng.random() < 0.55:
                shift = rng.uniform(0.06, 0.2) if rng.random() < 0.85 else -rng.uniform(0.0, 0.05)
                earlier = {k: min(0.95, max(0.02, v + shift)) for k, v in current.items()}
                _risk, pts = _save_result(sb, student_id, "phillips_school", phillips, _answers(phillips, earlier, rng), _school_day(rng, 35, 55))
                points += pts
                stats["results"] += 1
            risk, pts = _save_result(sb, student_id, "phillips_school", phillips,
                                     _answers(phillips, current, rng), _school_day(rng, 0, 20))
            points += pts
            stats["risk"][risk] = stats["risk"].get(risk, 0) + 1
            if rng.random() < 0.85:
                _risk_e, pts = _save_result(sb, student_id, "eysenck_epi_a", eysenck,
                                           _answers(eysenck, _eysenck_profile(rng), rng), _school_day(rng, 3, 30))
                points += pts
                stats["results"] += 1
            sb.table("users").update({"points_balance": points}).eq("id", student_id).execute()
            stats["students"] += 1
            stats["results"] += 1

    # A few anonymous results, as left by students who used "Войти анонимно".
    for _ in range(6):
        guest_id = f"{GUEST_PREFIX}{uuid.uuid4().hex[:12]}"
        level = rng.choice(["low", "low", "low", "medium"])
        _save_result(sb, guest_id, "phillips_school", phillips, _answers(phillips, _phillips_profile(rng, level), rng), _school_day(rng, 1, 14))
        stats["results"] += 1

    stats["teachers"] = len(teacher_rows)
    stats["departments"] = len(school["departments"])
    stats["removed_before"] = removed
    return stats


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    seed_cmd = sub.add_parser("seed")
    seed_cmd.add_argument("--teachers", required=True, help="JSON file with departments and teacher names")
    sub.add_parser("clear")
    args = parser.parse_args(argv)
    sb = get_database()
    result = seed(sb, args.teachers) if args.command == "seed" else clear(sb)
    json.dump(result, sys.stdout, ensure_ascii=False)
    print()


if __name__ == "__main__":
    main()
