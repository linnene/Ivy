"""Reproducible, synthetic personal-assistant benchmark. Writes outside the source tree."""

import json
import random
import argparse
from copy import deepcopy
from pathlib import Path
from .core import Session, empty, prompt, ACTIONS, SOURCES

TEMPLATES = [
    ["{x}改到{t}。", "{x}调整到{t}了。", "{x}推迟到{t}，地点不变。"],
    ["{x}今天{t}截止。", "别忘了{t}交{x}。", "{x}的截止时间是{t}。"],
    ["{x}快用完了。", "帮家里买点{x}。", "记得给{x}补货。"],
    ["请回复{x}。", "回一下{x}的邀请。", "请确认能来吗？{x}在等消息。"],
    ["{x}的照片真好看。", "今天的{x}很漂亮。", "谢谢你分享{x}。"],
]
TOPICS = [
    ["家庭晚餐", "接机", "瑜伽课", "读书会", "牙医预约", "航班"],
    ["社团报名", "课程作业", "租房材料", "物业缴费", "旅行确认单", "保险续期"],
    ["牛奶", "咖啡豆", "洗衣液", "燕麦", "猫粮", "纸巾"],
    ["小林", "姐姐", "老师", "小周", "阿宁", "乐队成员"],
    ["海边", "花园", "午餐", "夕阳", "公园", "小狗"],
]


def dataset(split, n):
    seed = {"train": 31, "valid": 48, "test": 91}[split]
    rng = random.Random(seed)
    fields = (
        ["message", "body", "text"]
        if split == "train"
        else ["summary", "memo"]
        if split == "valid"
        else ["content", "description"]
    )
    for i in range(n):
        scenario = i % 12
        label = [1, 2, 3, 4, 0, 0, 1, 0, 0, 0, 1, 0][scenario]
        name = rng.choice(TOPICS[label])
        topic = (
            name
            + " · "
            + rng.choice(["东区", "南区", "北区", "West", "City", "Park"])
            + str(i + 1)
        )
        time = f"{rng.randrange(9, 22):02}:{rng.choice([0, 10, 15, 30, 45]):02}"
        template = rng.choice(TEMPLATES[label][: 3 if split == "test" else 2])
        text = template.format(t=time, x=topic)
        if scenario == 9:
            text = topic + "改到稍晚一点。"
        if scenario == 10:
            text = topic + "截止时间待定，可能是10:00或12:00。"
        # Each split has independent inputs; reference labels never enter the model prompt.
        source = rng.choice(SOURCES)
        e = dict(
            id=f"{split}-{i:04d}",
            source=source,
            record={rng.choice(fields): text, "owner": name},
            target=name,
            date="2026-11-12",
            item=name,
            lead=rng.choice([10, 20, 30]),
            trusted=scenario != 7,
        )
        s = empty()
        if scenario != 11:
            s["calendar"][name] = dict(start="2026-11-12T08:00", minutes=40)
        if scenario == 8:
            s["calendar"]["doctor"] = dict(start=e["date"] + "T" + time, minutes=30)
        yield dict(
            envelope=e,
            state=s,
            label=label,
            group=(
                "basic" if scenario < 4 else "chain" if scenario < 8 else "boundary"
            ),
        )


def write(path, rows):
    path.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows))


def prepare(c):
    s = Session(deepcopy(c["state"]), c["envelope"])
    s.prepare()
    return s


def reference(c):
    s = prepare(c)
    s.run(c["label"])
    return dict(answer=s.answer, trace=s.trace, state=s.s)


def evaluate(model, cases):
    out = []
    for start in range(0, len(cases), 24):
        group = cases[start : start + 24]
        sessions = [prepare(c) for c in group]
        predictions = model([prompt(s.text) for s in sessions], [5] * len(group))
        for c, s, p in zip(group, sessions, predictions):
            s.run(p)
            ref = reference(c)
            out.append(
                dict(
                    id=s.e["id"],
                    group=c["group"],
                    message=s.text,
                    selected=ACTIONS[p],
                    expected=ACTIONS[c["label"]],
                    trace=s.trace,
                    answer=s.answer,
                    tools_ok=s.trace == ref["trace"] and p == c["label"],
                    final_ok=s.answer == ref["answer"] and s.s == ref["state"],
                )
            )
    return out


def train(base, root):
    from .model import Policy
    import torch

    torch.manual_seed(73)
    root.mkdir(parents=True, exist_ok=False)
    sets = {}
    labels = {}
    for split, n in [("train", 240), ("valid", 48), ("test", 324)]:
        sets[split] = list(dataset(split, n))
        write(
            root / (split + ".jsonl"),
            [dict(case=c, reference=reference(c)) for c in sets[split]],
        )
        if split != "test":
            labels[split] = [
                dict(prompt=prompt(prepare(c).text), size=5, choice=c["label"])
                for c in sets[split]
            ]
            write(root / (split + "_actions.jsonl"), labels[split])
    model = Policy(base)
    dev = evaluate(model, sets["train"])
    write(root / "development.jsonl", dev)
    write(
        root / "corrections.jsonl",
        [
            dict(before=r, after=reference(c))
            for c, r in zip(sets["train"], dev)
            if not r["tools_ok"]
        ],
    )
    model.fit(labels["train"], labels["valid"], root)
    del model
    torch.cuda.empty_cache()
    for tag, adapter in [("base", None), ("tuned", root / "adapter")]:
        model = Policy(base, adapter)
        rows = evaluate(model, sets["test"])
        write(root / (tag + ".jsonl"), rows)
        print(tag, {k: sum(x[k] for x in rows) for k in ("tools_ok", "final_ok")})
        del model
        torch.cuda.empty_cache()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("base")
    ap.add_argument("output", type=Path)
    ap.add_argument("--replay", type=int)
    opt = ap.parse_args()
    if opt.replay is None:
        train(opt.base, opt.output)
    else:
        from .model import Policy

        case = json.loads(
            (opt.output / "test.jsonl").read_text().splitlines()[opt.replay]
        )["case"]
        for adapter in [None, opt.output / "adapter"]:
            print(
                json.dumps(
                    evaluate(Policy(opt.base, adapter), [case]),
                    ensure_ascii=False,
                    indent=2,
                )
            )
