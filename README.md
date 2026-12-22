# Ivy

**A personal agent for everyday plans.** Mia suggests dinner at seven. A climbing class ends at 7:30. With half an hour to get there, Ivy proposes eight and leaves the reply for you to review.

[Watch the 85-second film](https://github.com/linnene/Ivy/raw/main/assets/Ivy-85s.mp4) · [中文说明](README.zh-CN.md) · [How the agent works](#how-it-works)

![Desktop simulation showing a dinner invitation and a scheduling suggestion](assets/preview.jpg)

## Try it in a minute

Download this repository, then open [web/index.html](web/index.html) in a browser. No build, network connection or account sign-in is needed. Select **Watch 85s** for the feature tour, or explore the sample day yourself. The film combines an original instrumental score and action sounds without narration. Choose Mute for a silent presentation. Peak is a fictional calendar source. The browser uses a sample booking and a selectable travel buffer. Select Ivy in the Dock to open the workspace. In **Today → Dinner with Mia → Details**, change the travel time to see the proposal and unsaved reply recalculate. Saving a draft sends nothing. Fictional WeChat, QQ and Mail windows show the incoming messages, while Ivy's glass panels show the resulting actions.

- On the desktop, drag title bars, switch apps in the Dock, and use the red, yellow and green controls to close, minimize and zoom. The leaf menu opens Ivy. **Demo → Reset desktop** resets sample state.
- In the WeChat preview, choose **填入回复草稿** to edit the proposed reply. Try the family conversation to see a grocery list instead. In QQ simulate a submission receipt to clear the reminder.
- Open **Daybook** to simulate traffic, mark a meeting task as done, compare a receipt to a payment or simulate a successful photo submission. The submission clears the matching reminder. These examples use local browser data only.
- Open **Flight to Sapporo** and undo the change.
- Disable WeChat in **Sources** to see which records depend on it.
- Go to **Review**, edit the reply and save the draft. Approving the shopping list records a local decision only.

The web app is a self-contained simulation. The Python agent runs separately. Both use fictional data. The named apps illustrate sources that a future connector could support. This repository does not access live accounts, send messages, charge a card or modify a system calendar.

## Connect an unfamiliar app

Open **＋ 新应用** in the simulated menu bar and select **允许 Ivy 读取状态**. Watch a source change on the left while Ivy records transitions and sets a local notification trigger on the right. Try **自定义应用** with a new name and a short sequence like “制作中，质检中，可领取”. Change the trigger, pause it or revoke access.

[The browser observer](web/adapter.js) is scoped to the granted sample element. It recognizes an active step, a selection or a progress control. It chooses a unique readiness state using a small vocabulary, or uses the progress maximum. It asks for a choice when intent is ambiguous. An initial value is a baseline, repeated samples do not fire again, and revocation disconnects the observer. The simulator supplies examples. The observer does not look up app names. Real host-wide observation across arbitrary apps remains a design goal.

## Run the agent

From the repository root with Python 3.10 or newer, run

```sh
python -m ivy
python -m unittest discover -s tests -v
```

The default run uses the standard library and deterministic rules. It prints the proposed action, executed tools and resulting local state. The tests cover changes of plan, conflicting events, unfamiliar fields, revoked access, deduplication and approvals.

### A persistent sandbox

Create a fresh folder called `sandbox` and put this example in `sandbox/inbox.json`.

```json
{
  "grants": ["WeChat"],
  "auto_move": true,
  "calendar": {"Dinner": {"start": "2027-05-14T18:00", "minutes": 60}},
  "events": [
    {"id":"dinner-1","source":"WeChat","record":{"message":"聚餐改到19:00。"},
     "date":"2027-05-14","target":"Dinner","trusted":true,"lead":30}
  ]
}
```

```sh
python -m ivy --inbox sandbox
python -m ivy --inbox sandbox --watch
```

The first command writes a SQLite ledger next to the inbox. Watch mode polls every ten seconds until interrupted. Add events with unique IDs to simulate incoming notifications. Calendar initialization happens once per ledger. Use a fresh directory for a clean session. Use only trusted synthetic envelopes. The connector supplies the date, event association and trust flags. Processing uses local wall time, explicit 24-hour clock values and same-day events. Console output and the ledger may contain message text. Keep them private.

## How it works

```mermaid
flowchart LR
    A[Approved events] --> B[Field selection]
    B --> C[Intent router]
    C --> D{Policy and calendar}
    D -->|Trusted and free| E[Local calendar]
    E --> F[Reminder and recheck]
    D -->|Draft or conflict| G[Review queue]
    F --> H[(SQLite)]
    G --> H
    H -->|Due| D
```

| Module | Responsibility |
| --- | --- |
| [Core](ivy/core.py) | Source checks, adaptive field selection, eleven tools and action policies |
| [Runtime](ivy/__main__.py) | Inbox, persistent local state and one-shot reminders |
| [Model](ivy/model.py) | Optional letter-constrained routing with Qwen and LoRA |
| [Study](ivy/study.py) | Synthetic datasets, corrected trajectories, training and paired evaluation |
| [Web](web/) | Local interactive UI and a deterministic motion timeline |
| [Studio](studio/) | Browser capture, video rendering and study charts |

The separate Python inbox reader matches known body fields, then looks for one uniquely actionable text field. It caches the mapping per source and schema. The router selects a workflow. Code validates exact times, event existence, trust and conflicts. Payment and sending tools are intentionally absent. A model choice can never issue an external action.

## Model study

Use a separate Python environment with a BF16-capable CUDA device and a local copy of [Qwen3-0.6B](https://huggingface.co/Qwen/Qwen3-0.6B). Model weights and generated datasets are not included. Set the paths to match your environment.

```sh
python -m pip install -r requirements.txt
python -m ivy.study /path/to/Qwen3-0.6B runs/example
python -m ivy.study /path/to/Qwen3-0.6B runs/example --replay 4
python -m ivy --model /path/to/Qwen3-0.6B --adapter runs/example/adapter
```

The study uses 240 training examples, 48 validation examples and 324 held-out synthetic examples. It scores the selected route and exact tool trace separately from the final answer and state. The optional model chooses **one of five workflows**. Each workflow uses deterministic tools. The study bypasses the runtime's additional time-phrase override to isolate routing performance.

In one run, the base model chose *ignore* on every example (27/324 correct). LoRA reached 320/324 on both measures. A simple keyword router also matched all 324 intent labels. The templates are narrow and overlap in phrasing across splits. These figures do not establish an advantage over rules or accuracy on private conversations.

## Rebuild the film

Install Playwright for Python, its Chromium browser, and FFmpeg with libx264, AAC and libmp3lame. From the project root run

```sh
python -m pip install playwright numpy scipy
python -m playwright install chromium
python studio/demo.py
python studio/render.py
```

Set `IVY_BROWSER` to a Chromium executable if needed. Set `IVY_WORKERS` to control parallelism. The renderer samples the browser at 30 frames per second for 85 seconds. Use a CJK font such as Noto Sans CJK SC for the chapter headings. The renderer generates the instrumental score and original effects with NumPy and SciPy and exports an MP4 with stereo AAC. The desktop windows use original HTML, CSS and fictional messages. To draw study charts, install Matplotlib and NumPy and run `python studio/charts.py runs/example`.

All marks belong to their respective owners. Ivy is an independent prototype.
