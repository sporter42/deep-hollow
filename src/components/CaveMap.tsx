import {
  adjacentRoom,
  cellIds,
  columnLabel,
  crossesEdge,
  exitsOf,
  isChamber,
  OFFSETS,
  OPPOSITE,
  roomLabel,
  senseSurroundings,
  type Cave,
  type CellId,
  type Direction,
  type GameConfig,
  type GameState,
  type Passage,
  type RoomId,
  type Sense,
} from '../game';
import {
  bendArc,
  CELL,
  cellCenter,
  cellOrigin,
  CHAMBER_RADIUS,
  edgeMidpoint,
  HALF,
  PASSAGE_WIDTH,
} from './caveGeometry';
import { LurkerIcon } from './LurkerIcon';
import { MothIcon } from './MothIcon';
import { PersonFigure } from './PersonFigure';
import { senseLabel } from './senseStyles';
import { hasDisturbedSwarm } from './swarms';

const MARGIN = 48;
/** Compact maps keep just enough margin for the wrap-around stubs, and fill it with rock. */
const COMPACT_MARGIN = 28;
const LABEL_INSET = 14;
/** How far a passage that wraps around the cave pokes out past the edge of the map. */
const WRAP_STUB_LENGTH = 24;
const STENCH_RADIUS = 27;
const CHASM_PIT_RADIUS = 24;
const MOTH_SCALE = 0.65;
const LURKER_SCALE = 1.12;

type HazardKind = 'lurker' | 'chasm' | 'swarm';
const HAZARD_NAMES: Record<HazardKind, string> = { lurker: 'The Lurker', chasm: 'Chasm', swarm: 'Moth swarm' };

interface CaveMapProps {
  readonly game: GameState;
  /** With the bow raised, the reachable cells are targets to shoot at rather than to walk to. */
  readonly isAiming: boolean;
  readonly isTargetable: (cell: CellId) => boolean;
  readonly onCellClick: (cell: CellId) => void;
  /**
   * For small screens: no grid labels, and the rock runs right to the edge of the map,
   * so no empty border is left between the cave and its container.
   */
  readonly isCompact?: boolean;
}

export function CaveMap({ game, isAiming, isTargetable, onCellClick, isCompact = false }: CaveMapProps) {
  const { cave } = game;
  const margin = isCompact ? COMPACT_MARGIN : MARGIN;
  const isOver = game.status !== 'playing';
  const width = cave.columns * CELL;
  const height = cave.rows * CELL;
  const isVisited = (room: RoomId) => room === game.player || room in game.discoveries;
  /** During play, what the player sensed there; afterwards, the truth for every chamber. */
  const sensesAt = (room: RoomId) =>
    isOver ? senseSurroundings(cave, game.hazards, room, game.config.stenchRange) : (game.discoveries[room] ?? []);
  const isWalked = (passage: Passage) => game.traversedPassages.includes(passage.id);
  const visiblePassages = cave.passages.filter((passage) => isOver || isWalked(passage));
  const visibleChambers = cellIds(cave).filter((cell) => isChamber(cave, cell) && (isOver || isVisited(cell)));
  const hiddenCells = cellIds(cave).filter((cell) => !isOver && !(isChamber(cave, cell) && isVisited(cell)));

  return (
    <svg
      className="cave-map"
      viewBox={`${-margin} ${-margin} ${width + margin * 2} ${height + margin * 2}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Map of the explored cave"
    >
      <ChasmPaint />
      {isCompact ? (
        <rect
          className="rock rock--edge-to-edge"
          x={-margin}
          y={-margin}
          width={width + margin * 2}
          height={height + margin * 2}
        />
      ) : (
        <rect className="rock" width={width} height={height} rx={8} />
      )}
      {!isCompact && <GridLabels cave={cave} />}
      {hiddenCells.map((cell) => (
        <UnexploredMarker key={`hidden-${cell}`} cave={cave} cell={cell} />
      ))}
      {visiblePassages.map((passage) =>
        passage.kind === 'bend' ? (
          <path
            key={`bend-${passage.id}`}
            className={`bend ${isWalked(passage) ? 'bend--walked' : 'bend--revealed'}`}
            d={passage.turns.map(({ cell, sides }) => bendArc(cave, cell, sides[0], sides[1])).join('')}
            strokeWidth={PASSAGE_WIDTH}
          />
        ) : null,
      )}
      <WrapStubs cave={cave} passages={visiblePassages} />
      {visibleChambers.map((room) => (
        <Chamber
          key={`chamber-${room}`}
          cave={cave}
          config={game.config}
          room={room}
          isVisited={isVisited(room)}
          senses={sensesAt(room)}
          hazard={isOver ? hazardIn(game, room) : hasDisturbedSwarm(game, room) ? 'swarm' : null}
        />
      ))}
      <PlayerToken cave={cave} room={game.player} isDead={game.status === 'lost'} />
      {cellIds(cave)
        .filter(isTargetable)
        .map((cell) => (
          <TargetCell key={`target-${cell}`} cave={cave} cell={cell} isAiming={isAiming} onClick={onCellClick} />
        ))}
    </svg>
  );
}

function GridLabels({ cave }: { readonly cave: Cave }) {
  return (
    <g className="grid-labels" aria-hidden="true">
      {Array.from({ length: cave.columns }, (_, column) => (
        <text key={`c${column}`} x={column * CELL + HALF} y={-MARGIN + LABEL_INSET} dy="0.35em">
          {columnLabel(column)}
        </text>
      ))}
      {Array.from({ length: cave.rows }, (_, row) => (
        <text key={`r${row}`} x={-MARGIN + LABEL_INSET} y={row * CELL + HALF} dy="0.35em">
          {row + 1}
        </text>
      ))}
    </g>
  );
}

interface ChamberProps {
  readonly cave: Cave;
  readonly config: GameConfig;
  readonly room: RoomId;
  readonly isVisited: boolean;
  readonly senses: readonly Sense[];
  readonly hazard: HazardKind | null;
}

/** A chamber: a round room with a doorway on each side a passage leaves from, tinted by what was sensed there. */
function Chamber({ cave, config, room, isVisited, senses, hazard }: ChamberProps) {
  const origin = cellOrigin(cave, room);
  const center = cellCenter(cave, room);
  const hasDraft = senses.includes('draft');
  const hasStench = senses.includes('stench');
  const classes = [
    'chamber',
    isVisited ? 'chamber--visited' : 'chamber--revealed',
    hasDraft && 'chamber--draft',
    hazard && `chamber--${hazard}`,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <g className={classes}>
      {hasDraft && <title>{senseLabel('draft', config)}</title>}
      {exitsOf(cave, room).map((direction) => (
        <Doorway key={direction} origin={origin} direction={direction} />
      ))}
      <circle className="chamber-floor" cx={center.x} cy={center.y} r={CHAMBER_RADIUS} />
      {hasStench && (
        <circle className="stench" cx={center.x} cy={center.y} r={STENCH_RADIUS}>
          <title>{senseLabel('stench', config)}</title>
        </circle>
      )}
      {hazard && <HazardIcon hazard={hazard} center={center} />}
    </g>
  );
}

function HazardIcon({ hazard, center }: { readonly hazard: HazardKind; readonly center: { x: number; y: number } }) {
  const placeAt = (scale: number) => `translate(${center.x} ${center.y}) scale(${scale})`;
  switch (hazard) {
    case 'lurker':
      return (
        <g transform={placeAt(LURKER_SCALE)}>
          <title>{HAZARD_NAMES.lurker}</title>
          <LurkerIcon className="lurker-icon" />
        </g>
      );
    case 'swarm':
      return (
        <g transform={placeAt(MOTH_SCALE)}>
          <title>{HAZARD_NAMES.swarm}</title>
          <MothIcon className="moth-icon" />
        </g>
      );
    case 'chasm':
      return (
        <g className="chasm-pit">
          <title>{HAZARD_NAMES.chasm}</title>
          <circle cx={center.x} cy={center.y} r={CHASM_PIT_RADIUS} fill={`url(#${CHASM_TEXTURE_ID})`} />
          <circle cx={center.x} cy={center.y} r={CHASM_PIT_RADIUS} fill={`url(#${CHASM_DEPTH_ID})`} />
        </g>
      );
  }
}

const CHASM_TEXTURE_ID = 'chasm-texture';
const CHASM_DEPTH_ID = 'chasm-depth';

/** Shared paint for chasm pits: a speckled rock texture, darkened towards the middle. */
function ChasmPaint() {
  return (
    <defs>
      <pattern id={CHASM_TEXTURE_ID} width={9} height={9} patternUnits="userSpaceOnUse">
        <rect className="chasm-texture-base" width={9} height={9} />
        <circle className="chasm-texture-dark" cx={2} cy={2} r={1.6} />
        <circle className="chasm-texture-dark" cx={6.5} cy={6} r={1.2} />
        <circle className="chasm-texture-light" cx={6.5} cy={1.5} r={0.7} />
        <circle className="chasm-texture-light" cx={2} cy={7} r={0.6} />
      </pattern>
      <radialGradient id={CHASM_DEPTH_ID}>
        <stop offset="0%" stopColor="#000" stopOpacity={0.45} />
        <stop offset="70%" stopColor="#000" stopOpacity={0.1} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
  );
}

/** The opening from a chamber's wall out to the edge of its cell. */
function Doorway({ origin, direction }: { readonly origin: { x: number; y: number }; readonly direction: Direction }) {
  const halfWidth = PASSAGE_WIDTH / 2;
  const depth = HALF - CHAMBER_RADIUS + 2;
  const placements: Record<Direction, { x: number; y: number; width: number; height: number }> = {
    north: { x: HALF - halfWidth, y: 0, width: PASSAGE_WIDTH, height: depth },
    south: { x: HALF - halfWidth, y: CELL - depth, width: PASSAGE_WIDTH, height: depth },
    west: { x: 0, y: HALF - halfWidth, width: depth, height: PASSAGE_WIDTH },
    east: { x: CELL - depth, y: HALF - halfWidth, width: depth, height: PASSAGE_WIDTH },
  };
  const { x, y, width, height } = placements[direction];
  return <rect className="doorway" x={origin.x + x} y={origin.y + y} width={width} height={height} />;
}

/**
 * Where a visible passage runs off one edge of the map and re-enters at the opposite
 * edge, short stubs poke out of both edges to show that the cave wraps around.
 */
function WrapStubs({ cave, passages }: { readonly cave: Cave; readonly passages: readonly Passage[] }) {
  const stubs = passages
    .flatMap(steps)
    .filter(({ cell, side }) => crossesEdge(cave, cell, side))
    .flatMap(({ cell, side }) => [
      { cell, side },
      { cell: adjacentRoom(cave, cell, side), side: OPPOSITE[side] },
    ]);
  const uniqueStubs = new Map(stubs.map((stub) => [`${stub.cell}-${stub.side}`, stub]));

  return (
    <g className="wrap-stubs" aria-hidden="true">
      {[...uniqueStubs].map(([key, { cell, side }]) => {
        const edge = edgeMidpoint(cave, cell, side);
        const offset = OFFSETS[side];
        return (
          <line
            key={key}
            className="wrap-stub"
            x1={edge.x}
            y1={edge.y}
            x2={edge.x + offset.column * WRAP_STUB_LENGTH}
            y2={edge.y + offset.row * WRAP_STUB_LENGTH}
            strokeWidth={PASSAGE_WIDTH}
          />
        );
      })}
    </g>
  );
}

/** Every side a passage crosses from one cell into the next: its chamber exits and, for a bend, each turn's sides. */
function steps(passage: Passage): { readonly cell: CellId; readonly side: Direction }[] {
  const exits = passage.ends.map((end) => ({ cell: end.room, side: end.exit }));
  if (passage.kind === 'door') return exits;
  return [...exits, ...passage.turns.flatMap(({ cell, sides }) => sides.map((side) => ({ cell, side })))];
}

function UnexploredMarker({ cave, cell }: { readonly cave: Cave; readonly cell: CellId }) {
  const center = cellCenter(cave, cell);
  return <circle className="unexplored" cx={center.x} cy={center.y} r={3} />;
}

function PlayerToken({ cave, room, isDead }: { readonly cave: Cave; readonly room: RoomId; readonly isDead: boolean }) {
  const center = cellCenter(cave, room);
  return (
    <g
      className={`player-token ${isDead ? 'player-token--dead' : ''}`}
      transform={`translate(${center.x} ${center.y})`}
      aria-label="You"
    >
      <circle className="player-glow" r={28} />
      <PersonFigure className="player-figure" />
    </g>
  );
}

interface TargetCellProps {
  readonly cave: Cave;
  readonly cell: CellId;
  readonly isAiming: boolean;
  readonly onClick: (cell: CellId) => void;
}

function TargetCell({ cave, cell, isAiming, onClick }: TargetCellProps) {
  const origin = cellOrigin(cave, cell);
  return (
    <rect
      className={`target-cell ${isAiming ? 'target-cell--aim' : ''}`}
      x={origin.x}
      y={origin.y}
      width={CELL}
      height={CELL}
      rx={6}
      role="button"
      tabIndex={0}
      aria-label={`${isAiming ? 'Shoot' : 'Head'} toward cell ${roomLabel(cave, cell)}`}
      onClick={() => onClick(cell)}
      onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && onClick(cell)}
    />
  );
}

function hazardIn(game: GameState, room: RoomId): HazardKind | null {
  const { lurker, chasms, swarms } = game.hazards;
  if (lurker === room) return 'lurker';
  if (chasms.includes(room)) return 'chasm';
  if (swarms.some((swarm) => swarm.room === room)) return 'swarm';
  return null;
}
