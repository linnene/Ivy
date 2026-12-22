import unittest
from ivy.core import empty, handle, invoke, TOOLS
from ivy.__main__ import demo, tick, process


class Sandbox(unittest.TestCase):
    def setUp(self):
        self.state, self.events = demo()

    def test_day(self):
        r = process(self.state, self.events, None)
        self.assertEqual(r[0]["answer"]["at"], "2027-05-14T18:30")
        self.assertEqual(len(r[0]["trace"]), 8)
        self.assertEqual(len(self.state["review"]), 2)
        self.assertTrue(r[3]["trace"][1]["result"]["reuse"])
        self.assertTrue(handle(self.state, self.events[0])["answer"]["duplicate"])
        self.assertEqual(len(tick(self.state, "2027-05-14T18:30")), 3)
        self.assertEqual(tick(self.state, "2027-05-14T18:31"), [])

    def test_blocked(self):
        self.state["grants"].remove("WeChat")
        r = handle(self.state, self.events[0])
        self.assertNotIn("聚餐", str(r))
        self.assertFalse(self.state["history"])
        self.assertFalse(self.state["mapping"])

    def test_collision(self):
        self.state["calendar"]["Train"] = dict(start="2027-05-14T19:15", minutes=20)
        self.assertEqual(
            handle(self.state, self.events[0])["answer"]["kind"], "schedule"
        )
        self.assertFalse(self.state["reminders"])

    def test_untrusted(self):
        self.events[0]["trusted"] = False
        self.assertEqual(
            handle(self.state, self.events[0])["answer"]["kind"], "schedule"
        )

    def test_ambiguous(self):
        self.events[0]["record"]["memo"] = "other"
        self.assertIn("error", handle(self.state, self.events[0])["answer"])

    def test_time_guard(self):
        result = handle(self.state, self.events[0], lambda *_: [2])
        self.assertEqual(result["routing"]["proposed"], "basket")
        self.assertEqual(result["routing"]["selected"], "move")
        self.assertEqual(result["answer"]["at"], "2027-05-14T18:30")

    def test_new_shape(self):
        event = self.events[0]
        event["record"] = {"sender": "Mia", "snippet": "聚餐改到19:00。"}
        result = handle(self.state, event)
        self.assertTrue(result["trace"][2]["result"]["inferred"])
        self.assertEqual(result["answer"]["at"], "2027-05-14T18:30")

    def test_drafts(self):
        handle(self.state, self.events[2])
        key = next(iter(self.state["review"]))
        self.assertEqual(
            invoke("review", self.state, key=key, decision="declined")["status"],
            "declined",
        )
        self.assertIn(
            "error", invoke("review", self.state, key=key, decision="approved locally")
        )

    def test_tool_contracts(self):
        results = process(self.state, self.events, None)
        used = {
            r["tool"] for x in results for r in x["trace"] if "error" not in r["result"]
        }
        self.assertEqual(used | {"review", "due"}, set(TOOLS))
        for name in TOOLS:
            with self.subTest(tool=name):
                self.assertIn("error", invoke(name, empty()))

    def test_changed_calendar(self):
        handle(self.state, self.events[0])
        self.state["calendar"].clear()
        self.assertEqual(
            tick(self.state, "2027-05-14T18:30"),
            [{"check": "Dinner", "status": "stale"}],
        )
