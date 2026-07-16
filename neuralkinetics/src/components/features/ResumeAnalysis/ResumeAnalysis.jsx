import { useState } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, Loader2, ArrowLeft } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { analyzeResume } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import ResultActions from '../shared/ResultActions.jsx';
import './ResumeAnalysis.css';

/**
 * The first real AI feature: Resume Analysis.
 *
 * Flow (a small state machine):
 *   idle      → waiting for a PDF
 *   reading   → extracting text from the PDF (browser)
 *   analyzing → backend + Groq are thinking
 *   done      → show results
 *   error     → show a message, let the user retry
 */
export default function ResumeAnalysis() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle');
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

      // 1) Extract text in the browser.
      setStatus('reading');
      const text = await extractPdfText(file);

      if (text.length < 50) {
        setStatus('error');
        setError("Couldn't read enough text from that PDF. Is it a scan?");
        return;
      }

      // 2) Send text to the backend → Groq → structured analysis.
      setStatus('analyzing');
      const analysis = await analyzeResume(text);

      setResult(analysis);
      setStatus('done');
      logRun({ workspaceId: 'resume', featureId: 'resume-analysis', featureLabel: 'Resume Analysis', result: analysis });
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

  // ---------- RESULTS VIEW ----------
  if (status === 'done' && result) {
    return (
      <motion.div
        className="ra"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <button className="ra__back" type="button" onClick={reset}>
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Analyze another
        </button>
        <ResultActions entry={{ workspaceId: 'resume', featureId: 'resume-analysis', featureLabel: 'Resume Analysis', result }} />

        <div className="ra__score-row">
          <div className="ra__score">
            <span className="ra__score-num">{result.score}</span>
            <span className="ra__score-max">/100</span>
          </div>
          <p className="ra__summary">{result.summary}</p>
        </div>

        <ResultList title="Strengths" items={result.strengths} tone="good" />
        <ResultList title="Weaknesses" items={result.weaknesses} tone="warn" />
        <ResultList title="Suggestions" items={result.suggestions} tone="info" />
      </motion.div>
    );
  }

  // ---------- UPLOAD / LOADING / ERROR VIEW ----------
  return (
    <div className="ra">
      <label className={`ra__drop ${busy ? 'ra__drop--busy' : ''}`}>
        <input
          type="file"
          accept="application/pdf"
          className="ra__file"
          disabled={busy}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {busy ? (
          <div className="ra__loading">
            <Loader2 className="ra__spin" size={22} aria-hidden="true" />
            <span>
              {status === 'reading' ? 'Reading your PDF…' : 'Analyzing with AI…'}
            </span>
            {fileName && <span className="ra__filename">{fileName}</span>}
          </div>
        ) : (
          <div className="ra__prompt">
            <div className="ra__icon">
              <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <span className="ra__title">Upload your resume</span>
            <span className="ra__hint">Drop a PDF here or click to browse</span>
          </div>
        )}
      </label>

      {status === 'error' && (
        <div className="ra__error">
          <FileText size={14} strokeWidth={2} aria-hidden="true" />
          {error}
        </div>
      )}
    </div>
  );
}

function ResultList({ title, items, tone }) {
  return (
    <div className="ra__list">
      <p className={`ra__list-title ra__list-title--${tone}`}>{title}</p>
      <ul className="ra__items">
        {items?.map((item, i) => (
          <li className="ra__item" key={i}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
