import { exitsOf, passageFrom } from './cave';
import { adjacentRoom } from './grid';
import { senseSurroundings } from './senses';
import type { GameState, PassageId, RoomId, Sense } from './types';

/** An exit from a chamber the player has stood in, down a passage they cannot yet say where it leads. */
interface Lead {
  readonly from: RoomId;
  readonly passage: PassageId;
  readonly destination: RoomId;
}

/**
 * Whether a freshly started game can be won without guessing: from the start, the player
 * can keep taking passages that their warnings prove safe until they can prove which
 * passage leads to the Lurker, and shoot down it.
 *
 * It reasons only from what the player can know. The map shows each passage only once it
 * is walked, so an unwalked passage could lead anywhere, unless it is a door into a chamber
 * the player has already stood in (a passage leaving through a chamber's side must be a door).
 * Two unwalked passages might also lead to the same chamber, so each is judged on its own.
 *
 * Moth swarms give no warning, and once disturbed they make every unwalked passage a gamble
 * (it might lead back to them). The search simply never enters a swarm's chamber: a way to
 * win that the player could also take.
 */
export function canWinWithoutGuessing(game: GameState): boolean {
  const { cave, hazards, config } = game;
  const swarmRooms = new Set(hazards.swarms.map((swarm) => swarm.room));
  const senses = new Map<RoomId, readonly Sense[]>();
  const walked = new Set<PassageId>();

  const visit = (room: RoomId) => {
    if (room === hazards.lurker || hazards.chasms.includes(room)) {
      throw new Error(`The solver walked into a hazard in room ${room}`);
    }
    senses.set(room, senseSurroundings(cave, hazards, room, config.stenchRange));
  };
  visit(game.player);

  /** The passages out of `room` and where they lead, split by whether the player can know where. */
  const exits = (room: RoomId) => {
    const known: RoomId[] = [];
    const leads: Lead[] = [];
    for (const direction of exitsOf(cave, room)) {
      const route = passageFrom(cave, room, direction);
      if (!route) continue;
      const isDoorIntoVisited = senses.has(adjacentRoom(cave, room, direction)) && route.passage.kind === 'door';
      if (walked.has(route.passage.id) || isDoorIntoVisited) known.push(route.destination);
      else leads.push({ from: room, passage: route.passage.id, destination: route.destination });
    }
    return { known, leads };
  };

  for (;;) {
    const rooms = [...senses.keys()];
    const exitsByRoom = new Map(rooms.map((room) => [room, exits(room)]));
    const key = (lead: Lead) => `${lead.from}:${lead.passage}`;
    const notChasm = new Set<string>();
    const notLurker = new Set<string>();

    for (const room of rooms) {
      const { known, leads } = exitsByRoom.get(room)!;
      const sensed = senses.get(room)!;
      if (!sensed.includes('draft')) leads.forEach((lead) => notChasm.add(key(lead)));
      if (!sensed.includes('stench')) {
        // No stench: the Lurker is not within `stenchRange` (2) passages of here.
        leads.forEach((lead) => notLurker.add(key(lead)));
        for (const neighbor of known) exitsByRoom.get(neighbor)?.leads.forEach((lead) => notLurker.add(key(lead)));
      }
    }

    const allLeads = [...exitsByRoom.values()].flatMap(({ leads }) => leads);
    const safe = allLeads.find(
      (lead) => notChasm.has(key(lead)) && notLurker.has(key(lead)) && !swarmRooms.has(lead.destination),
    );
    if (safe) {
      walked.add(safe.passage);
      visit(safe.destination);
      continue;
    }

    // Nowhere safe left to go. A stench in a chamber whose every passage is known bounds the
    // Lurker to the unknown passages of its neighbours; if just one of those is not ruled out,
    // the Lurker is at its end.
    return rooms.some((room) => {
      const { known, leads } = exitsByRoom.get(room)!;
      if (!senses.get(room)!.includes('stench') || leads.length > 0) return false;
      const suspects = known
        .flatMap((neighbor) => exitsByRoom.get(neighbor)?.leads ?? [])
        .filter((lead) => !notLurker.has(key(lead)));
      const [only, ...others] = suspects;
      if (!only || others.length > 0) return false;
      if (only.destination !== hazards.lurker) throw new Error('The solver deduced the wrong room for the Lurker');
      return true;
    });
  }
}
