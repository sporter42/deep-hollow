import { useEffect, useRef } from 'react';
import { narrate, type GameEvent, type GridSize } from '../game';

interface EventLogProps {
  readonly events: readonly GameEvent[];
  readonly grid: GridSize;
}

export function EventLog({ events, grid }: EventLogProps) {
  const endRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [events.length]);

  return (
    <section className="panel event-log" aria-labelledby="log-heading">
      <h2 id="log-heading">Journal</h2>
      <ol aria-live="polite">
        {events.map((event, index) => {
          const { text, tone } = narrate(event, grid);
          return (
            <li key={index} className={`tone--${tone}`} ref={index === events.length - 1 ? endRef : undefined}>
              {text}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
