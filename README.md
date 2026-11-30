# opencode-memory-keeper

An [OpenCode](https://opencode.ai) plugin that enforces **file-based memory discipline** for coding agents.

Agents work better when they keep an external memory: a task index, per-task detail files, and a checkpoint they can resume from. The hard part is not the files — it is making the agent *keep them updated* without being reminded manually. This plugin injects a short, mandatory reminder into every agent-loop request, so the discipline holds across sessions and tasks.

## What it does

On every agent-loop model request (via the `context` session hook), the plugin appends a compact system reminder (~60 tokens):

1. When a task status changes, update `work.md` with a **targeted edit** (never rewrite the whole file).
2. For multi-step tasks or research: before finishing the answer, update the **Checkpoint** section — last confirmed fact, current step, next step.
3. A new recurring environment gotcha goes to your long-term gotchas file (for example `env/cases.md`). No secrets, no personal data.

That is all. No tools, no storage, no network calls.

## Install

### From npm

Add to your `opencode.json(c)`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    {
      "package": "opencode-memory-keeper",
      "options": {}
    }
  ]
}
```

Pin a version for reproducibility with the `"package": "opencode-memory-keeper@1.0.0"` form.

### From a local directory

Clone this repository anywhere and point `plugins` at the folder:

```jsonc
{
  "plugins": [
    "C:/path/to/opencode-memory-keeper"
  ]
}
```

> **Note:** OpenCode auto-loads plugins from the project's `.opencode/plugins/` directory and from the global `~/.config/opencode/plugins/` directory **without** any config entry. If you place the plugin there, do **not** also list it under `plugins` — you will get a `Duplicate plugin ID` error.

### Options

| Option | Type | Default | Meaning |
|---|---|---|---|
| `file` | string | `"work.md"` | Which memory pointer file the agent should keep updated. |
| `rules` | string[] | built-in English rules | Replace the reminder rules with your own (any language). Non-string/empty entries are ignored; an empty array disables the extra rules. |

Example with custom rules in Russian:

```jsonc
{
  "plugins": [
    {
      "package": "opencode-memory-keeper",
      "options": {
        "file": "work.md",
        "rules": [
          "Многошаговое исследование: перед завершением ответа обнови раздел «Чекпоинт» в work.md: последний подтверждённый факт, текущий шаг, следующий шаг.",
          "Новая повторяемая грабль окружения — в env/cases.md. Без секретов и персональных данных."
        ]
      }
    }
  ]
}
```

## Pairing advice

The reminder works best together with a memory layout such as:

- `work.md` — a short task index (one line per task, ≤ 50–60 lines), connected via `instructions`;
- detail files (`work/<task>.md`) — read on demand;
- a gotchas file for recurring environment lessons;
- a `Checkpoint` section for resuming research without re-reading everything.

Keep the index small and update it with targeted edits — that is what keeps the token cost near zero.

## License

MIT
