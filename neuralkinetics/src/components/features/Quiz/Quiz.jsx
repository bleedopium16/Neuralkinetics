import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { makeQuiz } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import DocUpload from '../shared/DocUpload.jsx';
import { BackButton, ScoreHeader, ResultShell } from '../shared/FeatureUI.jsx';
import './Quiz.css';

export default function Quiz() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle');
  const [fileName, setFileName] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({}); // { questionIndex: chosenIndex }
  const [submitted, setSubmitted] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStatus('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 100) { setStatus('error'); setError("Couldn't read enough text. Is it a scan?"); return; }
      setStatus('analyzing');
      const q = await makeQuiz(text);
      setQuiz(q); setAnswers({}); setSubmitted(false); setStatus('done');
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const reset = () => { setStatus('idle'); setFileName(''); setQuiz(null); setError(''); setAnswers({}); setSubmitted(false); };

  const choose = (qi, oi) => {
    if (submitted) return;
    setAnswers((a) => ({ ...a, [qi]: oi }));
  };

  const score = quiz ? quiz.questions.reduce((s, q, i) => s + (answers[i] === q.correctIndex ? 1 : 0), 0) : 0;
  const total = quiz?.questions.length || 0;
  const allAnswered = quiz && Object.keys(answers).length === total;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((score / total) * 100);
    logRun({ workspaceId: 'document', featureId: 'quiz', featureLabel: 'Quiz', result: { topic: quiz.topic, score, total, pct } });
  };

  if (status === 'done' && quiz) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="New quiz" />
        <p className="quiz-topic">{quiz.topic}</p>

        {submitted && (
          <ScoreHeader score={Math.round((score / total) * 100)} text={`You scored ${score} out of ${total}.`} />
        )}

        <div className="quiz-list">
          {quiz.questions.map((q, qi) => (
            <div className="quiz-q" key={qi}>
              <p className="quiz-q-text">{qi + 1}. {q.question}</p>
              <div className="quiz-options">
                {q.options.map((opt, oi) => {
                  const chosen = answers[qi] === oi;
                  const isCorrect = oi === q.correctIndex;
                  let cls = 'quiz-opt';
                  if (submitted) {
                    if (isCorrect) cls += ' quiz-opt--correct';
                    else if (chosen) cls += ' quiz-opt--wrong';
                  } else if (chosen) cls += ' quiz-opt--chosen';
                  return (
                    <button key={oi} className={cls} onClick={() => choose(qi, oi)} disabled={submitted}>
                      <span>{opt}</span>
                      {submitted && isCorrect && <Check size={15} strokeWidth={2.5} />}
                      {submitted && chosen && !isCorrect && <X size={15} strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <motion.p
                  className="quiz-explain"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {q.explanation}
                </motion.p>
              )}
            </div>
          ))}
        </div>

        {!submitted && (
          <button className="fu-submit" onClick={submit} disabled={!allAnswered}>
            {allAnswered ? 'Submit answers' : `Answer all ${total} questions`}
          </button>
        )}
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>Generate an interactive quiz from any document and test yourself.</p>
      <DocUpload status={status} fileName={fileName} error={error} onFile={handleFile}
        hint="PDF — study material, chapters" loadingLabel="Building quiz…" />
    </div>
  );
}
