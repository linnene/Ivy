"""Offline example and durable JSON inbox. No OS account permissions required."""

import argparse
from datetime import datetime
from pathlib import Path
import json
import sqlite3
import time

from .core import empty, handle, invoke


def demo():
    s = empty()
    s["calendar"]["Dinner"] = {"start": "2027-05-14T18:00", "minutes": 60}
    events = []
    for i, (source, field, text) in enumerate(
        [
            ("WeChat", "message", "聚餐改到19:00。"),
            ("QQ", "content", "照片今天17:00截止。"),
            ("Home", "memo", "家里咖啡豆快用完了。"),
            ("WeChat", "message", "请回复小林。"),
        ]
    ):
        events.append(
            dict(
                source=source,
                record={field: text},
                id=str(i),
                date="2027-05-14",
                target="Dinner" if not i else "Photos",
                trusted=True,
                lead=30,
            )
        )
    return s, events


def tick(state, now):
    """Collect due events once. Recheck the departure time against the current calendar."""
    ready = invoke("due", state, now=now)
    if "error" in ready:
        raise ValueError("invalid local time")
    alerts = []
    for key in ready["checks"]:
        state["checks"].pop(key)
        event = state["calendar"].get(key)
        if not event or event["start"] < now:
            state["reminders"].pop(key, None)
            alerts.append({"check": key, "status": "stale"})
        else:
            alerts.append({"check": key, "start": event["start"]})
    for key in ready["reminders"]:
        at = state["reminders"].pop(key, None)
        if at:
            alerts.append({"reminder": key, "at": at})
    return alerts


def process(state, records, policy):
    results = []
    for e in records:
        results.append(handle(state, e, policy))
    return results


def serve(folder, model, once):
    """Only read inbox.json in an explicit, trusted simulation directory."""
    path = folder / "inbox.json"
    with sqlite3.connect(folder / "ivy.sqlite3") as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, body TEXT)"
        )
        while True:
            record = conn.execute("SELECT body FROM ledger WHERE id=1").fetchone()
            if path.is_symlink() or path.stat().st_size > 65536:
                raise ValueError("expected a regular inbox of at most 64 KiB")
            payload = json.loads(path.read_text(encoding="utf8"))
            state = json.loads(record[0]) if record else empty()
            if not record:
                state["calendar"] = payload.get("calendar", {})
            state["grants"] = payload["grants"]
            state["auto_move"] = payload.get("auto_move", False)
            records = payload["events"]
            if len(records) > 100:
                raise ValueError("at most 100 events per snapshot")
            results = process(state, records, model)
            alerts = tick(state, datetime.now().isoformat(timespec="minutes"))
            with conn:
                conn.execute(
                    "INSERT OR REPLACE INTO ledger VALUES (1,?)", (json.dumps(state),)
                )
            if once or alerts or any(r["trace"] for r in results):
                print(
                    json.dumps(
                        dict(results=results, alerts=alerts, state=state),
                        ensure_ascii=False,
                    ),
                    flush=True,
                )
            if once:
                return
            time.sleep(10)


def main():
    ap = argparse.ArgumentParser(description="Ivy personal agent sandbox")
    ap.add_argument(
        "--inbox", type=Path, help="trusted simulation folder containing inbox.json"
    )
    ap.add_argument("--watch", action="store_true")
    ap.add_argument("--model")
    ap.add_argument("--adapter")
    args = ap.parse_args()
    if args.watch and not args.inbox:
        ap.error("--watch requires --inbox")
    policy = None
    if args.model:
        from .model import Policy

        policy = Policy(args.model, args.adapter)
    if args.inbox:
        serve(args.inbox, policy, not args.watch)
        return
    s, records = demo()
    results = process(s, records, policy)
    print(json.dumps(dict(results=results, state=s), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
