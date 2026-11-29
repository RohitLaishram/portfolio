import type { OsIndex } from '@/lib/os/index-types';

/** A run of output text. Rendered by React; output never becomes HTML. */
export type Segment = {
  text: string;
  href?: string;
  external?: boolean;
  tone?: 'accent' | 'muted' | 'faint' | 'error' | 'warning';
  /** Clicking runs this command (used for suggestions). */
  command?: string;
};
export type Line = Segment[];

export type CommandResult = {
  lines?: Line[];
  clear?: boolean;
  /** Client-side navigation after printing. */
  navigate?: string;
  close?: boolean;
};

export type CommandContext = { index: OsIndex };

export type Command = {
  name: string;
  aliases?: string[];
  usage: string;
  describe: string;
  /** Hidden from `help` (easter eggs). */
  hidden?: boolean;
  /** Argument suggestions for Tab completion. */
  complete?: (ctx: CommandContext) => string[];
  run: (args: string[], ctx: CommandContext) => CommandResult;
};

export type Parsed = { cmd: string; args: string[] };
