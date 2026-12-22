"""Draw the measured route counts and training curves from an Ivy study."""

import sys
from pathlib import Path
import json
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

root = Path(sys.argv[1])
out = Path("runs/figures")
out.mkdir(exist_ok=True, parents=True)


def read(name):
    return [json.loads(x) for x in (root / (name + ".jsonl")).read_text().splitlines()]


base, tuned = read("base"), read("tuned")
assert [r["id"] for r in base] == [r["id"] for r in tuned]
plt.rcParams.update(
    {
        "font.size": 13,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.spines.left": False,
        "axes.spines.bottom": False,
    }
)


def save(name):
    plt.tight_layout()
    plt.savefig(out / (name + ".png"), dpi=190, bbox_inches="tight", pad_inches=0.17)
    plt.close()


fig, ax = plt.subplots(figsize=(10, 3.7))
for i, data in enumerate([base, tuned]):
    scores = []
    for group in ("basic", "chain", "boundary"):
        chunk = [r for r in data if r["group"] == group]
        scores.append(100 * sum(r["final_ok"] for r in chunk) / len(chunk))
    bars = ax.barh(
        np.arange(3) + (i - 0.5) * 0.32,
        scores,
        0.29,
        color=["#aaa", "#222"][i],
        label=["Base", "LoRA"][i],
    )
    ax.bar_label(bars, fmt="%.1f%%", padding=6)
ax.set_xlim(0, 118)
ax.set_yticks(range(3), ["Basic", "Multi-tool", "Boundary"])
ax.invert_yaxis()
ax.legend(frameon=False, ncol=2, bbox_to_anchor=(0, 1), loc="lower left")
ax.grid(axis="x", alpha=0.16)
ax.set_axisbelow(True)
save("groups")
fig, axes = plt.subplots(1, 2, figsize=(10, 4.3))
names = ["move", "remind", "basket", "reply", "ignore"]
for ax, data, title in zip(axes, [base, tuned], ["Base", "LoRA"]):
    mat = np.array(
        [
            [
                sum(r["expected"] == x and r["selected"] == y for r in data)
                for y in names
            ]
            for x in names
        ]
    )
    ax.imshow(np.sqrt(mat), vmin=0, vmax=np.sqrt(162), cmap="Greys")
    for i, row in enumerate(mat):
        for j, n in enumerate(row):
            ax.text(
                j,
                i,
                str(n) if n else "·",
                ha="center",
                va="center",
                color="white" if n >= 65 else "#111",
            )
    ax.set_xticks(range(5), names, rotation=25, fontsize=11)
    ax.set_yticks(range(5), names, fontsize=11)
    ax.set_title(title)
    ax.tick_params(length=0)
save("routes")
log = read("training")
fig, (a, b) = plt.subplots(
    1, 2, figsize=(10, 3.7), gridspec_kw={"width_ratios": [1.6, 1]}
)
loss = [x for y in log for x in y["loss"]]
a.plot(range(1, len(loss) + 1), loss, color="#262626", linewidth=2)
a.set_xlabel("Training batch")
a.set_title("Cross-entropy loss")
a.grid(alpha=0.2)
v = b.bar(
    range(1, 4),
    [r["correct"] / r["total"] * 100 for r in log],
    color=["#aaa", "#222", "#aaa"],
    width=0.56,
)
b.bar_label(v, fmt="%.1f%%", padding=4)
b.set_ylim(0, 117)
b.set_xticks([1, 2, 3])
b.set_xlabel("Epoch")
b.set_title("Validation accuracy")
save("loss")
