import { exitsOf, roomLabel, type GameState } from '../game';
import { useTheme } from '../themes';
import { hasDisturbedSwarm } from './swarms';

interface ChamberInfoProps {
  readonly game: GameState;
}

export function ChamberInfo({ game }: ChamberInfoProps) {
  const { room } = useTheme().theme.text;
  const senses = game.discoveries[game.player] ?? [];

  return (
    <section className="panel chamber-info" aria-labelledby="chamber-heading">
      <h2 id="chamber-heading">{room.heading(roomLabel(game.cave, game.player))}</h2>
      <p className="chamber-shape">{room.exits(exitsOf(game.cave, game.player))}</p>
      {game.status === 'playing' && hasDisturbedSwarm(game, game.player) && (
        <p className="sense sense--swarm">{room.swarmStirred}</p>
      )}
      {game.status !== 'playing' ? (
        <p className="calm">{room.over}</p>
      ) : senses.length === 0 ? (
        <p className="calm">{room.calm}</p>
      ) : (
        <ul className="senses">
          {senses.map((sense) => (
            <li key={sense} className={`sense sense--${sense}`}>
              {room.senses[sense]}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
