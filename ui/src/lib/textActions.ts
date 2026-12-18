// Which actions the right-click text menu offers (lib/textMenu.ts reads the click and runs them).
// Kept apart from the window so it is tested without one.
export type TextFacts = { editable: boolean; readOnly: boolean; secret: boolean; selected: boolean; hasText: boolean; link: string };
export type TextAction = 'cut' | 'copy' | 'paste' | 'all' | 'link';

/** Which actions fit what was clicked. A password field offers no Cut or Copy. */
export function textActions(f: TextFacts): TextAction[] {
  const out: TextAction[] = [];
  const write = f.editable && !f.readOnly;
  if (write && f.selected && !f.secret) out.push('cut');
  if (f.selected && !f.secret) out.push('copy');
  if (write) out.push('paste');
  if ((f.editable && f.hasText) || (!f.editable && f.selected)) out.push('all');
  if (f.link) out.push('link');
  return out;
}
