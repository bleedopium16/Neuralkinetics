import { useState } from 'react';
import ResultActions from '../shared/ResultActions.jsx';
import { motion } from 'motion/react';
import { Upload, FileText, Loader2, ArrowLeft } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { atsScore } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import './AtsScore.css';

/**
 * ATS Score feature. Same upload→extract→AI→result flow as Resume Analysis,
 * but the result is a score + per-category BREAKDOWN (a richer output shape).
 */
export default function AtsScore() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle'); // idle|reading|analyzing|done|error
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setStatus('error');
      setError('Please upload a PDF file.');
      return;
    }
    try {
      setFileName(file.name);
      setError('');
      setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 50) {
        setStatus('error');
        setError("Couldn't read enough text from that PDF. Is it a scan?");
        return;
      }
      setStatus('analyzing');
      const ats = await atsScore(text);
      setResult(ats);
      setStatus('done');
      logRun({ workspaceId: 'resume', featureId: 'ats-score', featureLabel: 'ATS Score Analysis', result: ats });
    } catch (err) {
      setStatus('error');
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  const reset = () => {
    setStatus('idle');
    setResult(null);
    setError('');
    setFileName('');
  };

  const busy = status === 'reading' || status === 'analyzing';

  // ---------- RESULTS ----------
  if (status === 'done' && result) {
    return (
      <motion.div
        className="ats"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <button className="ats__back" type="button" onClick={reset}>
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Check another
        </button>

        <div className="ats__score-row">
          <div className="ats__score">
            <span className="ats__score-num">{result.atsScore}</span>
            <span className="ats__score-max">/100</span>
          </div>
          <p className="ats__verdict">{result.verdict}</p>
        </div>

        {/* Category breakdown — each with its own mini bar */}
        <div className="ats__cats">
          {result.categories?.map((c) => (
            <div className="ats__cat" key={c.name}>
              <div className="ats__cat-head">
                <span className="ats__cat-name">{c.name}</span>
                <span className="ats__cat-score">{c.score}</span>
              </div>
              <div className="ats__bar">
                <motion.div
                  className="ats__bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${c.score}%` }}
                  transition={{ duration: 0.7, ease: EASE }}
                />
              </div>
              <p className="ats__cat-note">{c.note}</p>
            </div>
          ))}
        </div>

        {result.missingKeywords?.length > 0 && (
          <div className="ats__block">
            <p className="ats__block-title">Missing Keywords</p>
            <div className="ats__chips">
              {result.missingKeywords.map((k) => (
                <span className="ats__chip" key={k}>{k}</span>
              ))}
            </div>
          </div>
        )}

        {result.quickFixes?.length > 0 && (
          <div className="ats__block">
            <p className="ats__block-title">Quick Fixes</p>
            <ul className="ats__fixes">
              {result.quickFixes.map((f, i) => (
                <li className="ats__fix" key={i}>{f}</li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    );
  }

  // ---------- UPLOAD / LOADING / ERROR ----------
  return (
    <div className="ats">
      <label className={`ats__drop ${busy ? 'ats__drop--busy' : ''}`}>
        <input
          type="file"
          accept="application/pdf"
          className="ats__file"
          disabled={busy}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {busy ? (
          <div className="ats__loading">
            <Loader2 className="ats__spin" size={22} aria-hidden="true" />
            <span>{status === 'reading' ? 'Reading your PDF…' : 'Scanning like an ATS…'}</span>
            {fileName && <span className="ats__filename">{fileName}</span>}
          </div>
        ) : (
          <div className="ats__prompt">
            <div className="ats__icon">
              <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <span className="ats__title">Upload your resume</span>
            <span className="ats__hint">We'll score it the way hiring software does</span>
          </div>
        )}
      </label>

      {status === 'error' && (
        <div className="ats__error">
          <FileText size={14} strokeWidth={2} aria-hidden="true" />
          {error}
        </div>
      )}
    </div>
  );
}
