// The right-click menu for text (round 0.7.7): Cut, Copy, Paste and Select all in a field, Copy for
// selected words on a page, Copy link on a link. It stands in for the system's menu, which the
// window never shows. What it offers is decided by `textActions`, a pure function, so it is tested
// without a window; `textMenu` reads the click and carries the choice out.
import type { MenuItem } from './NavMenu.svelte';
import type { MenuSpec } from './menu.svelte';
import { copyText } from './content/util';

import { textActions, type TextAction } from './textActions';

type Field = HTMLInputElement | HTMLTextAreaElement;
const TEXT_INPUTS = ['text', 'search', 'url', 'tel', 'email', 'password', 'number', ''];
function fieldOf(el: Element | null): Field | null {
  const f = el?.closest<HTMLElement>('input, textarea');
  if (!f) return null;
  if (f instanceof HTMLTextAreaElement) return f;
  return f instanceof HTMLInputElement && TEXT_INPUTS.includes((f.getAttribute('type') ?? '').toLowerCase()) ? f : null;
}
/** A link the person can take with them: web and mail addresses only, never the app's own routes. */
function linkOf(el: Element | null): string {
  const href = el?.closest<HTMLAnchorElement>('a[href]')?.getAttribute('href') ?? '';
  return /^(https?:|mailto:)/i.test(href) ? href : '';
}

/** The menu for a right-click at `target`, or null when there is nothing to offer there. */
export function textMenu(target: EventTarget | null, t: (key: string) => string, failed: (msg: string) => void): Omit<MenuSpec, 'x' | 'y'> | null {
  const el = target instanceof Element ? target : null;
  const field = fieldOf(el);
  const rich = field ? null : el?.closest<HTMLElement>('[contenteditable="true"], [contenteditable=""]') ?? null;
  const sel = window.getSelection();
  const range = !field && sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
  const from = field?.selectionStart ?? 0, to = field?.selectionEnd ?? 0;
  const words = field ? field.value.slice(from, to) : sel?.toString() ?? '';
  const link = linkOf(el);
  const acts = textActions({ editable: !!(field || rich), readOnly: !!field && (field.readOnly || field.disabled), secret: field instanceof HTMLInputElement && field.type === 'password',
    selected: words.length > 0, hasText: field ? field.value.length > 0 : !!rich?.textContent, link });
  if (!acts.length) return null;

  // The menu takes the focus while it is open: put it, and the selection, back before acting.
  const back = () => {
    if (field) { field.focus(); try { field.setSelectionRange(from, to); } catch { /* a number field has no range */ } }
    else { rich?.focus(); if (range && sel) { sel.removeAllRanges(); sel.addRange(range); } }
  };
  const look: Record<TextAction, { label: string; icon: string }> = {
    cut: { label: t('ctx.cut'), icon: 'edit' }, copy: { label: t('ctx.copy'), icon: 'copy' }, paste: { label: t('ctx.paste'), icon: 'download' },
    all: { label: t('ctx.all'), icon: 'check' }, link: { label: t('ctx.copyLink'), icon: 'copy' },
  };
  const items: MenuItem[] = acts.map((a) => ({ id: a, label: look[a].label, icon: look[a].icon, sep: a === 'link' && acts.length > 1 }));
  return { label: t('ctx.textMenu'), items, run: (pick) => {
    void (async () => {
      if (pick === 'link') { if (!(await copyText(link))) failed(t('ctx.copyFailed')); return; }
      if (pick === 'copy' && !field && !rich) { if (!(await copyText(words))) failed(t('ctx.copyFailed')); return; }
      if (pick === 'paste') {
        let text = '';
        try { text = await navigator.clipboard.readText(); } catch { failed(t('ctx.pasteFailed')); return; }
        back();
        if (text) document.execCommand('insertText', false, text);
        return;
      }
      back();
      if (pick === 'all') { if (field) field.select(); else document.execCommand('selectAll'); return; }
      if (!document.execCommand(pick) && pick === 'copy' && !(await copyText(words))) failed(t('ctx.copyFailed'));
    })();
  } };
}
