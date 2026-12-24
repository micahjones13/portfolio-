import { PauseIcon, PlayIcon } from './Icons';

interface MotionToggleProps {
  playing: boolean;
  onToggle: () => void;
  /** What is being paused, for screen readers. */
  subject: string;
  className?: string;
}

const MotionToggle = ({ playing, onToggle, subject, className = '' }: MotionToggleProps) => (
  <button
    type="button"
    onClick={onToggle}
    className={`inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold hover:underline ${className}`}
  >
    {playing ? <PauseIcon /> : <PlayIcon />}
    {playing ? 'Pause' : 'Play'}
    <span className="sr-only"> {subject}</span>
  </button>
);

export default MotionToggle;
