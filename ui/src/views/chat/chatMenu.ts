// The right-click menu of a chat (round 0.7.7), the same wherever a chat is listed: the sidebar and
// the Chats page. Everything the chat's own page offers in its header is here, so nothing needs the
// chat opened first: open, rename, pin, archive, save as a file, copy to share, delete.
import type { MenuItem } from '../../lib/NavMenu.svelte';
import { openMenu } from '../../lib/menu.svelte';
import { api, del, patch, ApiError } from '../../lib/api';
import { app, go, refreshChats, toast } from '../../lib/store.svelte';
import { failed } from '../../lib/errors';
import { t, fmtDate } from '../../lib/i18n';
import { promptDialog } from '../../lib/dialog.svelte';
import { saveFile } from '../../lib/download';
import { copyText } from '../../lib/content/util';
import { canOpenWindows } from '../../lib/windows';
import { openWindow } from '../../lib/openWindow';
import { chatMarkdown, exportName } from './exportChat';
import { confirmDeleteChat } from './deleteChat';

import { chatActions, type ChatAction, type ListedChat } from './chatActions';

async function text(id: string): Promise<{ title: string; body: string }> {
  const chat = await api(`/chats/${id}`);
  return { title: chat.title, body: chatMarkdown(chat, { t, date: (d) => fmtDate(d, { dateStyle: 'long', timeStyle: 'short' }) }) };
}

async function run(c: ListedChat, pick: ChatAction) {
  const id = c.id;
  try {
    if (pick === 'open') await go({ kind: 'chat', id });
    else if (pick === 'window') await openWindow({ kind: 'chat', id });
    else if (pick === 'rename') {
      const title = (await promptDialog({ title: t('chat.renameTitle'), value: c.title, placeholder: t('chat.renamePlaceholder'), confirmLabel: t('save') }))?.trim();
      if (!title || title === c.title) return;
      await patch(`/chats/${id}`, { title });
      await refreshChats();
    } else if (pick === 'pin' || pick === 'archive') {
      const key = pick === 'pin' ? 'pinned' : 'archived';
      const v = await patch(`/chats/${id}`, { [key]: !c[key] });
      await refreshChats();
      if (key === 'archived' && v.archived) {
        toast(t('chatb.archivedToast'));
        if (app.view.kind === 'chat' && app.view.id === id) await go({ kind: 'chats' });
      }
    } else if (pick === 'save') {
      const { title, body } = await text(id);
      const r = await saveFile(exportName(title) + '.md', body, 'text/markdown');
      if (r === 'saved') toast(t('chatc.export.saved'), { kind: 'success' });
      else if (r === 'unsupported') toast(t((await copyText(body)) ? 'chatc.export.copied' : 'chat.copyFailed'));
    } else if (pick === 'copy') {
      const ok = await copyText((await text(id)).body);
      toast(t(ok ? 'chatc.export.copied' : 'chat.copyFailed'), { kind: ok ? 'info' : 'error' });
    } else if (pick === 'delete') {
      if (!(await confirmDeleteChat(c, id))) return;
      // A chat that is already gone (deleted in another window) counts as deleted.
      await del(`/chats/${id}`).catch((e) => { if (!(e instanceof ApiError && e.status === 404)) throw e; });
      try { localStorage.removeItem(`thoughts.chatdraft:${id}`); } catch { /* ignore */ }
      await refreshChats().catch(() => {});
      if (app.view.kind === 'chat' && app.view.id === id) await go({ kind: 'chats' });
    }
  } catch (e) {
    failed(t(pick === 'delete' ? 'chat3.deleteFailed' : pick === 'rename' ? 'chat3.renameFailed' : pick === 'save' || pick === 'copy' ? 'ctx.chat.exportFailed' : 'chatb.failChange'), e);
  }
}

/** Open the menu of `c` at the pointer. */
export function openChatMenu(e: MouseEvent, c: ListedChat) {
  e.preventDefault();
  const look: Record<ChatAction, { label: string; icon: string }> = {
    open: { label: t('ctx.chat.open'), icon: 'chat' },
    window: { label: t('chatfWindow.open'), icon: 'window' },
    rename: { label: t('chat.rename'), icon: 'edit' },
    pin: { label: t(c.pinned ? 'chatb.unpin' : 'chatb.pin'), icon: 'pin' },
    archive: { label: t(c.archived ? 'chatb.unarchive' : 'chatb.archive'), icon: c.archived ? 'unarchive' : 'archive' },
    save: { label: t('chatc.export.md'), icon: 'download' },
    copy: { label: t('ctx.chat.share'), icon: 'copy' },
    delete: { label: t('chat.deleteChat'), icon: 'trash' },
  };
  const acts = chatActions(c, canOpenWindows());
  const items: MenuItem[] = acts.map((a) => ({ id: a, label: look[a].label, icon: look[a].icon, danger: a === 'delete', sep: a === 'rename' || a === 'save' || a === 'delete' || (a === 'pin' && !acts.includes('rename')) }));
  openMenu(e, { label: t('ctx.chat.menu', { title: c.title }), items, run: (pick) => void run(c, pick as ChatAction) });
}
