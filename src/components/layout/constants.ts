import {
  Bookmark,
  Braces,
  Compass,
  House,
  KanbanSquare,
  MessagesSquare,
  NotebookPen,
  type LucideIcon
} from 'lucide-react';

export type NavItem = { name: string; icon: LucideIcon; path: string };

export const workspaceNav: NavItem[] = [
  { name: 'Home', icon: House, path: '/home' },
  { name: 'Projects', icon: KanbanSquare, path: '/projects' },
  { name: 'Articles', icon: NotebookPen, path: '/articles' },
  { name: 'Snippets', icon: Braces, path: '/snippets' },
  { name: 'Reading list', icon: Bookmark, path: '/reading-list' }
];

export const peopleNav: NavItem[] = [
  { name: 'Chats', icon: MessagesSquare, path: '/chats' },
  { name: 'Explore', icon: Compass, path: '/explore' }
];

/** Things you can make, used by the New menu and the command menu. */
export const createItems = [
  { name: 'Project', icon: KanbanSquare, path: '/projects?new=1' },
  { name: 'Article', icon: NotebookPen, path: '/articles?new=1' },
  { name: 'Snippet', icon: Braces, path: '/snippets?new=1' },
  { name: 'Chat', icon: MessagesSquare, path: '/chats?new=1' }
];
