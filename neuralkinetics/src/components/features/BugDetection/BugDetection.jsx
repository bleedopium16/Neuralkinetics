import { useState } from 'react';
import { motion } from 'motion/react';
import { Bug } from 'lucide-react';
import { detectBugs } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import CodeInput from '../shared/CodeInput.jsx';
import { BackButton, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

const SEV_COLOR = { high: '#b42318', medium: '#b54708', low: '#067647' };

export default function BugDetection() {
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
      const bugs = await detectBugs(code, lang);
      setResult(bugs);
      logRun({ workspaceId: 'developer', featureId: 'bug-detect', featureLabel: 'Bug Detection', result: bugs });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const reset = () => { setResult(null); setCode(''); setError(''); };

  if (result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Check other code" />
        <ResultActions entry={{ workspaceId: 'developer', featureId: 'bug-detect', featureLabel: 'Bug Detection', result: result }} />
        <div className="fu-score-row">
          <div className="fu-score">
            <span className="fu-score-num">{result.bugsFound}</span>
          </div>
          <p className="fu-verdict">{result.summary}</p>
        </div>
        {result.bugs?.length > 0 && (
          <div className="fu-block">
            <p className="fu-block-title">Bugs Found</p>
            <div className="fu-items">
              {result.bugs.map((b, i) => {
                const color = SEV_COLOR[b.severity] || '#111';
                return (
                  <motion.div
                    key={i}
                    className="fu-item fu-item--nodot"
                    style={{ paddingLeft: 16, borderLeft: `3px solid ${color}` }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05, ease: EASE }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Bug size={14} style={{ color }} aria-hidden="true" />
                      <span style={{
                        fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
                        color, border: `1px solid ${color}33`, borderRadius: 999, padding: '2px 8px',
                      }}>{b.severity}</span>
                      {b.line && <code style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.line}</code>}
                    </div>
                    <div style={{ fontSize: 13.5, marginBottom: 4 }}>{b.problem}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}><strong style={{ color: 'var(--black)' }}>Fix:</strong> {b.fix}</div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
        <BulletList title="Edge Cases to Consider" items={result.edgeCases} tone="warn" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p className="dev-intro">Find likely bugs and edge cases before they bite.</p>
      <CodeInput
        code={code} setCode={setCode} language={language} setLanguage={setLanguage}
        onSubmit={run} busy={busy} error={error}
        submitLabel="Find bugs" loadingLabel="Hunting bugs…"
      />
    </div>
  );
}
