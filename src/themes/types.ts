import type { ComponentType, ReactNode } from 'react';
import type { Difficulty, DifficultyPreset, Direction, GameConfig, GameEvent, RoomId, Sense } from '../game';

/**
 * A theme dresses the game: its name, every colour, the creature and hazard drawings,
 * and all the words the player reads. The rules underneath are the same for every theme.
 */
export interface Theme {
  /** Stable id, saved in the browser to remember the player's choice. */
  readonly id: string;
  /** Opening the game at this URL hash (without `#`) switches to the theme, e.g. `#wumpus`. */
  readonly secretHash: string;
  /** Tab icon, relative to the page so it works under any path prefix. */
  readonly iconHref: string;
  /** The same icon as a PNG, for browsers that do not show SVG tab icons, such as Safari. */
  readonly iconPngHref: string;
  /** Whether the theme is light or dark, so the browser's own controls and scrollbars match. */
  readonly colorScheme: 'light' | 'dark';
  readonly colors: ThemeColors;
  /**
   * Without this, the map is solid `rock` with the chambers and passages cut out of it in
   * `floor`. With it, each chamber and passage is also outlined by a wall, so a theme can
   * set `rock` and `floor` to the same colour and draw the cave in outline.
   */
  readonly mapWalls?: MapWalls;
  readonly graphics: ThemeGraphics;
  readonly text: ThemeText;
}

/** Each colour becomes a CSS custom property: `bgGlow` → `--color-bg-glow`. */
export interface ThemeColors {
  readonly bg: string;
  /** The soft glow at the top of the page background. */
  readonly bgGlow: string;
  readonly panel: string;
  readonly border: string;
  readonly text: string;
  /** The game's name in the header. Defaults to `accent`. */
  readonly title?: string;
  readonly muted: string;
  readonly accent: string;
  /** The player's figure on the map and in the compass, and its glow. Defaults to `accent`. */
  readonly person?: string;
  readonly accentHover: string;
  /** Text drawn on the accent colour, as in primary buttons. */
  readonly onAccent: string;
  readonly danger: string;
  readonly dangerHover: string;
  readonly success: string;
  readonly button: string;
  readonly buttonHover: string;
  /** Behind open dialogs. */
  readonly backdrop: string;
  readonly wonBanner: string;
  readonly lostBanner: string;
  /** The creature's own colour: its chamber outline when revealed, and its sense warnings. */
  readonly creature: string;
  /** The dot marking a chamber where the creature could be sensed. */
  readonly creatureSense: string;
  /** A chamber next to a pit is tinted this colour. */
  readonly pitSense: string;
  readonly swarm: string;
  /** Solid ground around the chambers and passages. */
  readonly rock: string;
  readonly floor: string;
  /** Chambers and passages revealed but not walked. */
  readonly floorDim: string;
  /** The dots marking cells not yet explored. */
  readonly unexplored: string;
}

export interface MapWalls {
  /** Walls of the chambers and passages the player has walked. */
  readonly color: string;
  /** Walls of those revealed only when the game is over. */
  readonly revealedColor: string;
  /** Walls of chambers tinted `pitSense`: next to a pit, or a pit itself. Defaults to the walls' usual colour. */
  readonly pitSenseColor?: string;
  /** Marks a pit with a second ring just inside its chamber's wall, instead of the `Pit` drawing. */
  readonly pitRing?: boolean;
}

/**
 * Drawings for the map and the help. Each is drawn around the origin, so the map can
 * place and scale it: the creature within about ±20, the swarm within about ±21 × ±14.
 */
export interface ThemeGraphics {
  readonly Creature: ComponentType;
  readonly Swarm: ComponentType;
  /** Shared paint (patterns, gradients) for pits, rendered once in the map's SVG. */
  readonly PitDefs?: ComponentType;
  /** A pit filling a circle of `radius` around the origin. Not needed when `mapWalls.pitRing` is set. */
  readonly Pit?: ComponentType<{ readonly radius: number }>;
  /** Sizes the dot marking a chamber where the creature was sensed: 0.7 is 30% smaller. Defaults to 1. */
  readonly creatureSenseScale?: number;
}

/** Turns a room id into its map label, e.g. "C4". */
export type RoomLabeler = (room: RoomId) => string;

export interface ThemeText {
  readonly name: string;
  /** The tagline in two halves; phones show them on separate lines. */
  readonly tagline: readonly [string, string];
  readonly journalHeading: string;
  readonly mapLabel: string;
  readonly hazardNames: { readonly creature: string; readonly pit: string; readonly swarm: string };

  /** One journal line for each thing that happens. */
  readonly narrate: (event: GameEvent, label: RoomLabeler) => string;

  readonly room: {
    readonly heading: (label: string) => string;
    readonly exits: (exits: readonly Direction[]) => string;
    readonly senses: Readonly<Record<Sense, string>>;
    /** Shown in a chamber where the player has disturbed a swarm. */
    readonly swarmStirred: string;
    readonly calm: string;
    readonly over: string;
  };

  readonly weapon: {
    /** Button label, e.g. "Ready your arrow". */
    readonly ready: string;
    /** The same, mid-sentence: "Press F to ready your arrow". */
    readonly readyPhrase: string;
    readonly lower: string;
    readonly aimHint: string;
  };

  readonly gameOver: {
    readonly won: string;
    /** Shown for a loss only when the game cannot tell how it ended; otherwise the banner narrates the cause. */
    readonly lost: string;
    readonly revealed: string;
    readonly again: string;
  };

  readonly difficulty: {
    readonly heading: string;
    readonly prompt: string;
    readonly backToGame: string;
    readonly descriptions: Readonly<Record<Difficulty, string>>;
    readonly stats: (preset: DifficultyPreset) => string;
  };

  readonly help: {
    readonly intro: (config: GameConfig) => ReactNode;
    /** Follows the generic "Move with the arrow keys…" or "Move by tapping…" sentence. */
    readonly movement: ReactNode;
    readonly pit: (config: GameConfig) => ReactNode;
    /** `icon` is the swarm drawing, to place where the text says the map marks a swarm. */
    readonly swarm: (config: GameConfig, icon: ReactNode) => ReactNode;
    readonly creature: ReactNode;
    readonly sensesIntro: string;
    readonly senseLegend: Readonly<Record<Sense, (config: GameConfig) => string>>;
    /** Follows "Press F to ready your arrow" or "Tap Ready your arrow". */
    readonly shooting: string;
  };
}
