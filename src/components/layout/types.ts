/** One kind of content in the command menu's live search results. */
export type CommandResultKind = 'article' | 'snippet' | 'project' | 'person';

/** A single search hit, ready to show as a row in the command menu. */
export interface CommandResult {
  /** Unique cmdk value, prefixed so the menu never filters it out. */
  value: string;
  kind: CommandResultKind;
  label: string;
  detail?: string;
  path: string;
}

/** Hits of one kind, plus how many matched in total on the server. */
export interface CommandResultGroup {
  kind: CommandResultKind;
  heading: string;
  items: CommandResult[];
  total: number;
  /** Explore tab that lists every match of this kind. */
  seeAllPath: string;
}
