/**
 * Ordered (Bayer) dithering: the shared texture behind the planet and the
 * section edges. Each cell holds a threshold in (0, 1); a pixel is "on" when
 * its value is greater than the threshold at that position.
 */
export const BAYER_SIZE = 8;

const buildMatrix = (size: number): number[][] => {
  if (size === 1) return [[0]];
  const half = size / 2;
  const prev = buildMatrix(half);
  const offsets = [
    [0, 2],
    [3, 1],
  ];
  return Array.from({ length: size }, (_, y) =>
    Array.from(
      { length: size },
      (_, x) =>
        4 * prev[y % half][x % half] +
        offsets[Math.floor(y / half)][Math.floor(x / half)],
    ),
  );
};

const MATRIX = buildMatrix(BAYER_SIZE).map((row) =>
  row.map((value) => (value + 0.5) / BAYER_SIZE ** 2),
);

export const threshold = (x: number, y: number) =>
  MATRIX[y % BAYER_SIZE][x % BAYER_SIZE];

/** A tileable SVG that fades from solid to empty, for use as a CSS mask. */
export const ditherFadeMask = (rows: number, cell: number): string => {
  let path = '';
  for (let y = 0; y < rows; y++) {
    const density = 1 - (y + 0.5) / rows;
    for (let x = 0; x < BAYER_SIZE; x++) {
      if (density > threshold(x, y)) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BAYER_SIZE * cell}" height="${rows * cell}" ` +
    `viewBox="0 0 ${BAYER_SIZE} ${rows}" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
