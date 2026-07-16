import { motion } from 'motion/react';
import { Upload, FileText, Loader2, ArrowLeft } from 'lucide-react';
import { EASE } from '../../../animations/variants.js';
import './FeatureUI.css';

/** PDF upload dropzone with built-in loading + error display. */
export function UploadZone({ status, fileName, error, onFile, hint, loadingLabel }) {
  const busy = status === 'reading' || status === 'analyzing';
  return (
    <>
      <label className={`fu-drop ${busy ? 'fu-drop--busy' : ''}`}>
        <input
          type="file"
          accept="application/pdf"
          className="fu-file"
          disabled={busy}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {busy ? (
          <div className="fu-center">
            <Loader2 className="fu-spin" size={22} aria-hidden="true" />
            <span>{status === 'reading' ? 'Reading your PDF…' : loadingLabel}</span>
            {fileName && <span className="fu-muted">{fileName}</span>}
          </div>
        ) : (
          <div className="fu-center">
            <div className="fu-icon"><Upload size={20} strokeWidth={1.75} aria-hidden="true" /></div>
            <span className="fu-title">Upload your resume</span>
            <span className="fu-muted">{hint}</span>
          </div>
        )}
      </label>
      {status === 'error' && (
        <div className="fu-error">
          <FileText size={14} strokeWidth={2} aria-hidden="true" />
          {error}
        </div>
      )}
    </>
  );
}

/** Back button for returning from a result to the input view. */
export function BackButton({ onClick, label = 'Start over' }) {
  return (
    <button className="fu-back" type="button" onClick={onClick}>
      <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
      {label}
    </button>
  );
}

/** Big score + verdict header used across features. */
export function ScoreHeader({ score, text }) {
  return (
    <div className="fu-score-row">
      <div className="fu-score">
        <span className="fu-score-num">{score}</span>
        <span className="fu-score-max">/100</span>
      </div>
      <p className="fu-verdict">{text}</p>
    </div>
  );
}

/** A titled list of bullet items. */
export function BulletList({ title, items, tone = 'info' }) {
  if (!items?.length) return null;
  return (
    <div className="fu-block">
      <p className={`fu-block-title fu-block-title--${tone}`}>{title}</p>
      <ul className="fu-items">
        {items.map((item, i) => (
          <li className="fu-item" key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/** A titled row of chips. */
export function ChipRow({ title, chips }) {
  if (!chips?.length) return null;
  return (
    <div className="fu-block">
      <p className="fu-block-title">{title}</p>
      <div className="fu-chips">
        {chips.map((c) => <span className="fu-chip" key={c}>{c}</span>)}
      </div>
    </div>
  );
}

/** Fade-in wrapper for result views. */
export function ResultShell({ children }) {
  return (
    <motion.div
      className="fu"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
