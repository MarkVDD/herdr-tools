// Confirmation dialog for Cmd+W so accidental tab closes don't kill all panes/agents.
// Enter confirms closing the tab, P closes just the focused pane (when split), Esc cancels.

import { View, div, svg, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { run, props, closeOverlay, theme, focused, spaces, panes, home, checking } from "herdr";

function shortPath(cwd, homeDir) {
  if (!cwd) return "";
  if (homeDir && (cwd === homeDir || cwd.startsWith(homeDir + "/"))) {
    return "~" + cwd.slice(homeDir.length);
  }
  return cwd;
}

function withAlpha(hex, alphaHex, fallback) {
  if (typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex)) return hex + alphaHex;
  return fallback;
}

function statusBadge(status, t) {
  if (!status) return null;
  const label = status[0].toUpperCase() + status.slice(1);
  const color = t[status] ?? t.muted;
  const icon =
    status === "working"
      ? svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(color).spin(900)
      : div().w(7).h(7).rounded_full().flex_none().bg(color);
  return h_flex()
    .items_center()
    .gap(5)
    .flex_none()
    .child(icon)
    .child(div().text_size(12).font_medium().text_color(color).child(label));
}

function paneIcon(pane, t) {
  const p = pane.program;
  if (p?.icon) {
    return p.tint
      ? svg(p.icon).size(14).flex_none().text_color(p.color || t.muted)
      : image(p.icon).w(14).h(14).flex_none();
  }
  return div().w(14).text_size(11).text_color(t.muted).flex_none().child(">_");
}

export default class ConfirmCloseTab extends View {
  init(p, cx) {
    this.handle = cx.focus_handle();
    this.skipped = false;
    const f = focused();
    this.target = f ? { space: f.space, tab: f.tab, pane: f.pane } : null;

    if (!checking()) {
      const ctx = this.context();
      const hasAgent = !!ctx && ctx.tabPanes.some((pane) => pane.program?.agent || pane.status != null || pane.app != null);
      if (ctx && !hasAgent) {
        this.skipped = true;
        closeOverlay(p?.overlay ?? props()?.overlay);
        run("tab.close", { id: ctx.tab.id });
        return;
      }
    }

    this.handle.focus();
  }

  context() {
    const f = this.target ?? focused();
    if (!f?.tab) return null;
    const space = spaces().find((s) => s.id === f.space) ?? null;
    const tab = space?.tabs.find((t) => t.id === f.tab) ?? null;
    if (!tab) return null;
    const tabPanes = panes().filter((p) => p.tab === tab.id);
    const pane = f.pane && tabPanes.some((p) => p.pane === f.pane) ? f.pane : null;
    return {
      space,
      tab,
      pane,
      tabPanes,
      isLastTab: (space?.tabs.length ?? 0) <= 1,
    };
  }

  cancel() {
    closeOverlay(props().overlay);
  }

  closeTab(ctx) {
    this.cancel();
    if (ctx) run("tab.close", { id: ctx.tab.id, confirmed: true });
  }

  closePane(ctx) {
    if (!ctx?.pane) return;
    this.cancel();
    run("pane.close", { pane: ctx.pane });
  }

  render() {
    if (this.skipped) return div();
    const t = theme();
    const h = home();
    const ctx = this.context();
    const canClosePane = !!ctx && ctx.tabPanes.length > 1 && !!ctx.pane;

    const title = !ctx
      ? "No active tab"
      : `Close tab ${ctx.tab.named ? `"${ctx.tab.name}"` : ctx.tab.name}?`;

    const termCount = ctx ? ctx.tabPanes.filter((p) => p.terminal).length : 0;
    const countLabel =
      termCount > 0
        ? `${termCount} ${termCount === 1 ? "terminal ends" : "terminals end"}`
        : ctx
          ? `${ctx.tabPanes.length} ${ctx.tabPanes.length === 1 ? "pane" : "panes"}`
          : "";

    const subtitle = !ctx
      ? "There is no active tab to close."
      : [ctx.space?.name, countLabel, ctx.isLastTab ? "closes space" : null].filter(Boolean).join(" · ");

    const danger = t.ansi1 || t.blocked;
    const dangerBg = withAlpha(danger, "20", t.raised);
    const dangerBorder = withAlpha(danger, "78", danger);
    const dangerKeyBorder = withAlpha(danger, "55", danger);

    const kbd = (text, color, border) =>
      div()
        .px(5)
        .py(1)
        .rounded(4)
        .border_1()
        .border_color(border)
        .text_size(11)
        .text_color(color)
        .child(text);

    const button = (id, label, keyText, { bg, fg, border, keyColor, keyBorder }, onClick) =>
      h_flex()
        .id(id)
        .h(32)
        .px(12)
        .gap(8)
        .items_center()
        .rounded(8)
        .border_1()
        .border_color(border)
        .bg(bg)
        .text_size(12.5)
        .font_medium()
        .text_color(fg)
        .cursor_pointer()
        .hover((s) => s.opacity(0.88))
        .on_click(onClick)
        .child(label)
        .child(kbd(keyText, keyColor, keyBorder));

    const secondaryStyle = {
      bg: t.raised,
      fg: t.foreground,
      border: t.input,
      keyColor: t.muted,
      keyBorder: t.border,
    };

    const dangerStyle = {
      bg: dangerBg,
      fg: danger,
      border: dangerBorder,
      keyColor: danger,
      keyBorder: dangerKeyBorder,
    };

    return v_flex()
      .id("confirm-close-tab")
      .track_focus(this.handle)
      .on_key_down((e, cx) => {
        if (e.key === "escape") this.cancel();
        else if (e.key === "enter" && ctx) this.closeTab(ctx);
        else if (e.key === "p" && canClosePane && !e.modifiers?.platform && !e.modifiers?.control && !e.modifiers?.alt) {
          this.closePane(ctx);
        } else return;
        cx.stop_propagation();
      })
      .w_full()
      .p(18)
      .gap(14)
      .rounded(10)
      .bg(t.popover)
      .text_size(13)
      .child(
        v_flex()
          .gap(4)
          .child(div().truncate().text_size(15).font_semibold().text_color(t.foreground).child(title))
          .child(div().truncate().text_size(12.5).text_color(t.muted).child(subtitle)),
      )
      .when(!!ctx && ctx.tabPanes.length > 0, (el) =>
        el.child(
          v_flex()
            .id("pane-list")
            .max_h(190)
            .overflow_y_scrollbar()
            .rounded(8)
            .border_1()
            .border_color(t.border)
            .bg(t.background)
            .children(
              ctx.tabPanes.map((pane, idx) => {
                const name = pane.name || pane.program?.name || pane.title || "terminal";
                const cwd = shortPath(pane.cwd, h);
                const badge = statusBadge(pane.status, t);
                return h_flex()
                  .id(`pane-row-${idx}`)
                  .h(36)
                  .px(11)
                  .gap(8)
                  .items_center()
                  .when(idx > 0, (r) => r.border_t_1().border_color(t.border))
                  .child(paneIcon(pane, t))
                  .child(div().font_semibold().text_size(12.5).text_color(t.foreground).flex_none().child(name))
                  .when(!!cwd, (r) => r.child(div().flex_1().truncate().text_size(12).text_color(t.dim).child(cwd)))
                  .when(!cwd, (r) => r.child(div().flex_1()))
                  .when(!!badge, (r) => r.child(badge));
              }),
            ),
        ),
      )
      .child(
        h_flex()
          .justify_end()
          .gap(8)
          .child(button("no", "Cancel", "esc", secondaryStyle, () => this.cancel()))
          .when(canClosePane, (el) =>
            el.child(button("pane", "Close pane", "p", secondaryStyle, () => this.closePane(ctx))),
          )
          .when(!!ctx, (el) =>
            el.child(button("yes", "Stop and close", "↵", dangerStyle, () => this.closeTab(ctx))),
          ),
      );
  }
}
