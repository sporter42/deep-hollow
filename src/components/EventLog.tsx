import { useEffect, useRef } from 'react';
import { narrate, type GameEvent, type GridSize } from '../game';

interface EventLogProps {
  readonly events: readonly GameEvent[];
  readonly grid: GridSize;
}

export function EventLog({ events, grid }: EventLogProps) {
  const listRef = useRef<HTMLOListElement>(null);

  /** Keeps the newest entry in view by scrolling the list itself, never the page. */
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [events.length]);

  return (
    <section className="panel event-log" aria-labelledby="log-heading">
      <h2 id="log-heading">Journal</h2>
      <ol ref={listRef} aria-live="polite">
        {events.map((event, index) => {
          const { text, tone } = narrate(event, grid);
          return (
            <li key={index} className={`tone--${tone}`}>
              {text}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
