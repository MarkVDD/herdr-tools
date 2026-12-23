# 🛡️ Confirm Close Tab

A compact, theme-aware confirmation dialog for `Cmd+W` that stops accidental tab closes from killing active coding agent sessions while staying out of the way on plain shell tabs.

![Confirm Close Tab](preview.png)

## 👀 What you see

A 440 px wide centered dialog (`kind: "dialog"`) that auto-sizes to its content on `theme().popover` with 18 px padding and 10 px rounded corners:

- **Header:** bold 15 px title (`Close tab 1?` or `Close tab "<name>"?`) with a 12.5 px muted subtitle (`<space> · <N> terminals end` and `· closes space` when it is the space's last tab).
- **Pane list:** a bordered `theme().background` card (8 px radius, max height 190 px with vertical scrollbar) listing every pane in the tab as 36 px rows separated by 1 px `theme().border` dividers. Each row shows the pane's program icon (`svg` when tinted, `image` otherwise, or `>_` fallback), semibold name, `~`-shortened working directory, and live agent status badge (a 12 px spinning `mods/workspace-chrome/spinner.svg` for `working`, or a 7 px status dot + capitalized label for `blocked`, `done`, `idle`).
- **Footer:** right-aligned 32 px action buttons with bordered keycap hints: `Cancel [esc]`, `Close pane [p]` (shown only when the tab has more than one pane and a focused pane exists), and a danger-tinted `Stop and close [↵]` styled from `theme().ansi1` (12% hex alpha fill, 47% border, solid foreground).

## ⚡ How it behaves

- Pressing `Cmd+W` runs `mod.open:confirm-close-tab`.
- **Smart skip:** on open (`init`), the mod inspects all panes in the focused tab. If none is an agent (`pane.program?.agent || pane.status != null || pane.app != null`), it skips the dialog completely (`closeOverlay` + `run("tab.close", { id })`). Plain shell tabs close instantly; if it is the last tab in a space, Herdr's own space-close prompt still protects the space.
- **When agents are present:** the dialog opens and takes keyboard focus.
  - `Esc`, clicking outside the dialog, or pressing `Cmd+W` again cancels and closes the dialog.
  - `P` (or clicking **Close pane**) closes only the focused pane (`pane.close { pane }`) — handy when `Cmd+W` was pressed instead of `Cmd+Shift+W`.
  - `Enter` (or clicking **Stop and close**) closes the tab with `tab.close { id, confirmed: true }` so last-tab spaces do not prompt twice.

## 🧩 Built from

- `mods/confirm-close-tab/mod.json`: `{ "place": "none", "title": "Confirm Close Tab", "overlay": { "kind": "dialog", "width": 440 } }`.
- `mods/confirm-close-tab/main.js`: single `View` class (`ConfirmCloseTab`) using `gpui-kit` (`View`, `div`, `svg`, `image`), `gpui-base` (`v_flex`, `h_flex`), and `herdr` (`run`, `props`, `closeOverlay`, `theme`, `focused`, `spaces`, `panes`, `home`, `checking`).
- `keys.json`: binds `global` `"cmd-w"` to `"mod.open:confirm-close-tab"`.
- Uses Herdr's bundled `mods/workspace-chrome/spinner.svg` for `working` agents.

## ⚠️ Watch out

- Guard the auto-close skip with `if (!checking())` in `init()`, otherwise `herdr-app check` will trigger host close calls during validation.
- Capture `{ space, tab, pane }` from `focused()` in `init()` so actions always target the tab that was focused when `Cmd+W` was pressed.
- `confirm-close-tab` replaces `"cmd-w"` in `global` (`keys.json`); merge it into your existing `keys.json` rather than overwriting the file.

## ✅ Done when

- `herdr-app check ~/.config/herdr-app/mods/confirm-close-tab` exits 0.
- Pressing `Cmd+W` on a tab containing only plain shells closes the tab immediately without showing a dialog.
- Pressing `Cmd+W` on a tab with one or more running agents opens the dialog listing each pane and its live status.
- Pressing `Esc` or `Cmd+W` again dismisses the dialog without closing anything; `P` closes only the focused pane in a split tab; `Enter` closes the entire tab.
