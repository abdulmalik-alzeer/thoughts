// The one right-click menu of the window (round 0.7.7). Whatever is right-clicked gets the app's own
// menu (lib/NavMenu.svelte, drawn once by App.svelte), never the system's: a sidebar entry and a chat
// have theirs (App.svelte, views/chat/chatMenu.ts), everything else the text menu (lib/textMenu.ts),
// and where there is nothing to offer no menu opens at all.
import type { MenuItem } from './NavMenu.svelte';

/** An icon to choose from, shown as a grid above the items. */
export type GridItem = { id: string; icon: string; label: string; pressed?: boolean };
export type MenuSpec = { x: number; y: number; label: string; items: MenuItem[]; grid?: GridItem[]; run: (id: string) => void };

let current = $state.raw<MenuSpec | null>(null);
export const menu = { get open() { return current; } };
export function openMenu(at: { clientX: number; clientY: number }, spec: Omit<MenuSpec, 'x' | 'y'>) { current = { x: at.clientX, y: at.clientY, ...spec }; }
export function closeMenu() { current = null; }
