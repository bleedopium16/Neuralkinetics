import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Loader2 } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { interviewNext, interviewScore } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import { UploadZone, BackButton, ScoreHeader, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import './MockInterview.css';

const TOTAL = 10;

export default function MockInterview() {
  const { logRun } = useHistory();

  // Stages: idle → reading → interviewing → scoring → done → error
  const [stage, setStage] = useState('idle');
  const [fileName, setFileName] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [error, setError] = useState('');

  // The conversation: each item is { question, category, answer }
  const [history, setHistory] = useState([]);
  const [current, setCurrent] = useState(null); // the question awaiting an answer
  const [answer, setAnswer] = useState('');
  const [thinking, setThinking] = useState(false); // waiting on the AI
  const [result, setResult] = useState(null);

  const scrollRef = useRef(null);

  // Auto-scroll the chat to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history, current, thinking]);

  // 1) Upload resume → extract → get the first question.
  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStage('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStage('reading');
      const text = await extractPdfText(file);
      if (text.length < 50) { setStage('error'); setError("Couldn't read enough text from that PDF."); return; }
      setResumeText(text);
      setStage('interviewing');
      setThinking(true);
      const next = await interviewNext(text, []);
      setCurrent(next);
      setThinking(false);
    } catch (e) { setStage('error'); setError(e.message); setThinking(false); }
  };

  // 2) Submit an answer → record it → ask next OR score.
  const submitAnswer = async () => {
    if (!answer.trim() || thinking || !current) return;

    const answered = { question: current.question, category: current.category, answer: answer.trim() };
    const newHistory = [...history, answered];
    setHistory(newHistory);
    setAnswer('');
    setCurrent(null);

    // Was that the last question? Then score.
    if (newHistory.length >= TOTAL) {
      try {
        setStage('scoring'); setThinking(true);
        const res = await interviewScore(resumeText, newHistory);
        setResult(res); setStage('done'); setThinking(false);
        logRun({ workspaceId: 'resume', featureId: 'interview-qs', featureLabel: 'Mock Interview', result: res });
      } catch (e) { setStage('error'); setError(e.message); setThinking(false); }
      return;
    }

    // Otherwise get the next question.
    try {
      setThinking(true);
      const next = await interviewNext(resumeText, newHistory);
      setCurrent(next);
      setThinking(false);
    } catch (e) { setStage('error'); setError(e.message); setThinking(false); }
  };

  const reset = () => {
    setStage('idle'); setFileName(''); setResumeText(''); setError('');
    setHistory([]); setCurrent(null); setAnswer(''); setResult(null); setThinking(false);
  };

  // ---------- RESULTS ----------
  if (stage === 'done' && result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="New interview" />
        <ScoreHeader score={result.score} text={result.summary} />
        <BulletList title="Strengths" items={result.strengths} tone="good" />
        <BulletList title="Improvements" items={result.improvements} tone="warn" />
        <BulletList title="Tips for Next Time" items={result.tips} tone="info" />
      </ResultShell>
    );
  }

  // ---------- UPLOAD ----------
  if (stage === 'idle' || stage === 'reading' || stage === 'error') {
    return (
      <div className="fu">
        <p className="mi-intro">A 10-question mock interview based on your resume. Answer each question, and get scored at the end.</p>
        <UploadZone
          status={stage === 'error' ? 'error' : stage === 'reading' ? 'reading' : 'idle'}
          fileName={fileName} error={error} onFile={handleFile}
          hint="Upload your resume to start the interview"
          loadingLabel="Preparing your first question…"
        />
      </div>
    );
  }

  // ---------- CHAT (interviewing / scoring) ----------
  const answeredCount = history.length;
  const progress = stage === 'scoring' ? TOTAL : answeredCount;

  return (
    <div className="mi">
      <div className="mi-progress">
        <div className="mi-progress-track">
          <motion.div
            className="mi-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${(progress / TOTAL) * 100}%` }}
            transition={{ duration: 0.5, ease: EASE }}
          />
        </div>
        <span className="mi-progress-label">
          {stage === 'scoring' ? 'Scoring…' : `Question ${Math.min(answeredCount + 1, TOTAL)} of ${TOTAL}`}
        </span>
      </div>

      <div className="mi-chat" ref={scrollRef}>
        {history.map((h, i) => (
          <div key={i} className="mi-exchange">
            <div className="mi-bubble mi-bubble--ai">
              <span className="mi-cat">{h.category}</span>
              {h.question}
            </div>
            <div className="mi-bubble mi-bubble--user">{h.answer}</div>
          </div>
        ))}

        {current && (
          <motion.div
            className="mi-bubble mi-bubble--ai"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <span className="mi-cat">{current.category}</span>
            {current.question}
          </motion.div>
        )}

        {thinking && (
          <div className="mi-bubble mi-bubble--ai mi-thinking">
            <Loader2 className="mi-spin" size={15} aria-hidden="true" />
            {stage === 'scoring' ? 'Scoring your interview…' : 'Thinking…'}
          </div>
        )}
      </div>

      {stage === 'interviewing' && (
        <div className="mi-input-row">
          <textarea
            className="mi-input"
            placeholder={current ? 'Type your answer…' : 'Please wait…'}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitAnswer(); }
            }}
            disabled={!current || thinking}
            rows={2}
          />
          <button
            className="mi-send"
            onClick={submitAnswer}
            disabled={!current || thinking || !answer.trim()}
            aria-label="Send answer"
          >
            <Send size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
