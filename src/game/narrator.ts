import { exitsOf } from './cave';
import { coordinatesOf } from './grid';
import type { Cave, GameEvent, GridSize, RoomId, Sense } from './types';

export type Tone = 'neutral' | 'warning' | 'danger' | 'triumph';

export interface Narration {
  readonly text: string;
  readonly tone: Tone;
}

/** Chess-style label: a column letter followed by a one-based row number, e.g. "C4". */
export function roomLabel(grid: GridSize, room: RoomId): string {
  const { column, row } = coordinatesOf(grid, room);
  return `${columnLabel(column)}${row + 1}`;
}

export function columnLabel(column: number): string {
  return String.fromCharCode('A'.charCodeAt(0) + column);
}

export const SENSE_DESCRIPTIONS: Record<Sense, string> = {
  stench: 'A rank, musky stench hangs in the air. The Lurker is close.',
  draft: 'You feel a cold draft rising from somewhere nearby.',
};

export function describeChamber(cave: Cave, room: RoomId): string {
  const exits = exitsOf(cave, room);
  switch (exits.length) {
    case 0:
      return 'There is no way out of this chamber.';
    case 1:
      return `A dead end. The only passage leads ${exits[0]}.`;
    case 4:
      return 'Passages lead off in every direction.';
    default:
      return `Passages lead ${exits.slice(0, -1).join(', ')} and ${exits.at(-1)}.`;
  }
}

export function narrate(event: GameEvent, grid: GridSize): Narration {
  const label = (room: RoomId) => roomLabel(grid, room);
  switch (event.type) {
    case 'entered':
      return { text: `You enter chamber ${label(event.room)}.`, tone: 'neutral' };
    case 'sensed':
      return { text: SENSE_DESCRIPTIONS[event.sense], tone: 'warning' };
    case 'swarmDisturbed':
      return {
        text: 'Thousands of dormant moths blanket the walls. They stir uneasily as you pass. Best not come back.',
        tone: 'warning',
      };
    case 'carriedBySwarm':
      return {
        text: `The disturbed moths erupt, engulf you, and carry you off to chamber ${label(event.to)}!`,
        tone: 'warning',
      };
    case 'fellIntoChasm':
      return { text: 'The floor gives way. You tumble into a bottomless chasm.', tone: 'danger' };
    case 'caughtByLurker':
      return { text: 'The Lurker lunges from the dark and devours you. Your hunt is over.', tone: 'danger' };
    case 'arrowFlew':
      return { text: `Your arrow whistles into chamber ${label(event.room)}.`, tone: 'neutral' };
    case 'arrowHitLurker':
      return { text: 'A shriek echoes through the caves. You have slain the Lurker!', tone: 'triumph' };
    case 'arrowMissed':
      return { text: 'The arrow clatters harmlessly against stone. The chamber was empty.', tone: 'neutral' };
    case 'lurkerWoke':
      return { text: 'The noise wakes the Lurker. It comes for you through the dark.', tone: 'warning' };
  }
}
