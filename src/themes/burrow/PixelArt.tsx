interface PixelArtProps {
  readonly rows: readonly string[];
  readonly palette: Readonly<Record<string, string>>;
  /** The size of one pixel in SVG units. */
  readonly pixel?: number;
}

/**
 * Draws a picture from rows of characters, one square pixel per character, centred on the
 * origin. Each character is looked up in `palette`; any character not in it is see-through.
 */
export function PixelArt({ rows, palette, pixel = 2 }: PixelArtProps) {
  const width = Math.max(...rows.map((row) => row.length)) * pixel;
  const height = rows.length * pixel;
  const rects = rows.flatMap((row, y) =>
    runs(row)
      .filter(({ char }) => char in palette)
      .map(({ char, start, length }) => (
        <rect
          key={`${y}-${start}`}
          x={start * pixel}
          y={y * pixel}
          width={length * pixel}
          height={pixel}
          fill={palette[char]}
        />
      )),
  );
  return (
    <g transform={`translate(${-width / 2} ${-height / 2})`} shapeRendering="crispEdges" pointerEvents="none">
      {rects}
    </g>
  );
}

interface Run {
  readonly char: string;
  readonly start: number;
  length: number;
}

/** Splits a row into runs of the same character, so each run is drawn as one rectangle. */
function runs(row: string): Run[] {
  const result: Run[] = [];
  [...row].forEach((char, index) => {
    const last = result.at(-1);
    if (last?.char === char) last.length++;
    else result.push({ char, start: index, length: 1 });
  });
  return result;
}
