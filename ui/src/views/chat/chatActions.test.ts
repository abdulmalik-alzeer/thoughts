import { describe, expect, it } from 'vitest';
import { chatActions } from './chatActions';

const chat = { id: 'a', title: 'A chat', kind: 'chat' };

describe('the right-click menu of a chat', () => {
  it('holds every action for an ordinary chat', () => {
    expect(chatActions(chat, true)).toEqual(['open', 'window', 'rename', 'pin', 'archive', 'save', 'copy', 'delete']);
  });
  it('leaves the second window out where the app has none', () => {
    expect(chatActions(chat, false)).not.toContain('window');
  });
  it('does not pin an archived chat', () => {
    expect(chatActions({ ...chat, archived: true }, false)).toEqual(['open', 'rename', 'archive', 'save', 'copy', 'delete']);
  });
  it('neither renames nor pins a chat the app started itself', () => {
    expect(chatActions({ ...chat, kind: 'customise' }, false)).toEqual(['open', 'archive', 'save', 'copy', 'delete']);
  });
  it('does not delete a chat that is still being answered', () => {
    expect(chatActions({ ...chat, running: true }, false)).not.toContain('delete');
  });
});
