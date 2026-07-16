import { useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, AlertCircle, Lightbulb } from 'lucide-react';
import { reviewCode } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import CodeInput from '../shared/CodeInput.jsx';
import { BackButton, ScoreHeader, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';
import './CodeReview.css';

const SEV = {
  critical: { icon: AlertCircle, color: '#b42318', label: 'Critical' },
  warning: { icon: AlertTriangle, color: '#b54708', label: 'Warning' },
  suggestion: { icon: Lightbulb, color: '#067647', label: 'Suggestion' },
};

export default function CodeReview() {
  const { logRun } = useHistory();
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('Auto-detect');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const run = async () => {
    if (code.trim().length < 10) { setError('Paste a bit more code.'); return; }
    try {
      setError(''); setBusy(true);
      const lang = language === 'Auto-detect' ? '' : language;
      const review = await reviewCode(code, lang);
      setResult(review);
      logRun({ workspaceId: 'developer', featureId: 'code-review', featureLabel: 'AI Code Review', result: review });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const reset = () => { setResult(null); setCode(''); setError(''); };

  if (result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Review other code" />
        <ResultActions entry={{ workspaceId: 'developer', featureId: 'code-review', featureLabel: 'AI Code Review', result: result }} />
        <ScoreHeader score={result.score} text={result.summary} />
        <div className="cr-issues">
          {result.issues?.map((issue, i) => {
            const s = SEV[issue.severity] || SEV.suggestion;
            const Icon = s.icon;
            return (
              <motion.div
                key={i}
                className="cr-issue"
                style={{ borderLeftColor: s.color }}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05, ease: EASE }}
              >
                <div className="cr-issue-head">
                  <Icon size={15} strokeWidth={2} style={{ color: s.color }} aria-hidden="true" />
                  <span className="cr-issue-title">{issue.title}</span>
                  <span className="cr-sev" style={{ color: s.color, borderColor: `${s.color}33` }}>{s.label}</span>
                </div>
                <p className="cr-issue-detail">{issue.detail}</p>
                <p className="cr-issue-fix"><strong>Fix:</strong> {issue.fix}</p>
              </motion.div>
            );
          })}
        </div>
        <BulletList title="What's Done Well" items={result.positives} tone="good" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p className="dev-intro">Get a senior-level review with issues tagged by severity.</p>
      <CodeInput
        code={code} setCode={setCode} language={language} setLanguage={setLanguage}
        onSubmit={run} busy={busy} error={error}
        submitLabel="Review code" loadingLabel="Reviewing…"
      />
    </div>
  );
}
