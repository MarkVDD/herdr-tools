# 🤝 Agents Handoff

An Agents sidebar mod that adds a one-click handoff button next to Pin on every agent row: it asks the current agent to write a structured handoff document, waits for it to finish, and boots a fresh OpenCode session in a new tab to pick up right where it left off.

![Agents Handoff](preview.png)

## 👀 What you see

Herdr's standard Agents sidebar (`priority` or `grouped` sort, collapsible groups, pinned section, live sub-agent trees, rail mode below 160 px) with one addition on each expanded agent row:

- **Handoff button:** appears on row hover immediately to the left of the Pin button as a 13 px Lucide-style exit-arrow icon (`mods/agents-handoff/handoff.svg`) with tooltip `Handoff to new OpenCode session`.
- **In-progress state:** while a handoff is running for that agent, the button stays visible even without hover, turns `theme().working`, and swaps its icon for a spinning 13 px `mods/workspace-chrome/spinner.svg` with tooltip `Handing off…`.

## ⚡ How it behaves

- Clicking the handoff button on an **idle** or **done** agent row:
  1. Resolves the agent's live `cwd` and `machine` from `panes()` / `spaces()`.
  2. Resolves a canonical temp directory (`$TMPDIR/opencode` via `pwd -P`) on that machine and builds a unique target path `handoff-<address>-<YYYYMMDD-HHMMSS>.md`.
  3. Sends a handoff prompt to the source agent via `exec("hc", ["send", "--wait", "--timeout", "180", address, prompt], { timeout: 210000 })`, instructing it to load the `handoff` skill if available and write the summary to that path.
  4. Verifies the file exists and is non-empty via `readTextFile`; if the agent chose its own `handoff-*.md` filename in `$TMPDIR/opencode`, falls back to the newest `handoff-*.md` modified after the handoff began.
  5. Resolves OpenCode's launch command via `knownAgents({ on: machine })` (defaulting to `["opencode"]`) and runs `tab.new` in the same space and working directory with `argv: [...opencodeArgv, "--prompt", task]` so the fresh OpenCode session opens focused and immediately reads the handoff file.
- Clicking while the agent is **working** or **blocked** does not interrupt it; a warning toast explains why.
- Duplicate clicks while a handoff is already in progress for that agent are ignored.
- Toast notifications report start (`info`), completion (`success`), and any error (`error`).

## 🧩 Built from

- Cloned from Herdr's shipped `agents` mod so updates never overwrite it.
- `mods/agents-handoff/mod.json`: `{ "place": "none" }`.
- `mods/agents-handoff/handoff.svg`: 24×24 stroke SVG matching `mods/workspace-chrome/pin.svg` (`stroke-width="2"`).
- `mods/agents-handoff/main.js`: extends `View` using `gpui-kit` (`View`, `div`, `image`, `svg`), `gpui-base` (`v_flex`, `h_flex`), and `herdr` (`agents`, `terminals`, `panes`, `focused`, `spaces`, `run`, `theme`, `shared`, `setShared`, `setAgentOrder`, `openOverlay`, `closeOverlay`, `props`, `window`, `layout`, `exec`, `readTextFile`, `notify`, `knownAgents`, `home`).
- Layout placement: in your personal layout (clone a shipped layout first with `herdr-app do layout.clone`), set the `agents` block's `content.mod` to `"agents-handoff"`.

## ⚠️ Watch out

- Pass the initial prompt to OpenCode via `argv: [...opencodeArgv, "--prompt", task]`, **not** `tab.new`'s `task` field — `tab.new`'s `task` is appended as a positional CLI argument, which OpenCode treats as a directory or subcommand.
- Use `exec("hc", ["send", "--wait", ...], { timeout: 210000 })` rather than `hc(...)` so long handoff turns do not hit the default 30 s timeout.
- Requires `hc` (herdr-core) and `opencode` on `PATH` (or configured in `programs.json`).

## ✅ Done when

- `herdr-app check ~/.config/herdr-app/mods/agents-handoff` exits 0.
- Pointing a personal layout's `agents` block to `"agents-handoff"` renders the Agents sidebar with zero errors in `herdr-app status`.
- Hovering an agent row shows the handoff icon next to Pin with tooltip `Handoff to new OpenCode session`.
- Clicking it on an idle/done agent writes a `handoff-*.md` file in `$TMPDIR/opencode` and opens a new focused OpenCode tab in the same space and folder that reads and continues from that handoff.
