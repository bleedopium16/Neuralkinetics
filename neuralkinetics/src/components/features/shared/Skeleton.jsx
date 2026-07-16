import './Skeleton.css';

/**
 * Animated placeholder shapes shown while an AI result loads.
 * Mimics the shape of the result so the wait feels intentional and premium.
 */
export default function Skeleton({ variant = 'default' }) {
  if (variant === 'score') {
    return (
      <div className="sk">
        <div className="sk-row">
          <div className="sk-box sk-score" />
          <div className="sk-lines">
            <div className="sk-line sk-w80" />
            <div className="sk-line sk-w60" />
          </div>
        </div>
        <div className="sk-line sk-w40 sk-label" />
        <div className="sk-line sk-w90" />
        <div className="sk-line sk-w75" />
        <div className="sk-line sk-w85" />
      </div>
    );
  }

  // default: a few lines
  return (
    <div className="sk">
      <div className="sk-line sk-w50 sk-label" />
      <div className="sk-line sk-w90" />
      <div className="sk-line sk-w80" />
      <div className="sk-line sk-w85" />
      <div className="sk-line sk-w60" />
    </div>
  );
}
