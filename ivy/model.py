import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel, LoraConfig, get_peft_model


class Policy:
    def __init__(self, base, adapter=None):
        self.tok = AutoTokenizer.from_pretrained(base, padding_side="left")
        self.model = AutoModelForCausalLM.from_pretrained(
            base, dtype=torch.bfloat16
        ).to("cuda")
        if adapter:
            self.model = PeftModel.from_pretrained(self.model, adapter)
        self.model.eval()
        self.labels = [
            self.tok.encode(chr(65 + i), add_special_tokens=False)[0] for i in range(26)
        ]

    def logits(self, prompts):
        texts = [
            self.tok.apply_chat_template(
                [{"role": "user", "content": p}],
                tokenize=False,
                add_generation_prompt=True,
                enable_thinking=False,
            )
            for p in prompts
        ]
        inp = self.tok(
            texts, return_tensors="pt", padding=True, add_special_tokens=False
        ).to("cuda")
        pos = (inp.attention_mask.cumsum(-1) - 1).clamp_min(0)
        return (
            self.model(**inp, position_ids=pos, logits_to_keep=1, use_cache=False)
            .logits[:, -1, :]
            .float()
        )

    @torch.inference_mode()
    def __call__(self, prompts, sizes):
        scores = self.logits(prompts)[:, self.labels].cpu()
        return [int(row[:k].argmax()) for row, k in zip(scores, sizes)]

    def fit(self, rows, valid, path, epochs=3):
        import random
        from pathlib import Path
        import json

        path = Path(path)
        self.model = get_peft_model(
            self.model,
            LoraConfig(
                r=8,
                lora_alpha=16,
                target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
                task_type="CAUSAL_LM",
            ),
        )
        opt = torch.optim.AdamW(
            [p for p in self.model.parameters() if p.requires_grad], lr=0.00015
        )
        best = -1
        for epoch in range(epochs):
            random.Random(epoch).shuffle(rows)
            self.model.train()
            losses = []
            for i in range(0, len(rows), 12):
                b = rows[i : i + 12]
                y = torch.tensor([self.labels[x["choice"]] for x in b], device="cuda")
                opt.zero_grad()
                loss = torch.nn.functional.cross_entropy(
                    self.logits([x["prompt"] for x in b]), y
                )
                loss.backward()
                torch.nn.utils.clip_grad_norm_(self.model.parameters(), 1.0)
                opt.step()
                losses.append(round(loss.item(), 5))
            self.model.eval()
            good = 0
            for i in range(0, len(valid), 16):
                b = valid[i : i + 16]
                pred = self([x["prompt"] for x in b], [x["size"] for x in b])
                good += sum(j == x["choice"] for j, x in zip(pred, b))
            log = dict(epoch=epoch + 1, loss=losses, correct=good, total=len(valid))
            print(
                "epoch",
                epoch + 1,
                sum(losses) / len(losses),
                good,
                len(valid),
                flush=True,
            )
            with (path / "training.jsonl").open("a") as f:
                print(json.dumps(log), file=f)
            if good > best:
                best = good
                self.model.save_pretrained(path / "adapter")
