import { useState } from 'react';
import { motion } from 'motion/react';
import { Send } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { askDoc } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import DocUpload from '../shared/DocUpload.jsx';
import { BackButton } from '../shared/FeatureUI.jsx';
import './AskDoc.css';

export default function AskDoc() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle'); // idle|reading|ready|error
  const [fileName, setFileName] = useState('');
  const [docText, setDocText] = useState('');
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState([]); // { question, answer, quotes, found }
  const [asking, setAsking] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStatus('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 100) { setStatus('error'); setError("Couldn't read enough text. Is it a scan?"); return; }
      setDocText(text); setStatus('ready');
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const ask = async () => {
    if (question.trim().length < 3 || asking) return;
    const q = question.trim();
    setQuestion(''); setAsking(true);
    try {
      const res = await askDoc(docText, q);
      const entry = { question: q, answer: res.answer, quotes: res.relevantQuotes, found: res.foundInDocument };
      setThread((t) => [...t, entry]);
      logRun({ workspaceId: 'document', featureId: 'ask-questions', featureLabel: 'Ask Questions', result: { ...entry, doc: fileName } });
    } catch (e) {
      setThread((t) => [...t, { question: q, answer: e.message, quotes: [], found: false, isError: true }]);
    } finally { setAsking(false); }
  };

  const reset = () => { setStatus('idle'); setFileName(''); setDocText(''); setThread([]); setQuestion(''); setError(''); };

  if (status === 'ready') {
    return (
      <div className="ask">
        <BackButton onClick={reset} label="New document" />
        <p className="fu-muted">✓ {fileName} — ask anything about it</p>

        <div className="ask-thread">
          {thread.map((t, i) => (
            <div key={i} className="ask-exchange">
              <div className="ask-q">{t.question}</div>
              <motion.div
                className="ask-a"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                {!t.found && !t.isError && <span className="ask-notfound">Not found in document</span>}
                {t.answer}
                {t.quotes?.length > 0 && (
                  <div className="ask-quotes">
                    {t.quotes.map((q, j) => <span key={j} className="ask-quote">“{q}”</span>)}
                  </div>
                )}
              </motion.div>
            </div>
          ))}
          {asking && <div className="ask-a ask-thinking">Searching the document…</div>}
        </div>

        <div className="ask-input-row">
          <input
            className="ask-input"
            placeholder="Ask a question about the document…"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask()}
            disabled={asking}
          />
          <button className="ask-send" onClick={ask} disabled={asking || !question.trim()} aria-label="Ask">
            <Send size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>Upload a document, then ask it anything.</p>
      <DocUpload status={status} fileName={fileName} error={error} onFile={handleFile}
        hint="PDF — then type your questions" loadingLabel="Reading…" />
    </div>
  );
}
