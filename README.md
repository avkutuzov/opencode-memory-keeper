# opencode-memory-keeper

An [OpenCode](https://opencode.ai) plugin that enforces **file-based memory discipline** for coding agents: a tiny task index, checkpoints for interrupted research, and a long-term gotchas file — kept up to date automatically, without MCP servers or extra tool schemas.

## The problems it solves

1. **Agents start every session from scratch.** Without external memory, the model re-reads the project, old chats and files just to figure out where things left off — the most expensive tokens there are.
2. **Rules written in file headers stop being followed.** The model honors them while it remembers them; deep into a long session it forgets. Discipline needs a reminder injected on *every* request, not a note somewhere.
3. **Interrupted research loops or restarts.** Without a checkpoint (last confirmed fact → current step → next step), a session cut short by limits or errors means walking in circles or starting over.
4. **Full-file rewrites of memory burn context.** Schemes that rewrite the whole state file on every change (Memory Bank-style) cost far more than targeted edits.
5. **Environment gotchas are rediscovered per project.** A place to accumulate them — and a rule to actually write there — saves debugging the same thing twice.
6. **MCP-based memory adds constant overhead.** Tool schemas and servers ride along in every request. This plugin is one hook and ~60 tokens.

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

Pin a version for reproducibility with the `"package": "opencode-memory-keeper@1.0.1"` form.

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

**Cross-project memory:** connect a global pointer file and a global gotchas file via `instructions` in your user-level `opencode.json`. They become visible in every project, and this plugin keeps them maintained instead of silently rotting.

## License

MIT
