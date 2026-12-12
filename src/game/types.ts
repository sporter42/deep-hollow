import type { GameConfig } from './config';

/** Index of a grid cell, numbered row by row. */
export type CellId = number;

/** A cell that holds a chamber. */
export type RoomId = CellId;

export type PassageId = number;

export type Direction = 'north' | 'east' | 'south' | 'west';

export interface GridSize {
  readonly columns: number;
  readonly rows: number;
}

export type CellKind = 'chamber' | 'passage';

/** Which cells of a wrapping grid hold chambers and which hold passages. */
export interface CaveLayout extends GridSize {
  readonly cells: readonly CellKind[];
}

export interface PassageEnd {
  readonly room: RoomId;
  /** The direction in which you leave this chamber to take the passage. */
  readonly exit: Direction;
}

/** A quarter turn inside one passage cell: in through `sides[0]`, out through the adjacent `sides[1]`. */
export interface Turn {
  readonly cell: CellId;
  readonly sides: readonly [Direction, Direction];
}

/**
 * A way between two chambers. A door joins chambers that sit side by side. A bend winds
 * through one or more passage cells, turning a quarter in each: a single turn joins two
 * diagonal chambers, while a chain of turns makes a longer passage. Either way it is one
 * passage, walked (or shot down) in a single step.
 */
export type Passage =
  | { readonly kind: 'door'; readonly id: PassageId; readonly ends: readonly [PassageEnd, PassageEnd] }
  | {
      readonly kind: 'bend';
      readonly id: PassageId;
      /** In order from `ends[0]` to `ends[1]`. */
      readonly turns: readonly Turn[];
      readonly ends: readonly [PassageEnd, PassageEnd];
    };

/** A wrapping grid of chambers and passage cells. A passage cell holds up to two turns, which never share a side. */
export interface Cave extends CaveLayout {
  readonly passages: readonly Passage[];
  /** The chambers one passage away from each cell; always empty for passage cells. */
  readonly neighbors: readonly (readonly RoomId[])[];
}

/** Moths lie dormant until disturbed; a disturbed swarm carries off whoever enters next. */
export interface Swarm {
  readonly room: RoomId;
  readonly disturbed: boolean;
}

export interface Hazards {
  readonly lurker: RoomId;
  readonly chasms: readonly RoomId[];
  readonly swarms: readonly Swarm[];
}

export type Sense = 'stench' | 'draft';

export type GameStatus = 'playing' | 'won' | 'lost';

export type GameEvent =
  | { readonly type: 'entered'; readonly room: RoomId }
  | { readonly type: 'sensed'; readonly sense: Sense }
  | { readonly type: 'swarmDisturbed' }
  | { readonly type: 'carriedBySwarm'; readonly to: RoomId }
  | { readonly type: 'fellIntoChasm' }
  | { readonly type: 'caughtByLurker' }
  | { readonly type: 'arrowFlew'; readonly room: RoomId }
  | { readonly type: 'arrowHitLurker' }
  | { readonly type: 'arrowMissed' }
  | { readonly type: 'lurkerWoke' };

export interface GameState {
  /** The rules this particular game is played under. */
  readonly config: GameConfig;
  readonly cave: Cave;
  readonly hazards: Hazards;
  readonly player: RoomId;
  readonly arrows: number;
  readonly status: GameStatus;
  /** What the player sensed the last time they stood in each visited room. */
  readonly discoveries: Readonly<Record<RoomId, readonly Sense[]>>;
  /** Passages the player has walked through; only these are drawn on their map. */
  readonly traversedPassages: readonly PassageId[];
  readonly log: readonly GameEvent[];
}
