import type { ReactElement } from 'react';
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
import { useTheme, type MapWalls, type Theme } from '../themes';
import { PersonFigure } from './PersonFigure';
import { hasDisturbedSwarm } from './swarms';

const MARGIN = 48;
/** Compact maps keep just enough margin for the wrap-around stubs, and fill it with rock. */
const COMPACT_MARGIN = 28;
const LABEL_INSET = 14;
/** How far a passage that wraps around the cave pokes out past the edge of the map. */
const WRAP_STUB_LENGTH = 24;
const STENCH_RADIUS = 27;
const PIT_RADIUS = 24;
const SWARM_SCALE = 0.65;
const CREATURE_SCALE = 1.12;
/** How thick a theme's walls are drawn, on each side of a chamber or passage. */
const WALL_WIDTH = 4;
/** The space between a chamber's wall and the ring inside it that marks a pit. */
const PIT_RING_GAP = 4;
/** The teeth on a pit's ring, pointing in at the top, bottom and each side. */
const PIT_TOOTH_WIDTH = 9;
const PIT_TOOTH_LENGTH = 8;

type HazardKind = 'creature' | 'pit' | 'swarm';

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
  const { theme } = useTheme();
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
  /** During play, only a disturbed swarm shows; afterwards, every hazard. */
  const hazardAt = (room: RoomId): HazardKind | null =>
    isOver ? hazardIn(game, room) : hasDisturbedSwarm(game, room) ? 'swarm' : null;
  const hiddenCells = cellIds(cave).filter((cell) => !isOver && !(isChamber(cave, cell) && isVisited(cell)));

  return (
    <svg
      className={`cave-map ${theme.mapWalls ? 'cave-map--outlined' : ''}`}
      viewBox={`${-margin} ${-margin} ${width + margin * 2} ${height + margin * 2}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={theme.text.mapLabel}
    >
      {theme.graphics.PitDefs && <theme.graphics.PitDefs />}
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
      {theme.mapWalls && (
        <CaveWalls
          cave={cave}
          walls={theme.mapWalls}
          passages={visiblePassages}
          isWalked={isWalked}
          chambers={visibleChambers}
          isVisited={isVisited}
          isPitSensed={(room) => sensesAt(room).includes('draft') || hazardAt(room) === 'pit'}
        />
      )}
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
      <WrapStubs cave={cave} passages={visiblePassages} isOutlined={Boolean(theme.mapWalls)} />
      {visibleChambers.map((room) => (
        <Chamber
          key={`chamber-${room}`}
          cave={cave}
          config={game.config}
          theme={theme}
          room={room}
          isVisited={isVisited(room)}
          senses={sensesAt(room)}
          hazard={hazardAt(room)}
        />
      ))}
      <PlayerToken
        cave={cave}
        room={game.player}
        isDead={game.status === 'lost'}
        isAtCreatureFeet={game.status === 'lost' && game.player === game.hazards.lurker}
      />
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
  readonly theme: Theme;
  readonly room: RoomId;
  readonly isVisited: boolean;
  readonly senses: readonly Sense[];
  readonly hazard: HazardKind | null;
}

/** A chamber: a round room with a doorway on each side a passage leaves from, tinted by what was sensed there. */
function Chamber({ cave, config, theme, room, isVisited, senses, hazard }: ChamberProps) {
  const { senseLegend } = theme.text.help;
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
      {hasDraft && <title>{senseLegend.draft(config)}</title>}
      {exitsOf(cave, room).map((direction) => (
        <Doorway key={direction} origin={origin} direction={direction} />
      ))}
      <circle className="chamber-floor" cx={center.x} cy={center.y} r={CHAMBER_RADIUS} />
      {hasStench && (
        <circle
          className="stench"
          cx={center.x}
          cy={center.y}
          r={STENCH_RADIUS * (theme.graphics.creatureSenseScale ?? 1)}
        >
          <title>{senseLegend.stench(config)}</title>
        </circle>
      )}
      {hazard === 'pit' && theme.mapWalls?.pitRing ? (
        <PitRing walls={theme.mapWalls} isVisited={isVisited} center={center} name={theme.text.hazardNames.pit} />
      ) : (
        hazard && <HazardIcon theme={theme} hazard={hazard} center={center} />
      )}
    </g>
  );
}

interface PitRingProps {
  readonly walls: MapWalls;
  readonly isVisited: boolean;
  readonly center: { readonly x: number; readonly y: number };
  readonly name: string;
}

/** A pit, for themes that mark one with a ring just inside its chamber's wall, in the wall's colour. */
function PitRing({ walls, isVisited, center, name }: PitRingProps) {
  const color = walls.pitSenseColor ?? (isVisited ? walls.color : walls.revealedColor);
  const radius = CHAMBER_RADIUS - PIT_RING_GAP - WALL_WIDTH / 2;
  /** Each tooth sits on the ring's inner edge and points at the centre. */
  const base = radius - WALL_WIDTH / 2 + 1;
  const tip = base - PIT_TOOTH_LENGTH;
  const halfWidth = PIT_TOOTH_WIDTH / 2;
  const tooth = `M${-halfWidth},${-base} L${halfWidth},${-base} L0,${-tip} Z`;
  return (
    <g className="pit-ring" transform={`translate(${center.x} ${center.y})`}>
      <title>{name}</title>
      <circle r={radius} fill="none" stroke={color} strokeWidth={WALL_WIDTH} />
      {[0, 90, 180, 270].map((angle) => (
        <path key={angle} d={tooth} fill={color} transform={`rotate(${angle})`} />
      ))}
    </g>
  );
}

interface HazardIconProps {
  readonly theme: Theme;
  readonly hazard: HazardKind;
  readonly center: { readonly x: number; readonly y: number };
}

/** The theme's drawing of a hazard, centred in its chamber, named in a tooltip. */
function HazardIcon({ theme, hazard, center }: HazardIconProps) {
  const { Creature, Swarm, Pit } = theme.graphics;
  const placeAt = (scale = 1) => `translate(${center.x} ${center.y}) scale(${scale})`;
  const drawings: Record<HazardKind, { readonly scale?: number; readonly drawing: ReactElement } | null> = {
    creature: { scale: CREATURE_SCALE, drawing: <Creature /> },
    swarm: { scale: SWARM_SCALE, drawing: <Swarm /> },
    pit: Pit ? { drawing: <Pit radius={PIT_RADIUS} /> } : null,
  };
  if (!drawings[hazard]) return null;
  const { scale, drawing } = drawings[hazard];
  return (
    <g transform={placeAt(scale)}>
      <title>{theme.text.hazardNames[hazard]}</title>
      {drawing}
    </g>
  );
}

interface DoorwayProps {
  readonly origin: { x: number; y: number };
  readonly direction: Direction;
  /** Added to each side of the opening, to draw the wall around it. */
  readonly widen?: number;
  readonly className?: string;
  readonly fill?: string;
}

/** The opening from a chamber's wall out to the edge of its cell. */
function Doorway({ origin, direction, widen = 0, className = 'doorway', fill }: DoorwayProps) {
  const halfWidth = PASSAGE_WIDTH / 2 + widen;
  const breadth = halfWidth * 2;
  const depth = HALF - CHAMBER_RADIUS + 2;
  const placements: Record<Direction, { x: number; y: number; width: number; height: number }> = {
    north: { x: HALF - halfWidth, y: 0, width: breadth, height: depth },
    south: { x: HALF - halfWidth, y: CELL - depth, width: breadth, height: depth },
    west: { x: 0, y: HALF - halfWidth, width: depth, height: breadth },
    east: { x: CELL - depth, y: HALF - halfWidth, width: depth, height: breadth },
  };
  const { x, y, width, height } = placements[direction];
  return <rect className={className} x={origin.x + x} y={origin.y + y} width={width} height={height} fill={fill} />;
}

interface CaveWallsProps {
  readonly cave: Cave;
  readonly walls: MapWalls;
  readonly passages: readonly Passage[];
  readonly isWalked: (passage: Passage) => boolean;
  readonly chambers: readonly RoomId[];
  readonly isVisited: (room: RoomId) => boolean;
  /** Chambers whose floor is tinted `pitSense`, to wall in the theme's `pitSenseColor`. */
  readonly isPitSensed: (room: RoomId) => boolean;
}

/**
 * For themes that outline the cave: every chamber and passage drawn a little wider in the
 * wall colour, underneath the floors, so a rim of wall is left showing around their edges.
 */
function CaveWalls({ cave, walls, passages, isWalked, chambers, isVisited, isPitSensed }: CaveWallsProps) {
  const wallWidth = PASSAGE_WIDTH + WALL_WIDTH * 2;
  const colorOf = (isSeen: boolean) => (isSeen ? walls.color : walls.revealedColor);
  return (
    <g className="cave-walls" aria-hidden="true">
      {passages.map((passage) =>
        passage.kind === 'bend' ? (
          <path
            key={`bend-wall-${passage.id}`}
            className="wall"
            d={passage.turns.map(({ cell, sides }) => bendArc(cave, cell, sides[0], sides[1])).join('')}
            stroke={colorOf(isWalked(passage))}
            strokeWidth={wallWidth}
          />
        ) : null,
      )}
      <WrapStubs cave={cave} passages={passages} wallColor={walls.revealedColor} />
      {chambers.map((room) => {
        const fill = (isPitSensed(room) && walls.pitSenseColor) || colorOf(isVisited(room));
        const center = cellCenter(cave, room);
        return (
          <g key={`chamber-wall-${room}`}>
            {exitsOf(cave, room).map((direction) => (
              <Doorway
                key={direction}
                origin={cellOrigin(cave, room)}
                direction={direction}
                widen={WALL_WIDTH}
                className="wall"
                fill={fill}
              />
            ))}
            <circle className="wall" cx={center.x} cy={center.y} r={CHAMBER_RADIUS + WALL_WIDTH} fill={fill} />
          </g>
        );
      })}
    </g>
  );
}

interface WrapStubsProps {
  readonly cave: Cave;
  readonly passages: readonly Passage[];
  /** Draws the stubs' walls instead of their floors. */
  readonly wallColor?: string;
  /** Floors drawn over walls are left opaque, so the walls show only at their edges. */
  readonly isOutlined?: boolean;
}

/**
 * Where a visible passage runs off one edge of the map and re-enters at the opposite
 * edge, short stubs poke out of both edges to show that the cave wraps around.
 */
function WrapStubs({ cave, passages, wallColor, isOutlined = false }: WrapStubsProps) {
  const stubs = passages
    .flatMap(steps)
    .filter(({ cell, side }) => crossesEdge(cave, cell, side))
    .flatMap(({ cell, side }) => [
      { cell, side },
      { cell: adjacentRoom(cave, cell, side), side: OPPOSITE[side] },
    ]);
  const uniqueStubs = new Map(stubs.map((stub) => [`${stub.cell}-${stub.side}`, stub]));

  return (
    <g className={`wrap-stubs ${isOutlined ? 'wrap-stubs--outlined' : ''}`} aria-hidden="true">
      {[...uniqueStubs].map(([key, { cell, side }]) => {
        const edge = edgeMidpoint(cave, cell, side);
        const offset = OFFSETS[side];
        return (
          <line
            key={key}
            className={wallColor ? 'wall' : 'wrap-stub'}
            x1={edge.x}
            y1={edge.y}
            x2={edge.x + offset.column * WRAP_STUB_LENGTH}
            y2={edge.y + offset.row * WRAP_STUB_LENGTH}
            stroke={wallColor}
            strokeWidth={wallColor ? PASSAGE_WIDTH + WALL_WIDTH * 2 : PASSAGE_WIDTH}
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

/** Where a player caught by the creature lies: this far below the chamber's centre, at this size, to fit under its drawing. */
const CREATURE_FEET = { offset: 24, scale: 0.8 };

interface PlayerTokenProps {
  readonly cave: Cave;
  readonly room: RoomId;
  readonly isDead: boolean;
  /** Caught in the creature's own chamber, so they lie below its drawing rather than over it. */
  readonly isAtCreatureFeet: boolean;
}

function PlayerToken({ cave, room, isDead, isAtCreatureFeet }: PlayerTokenProps) {
  const center = cellCenter(cave, room);
  const y = center.y + (isAtCreatureFeet ? CREATURE_FEET.offset : 0);
  const scale = isAtCreatureFeet ? CREATURE_FEET.scale : 1;
  return (
    <g
      className={`player-token ${isDead ? 'player-token--dead' : ''}`}
      transform={`translate(${center.x} ${y})`}
      aria-label="You"
    >
      <circle className="player-glow" r={28} />
      {/* A fallen player lies on their side, head to the right. */}
      <g transform={isDead ? `scale(${scale}) rotate(90)` : undefined}>
        <PersonFigure className="player-figure" />
      </g>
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
  if (lurker === room) return 'creature';
  if (chasms.includes(room)) return 'pit';
  if (swarms.some((swarm) => swarm.room === room)) return 'swarm';
  return null;
}
