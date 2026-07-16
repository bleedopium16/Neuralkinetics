import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { makeFlashcards } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import DocUpload from '../shared/DocUpload.jsx';
import { BackButton, ResultShell } from '../shared/FeatureUI.jsx';
import './Flashcards.css';

export default function Flashcards() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStatus('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 100) { setStatus('error'); setError("Couldn't read enough text. Is it a scan?"); return; }
      setStatus('analyzing');
      const fc = await makeFlashcards(text);
      setResult(fc); setIndex(0); setFlipped(false); setStatus('done');
      logRun({ workspaceId: 'document', featureId: 'flashcards', featureLabel: 'Flashcards', result: fc });
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const reset = () => { setStatus('idle'); setFileName(''); setResult(null); setError(''); setIndex(0); setFlipped(false); };

  const go = (dir) => {
    setFlipped(false);
    setIndex((i) => {
      const n = i + dir;
      if (n < 0) return result.cards.length - 1;
      if (n >= result.cards.length) return 0;
      return n;
    });
  };

  if (status === 'done' && result) {
    const card = result.cards[index];
    return (
      <ResultShell>
        <BackButton onClick={reset} label="New flashcards" />
        <p className="fc-topic">{result.topic}</p>
        <p className="fc-count">Card {index + 1} of {result.cards.length} · tap to flip</p>

        <div className={`fc-card ${flipped ? 'fc-card--flipped' : ''}`} onClick={() => setFlipped((f) => !f)}>
          <div className="fc-inner">
            <div className="fc-face fc-front">
              <span className="fc-side-label">Question</span>
              <p className="fc-text">{card.front}</p>
            </div>
            <div className="fc-face fc-back">
              <span className="fc-side-label">Answer</span>
              <p className="fc-text">{card.back}</p>
            </div>
          </div>
        </div>

        <div className="fc-controls">
          <button className="fc-nav" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft size={18} /></button>
          <button className="fc-flip" onClick={() => setFlipped((f) => !f)}><RotateCcw size={14} /> Flip</button>
          <button className="fc-nav" onClick={() => go(1)} aria-label="Next"><ChevronRight size={18} /></button>
        </div>
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>Generate flip-card flashcards to revise any document.</p>
      <DocUpload status={status} fileName={fileName} error={error} onFile={handleFile}
        hint="PDF — notes, chapters, articles" loadingLabel="Making flashcards…" />
    </div>
  );
}
