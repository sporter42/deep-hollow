import { useEffect, useRef } from 'react';
import { roomLabel, type GameEvent, type GridSize, type RoomId } from '../game';
import { useTheme } from '../themes';
import { EVENT_TONES } from './tones';

interface EventLogProps {
  readonly events: readonly GameEvent[];
  readonly grid: GridSize;
}

export function EventLog({ events, grid }: EventLogProps) {
  const { text } = useTheme().theme;
  const label = (room: RoomId) => roomLabel(grid, room);
  const listRef = useRef<HTMLOListElement>(null);

  /** Keeps the newest entry in view by scrolling the list itself, never the page. */
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [events.length]);

  return (
    <section className="panel event-log" aria-labelledby="log-heading">
      <h2 id="log-heading">{text.journalHeading}</h2>
      <ol ref={listRef} aria-live="polite">
        {events.map((event, index) => (
          <li key={index} className={`tone--${EVENT_TONES[event.type]}`}>
            {text.narrate(event, label)}
          </li>
        ))}
      </ol>
    </section>
  );
}
