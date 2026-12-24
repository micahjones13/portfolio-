import { BAYER_SIZE, ditherFadeMask } from '../lib/dither';

const ROWS = 16;
const CELL = 5;
const MASK = ditherFadeMask(ROWS, CELL);

/** Dissolves a colour field into the section next to it. */
const DitherEdge = ({ flip = false, className = 'bg-signal' }: { flip?: boolean; className?: string }) => (
  <div
    aria-hidden="true"
    className={className}
    style={{
      height: ROWS * CELL,
      transform: flip ? 'scaleY(-1)' : undefined,
      maskImage: MASK,
      WebkitMaskImage: MASK,
      maskSize: `${BAYER_SIZE * CELL}px ${ROWS * CELL}px`,
      WebkitMaskSize: `${BAYER_SIZE * CELL}px ${ROWS * CELL}px`,
    }}
  />
);

export default DitherEdge;
