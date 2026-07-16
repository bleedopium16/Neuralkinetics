import { useState } from 'react';
import { motion } from 'motion/react';
import { explainCode } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import CodeInput from '../shared/CodeInput.jsx';
import { BackButton, BulletList, ChipRow, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

export default function CodeExplanation() {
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
      const explanation = await explainCode(code, lang);
      setResult(explanation);
      logRun({ workspaceId: 'developer', featureId: 'code-explain', featureLabel: 'Code Explanation', result: explanation });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const reset = () => { setResult(null); setCode(''); setError(''); };

  if (result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Explain other code" />
        <ResultActions entry={{ workspaceId: 'developer', featureId: 'code-explain', featureLabel: 'Code Explanation', result: result }} />
        <div className="fu-block">
          <p className="fu-block-title">Overview · {result.language}</p>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--black)' }}>{result.overview}</p>
        </div>

        {result.walkthrough?.length > 0 && (
          <div className="fu-block">
            <p className="fu-block-title">Walkthrough</p>
            <div className="fu-items">
              {result.walkthrough.map((w, i) => (
                <motion.div
                  key={i}
                  className="fu-item fu-item--nodot"
                  style={{ paddingLeft: 16 }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05, ease: EASE }}
                >
                  <strong style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>{w.part}</strong>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>{w.explanation}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <ChipRow title="Key Concepts" chips={result.keyConcepts} />
        {result.note && <BulletList title="Note" items={[result.note]} tone="warn" />}
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)', marginBottom: 4 }}>
        Paste any code and get a clear, plain-language explanation of what it does.
      </p>
      <CodeInput
        code={code} setCode={setCode}
        language={language} setLanguage={setLanguage}
        onSubmit={run} busy={busy} error={error}
        submitLabel="Explain code" loadingLabel="Reading your code…"
        placeholder="Paste the code you want explained…"
      />
    </div>
  );
}
