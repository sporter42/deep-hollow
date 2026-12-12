import { describeChamber, roomLabel, SENSE_DESCRIPTIONS, type GameState } from '../game';
import { hasDisturbedSwarm } from './swarms';

interface ChamberInfoProps {
  readonly game: GameState;
}

export function ChamberInfo({ game }: ChamberInfoProps) {
  const senses = game.discoveries[game.player] ?? [];

  return (
    <section className="panel chamber-info" aria-labelledby="chamber-heading">
      <h2 id="chamber-heading">Chamber {roomLabel(game.cave, game.player)}</h2>
      <p className="chamber-shape">{describeChamber(game.cave, game.player)}</p>
      {game.status === 'playing' && hasDisturbedSwarm(game, game.player) && (
        <p className="sense sense--swarm">Moths stir restlessly on the walls. Don't come back here.</p>
      )}
      {game.status !== 'playing' ? (
        <p className="calm">The hunt is over.</p>
      ) : senses.length === 0 ? (
        <p className="calm">All is quiet. Nothing stirs nearby.</p>
      ) : (
        <ul className="senses">
          {senses.map((sense) => (
            <li key={sense} className={`sense sense--${sense}`}>
              {SENSE_DESCRIPTIONS[sense]}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
