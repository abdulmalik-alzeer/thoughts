// Which actions the right-click menu of a chat holds (views/chat/chatMenu.ts draws and runs them).
// Kept apart from the window so it is tested without one.
export type ListedChat = { id: string; title: string; kind: string; pinned?: boolean; archived?: boolean; running?: boolean; messageCount?: number };
export type ChatAction = 'open' | 'window' | 'rename' | 'pin' | 'archive' | 'save' | 'copy' | 'delete';

/** What the menu of `c` holds, in order. Only an ordinary chat is pinned or renamed; a chat that is
 *  still being answered is not deleted from here; a second window is offered where the app has them. */
export function chatActions(c: ListedChat, windows: boolean): ChatAction[] {
  const out: ChatAction[] = ['open'];
  if (windows) out.push('window');
  if (c.kind === 'chat') out.push('rename');
  if (c.kind === 'chat' && !c.archived) out.push('pin');
  out.push('archive', 'save', 'copy');
  if (!c.running) out.push('delete');
  return out;
}
