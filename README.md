# 🛠️ herdr-tools

**Guard your tabs and relay your agents in [Herdr](https://herdr.dev).**

A small collection of focused, native GPUI mods for the Herdr desktop app: stop accidental `Cmd+W` tab wipes when you meant `Cmd+Shift+W`, and hand off heavy agent sessions into fresh OpenCode tabs with one click.

![herdr-tools Herdr mods showcase](preview.png)

## 📦 Mods

| Mod | What it does | Folder |
|---|---|---|
| 🛡️ [**Confirm Close Tab**](mods/confirm-close-tab/RECIPE.md) | Prompts before `Cmd+W` closes a tab with running agents — skips plain shell tabs, and offers one-key `P` to close just the focused pane instead. | [`mods/confirm-close-tab`](mods/confirm-close-tab) |
| 🤝 [**Agents Handoff**](mods/agents-handoff/RECIPE.md) | Adds a handoff button next to Pin in the Agents sidebar: asks the agent to write a handoff doc, waits for completion, and boots a fresh OpenCode tab with it. | [`mods/agents-handoff`](mods/agents-handoff) |

## ✨ The tour

### 🛡️ Confirm Close Tab

Accidentally hitting `Cmd+W` when you meant `Cmd+Shift+W` kills every split pane and coding agent in the tab. **Confirm Close Tab** intercepts `Cmd+W` with a compact, auto-sized card showing every pane, its folder, and its live agent status — and gets completely out of the way when a tab only has plain shells.

![Confirm Close Tab](mods/confirm-close-tab/preview.png)

- **Smart skip:** tabs with no active agents close immediately with zero prompt.
- **One-key rescue:** press `P` to close only the focused pane when you meant `Cmd+Shift+W`.
- **Keyboard-first:** `Esc` (or `Cmd+W` again) cancels, `Enter` confirms (`tab.close` with `confirmed: true`).

Read the full spec in [`mods/confirm-close-tab/RECIPE.md`](mods/confirm-close-tab/RECIPE.md).

### 🤝 Agents Handoff

When an agent's context window gets large or expensive, hover its row in the **Agents** sidebar and click the handoff icon next to Pin. Herdr asks the agent to write a concise handoff document into `$TMPDIR/opencode`, waits for the turn to finish via `hc send --wait`, and launches a fresh OpenCode session in a new tab in the same space and folder to continue seamlessly.

![Agents Handoff](mods/agents-handoff/preview.png)

- **Non-destructive:** refuses to interrupt `working` or `blocked` agents.
- **Live feedback:** spins inline on the agent row while the handoff is being written and posts toasts on start, success, or failure.
- **Same context:** opens in the source agent's space and live working directory.

Read the full spec in [`mods/agents-handoff/RECIPE.md`](mods/agents-handoff/RECIPE.md).

## 🚀 Install

Copy whichever mod(s) you want into your Herdr home (`~/.config/herdr-app`):

### Confirm Close Tab

```sh
cp -R mods/confirm-close-tab/mods/confirm-close-tab ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/confirm-close-tab
```

Then merge [`mods/confirm-close-tab/keys.json`](mods/confirm-close-tab/keys.json) into `~/.config/herdr-app/keys.json` under `"global"`:

```json
"cmd-w": "mod.open:confirm-close-tab"
```

### Agents Handoff

```sh
cp -R mods/agents-handoff/mods/agents-handoff ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/agents-handoff
```

Clone a shipped layout first if you haven't already (`herdr-app do layout.clone '{"name":"main","as":"my-layout"}'`), then set the `agents` block in `~/.config/herdr-app/layouts/<your-layout>.json` to:

```json
"content": { "mod": "agents-handoff" }
```

## License

[MIT](LICENSE)
