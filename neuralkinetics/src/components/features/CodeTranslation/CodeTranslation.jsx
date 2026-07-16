import { useState } from 'react';
import { translateCode } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import CodeInput from '../shared/CodeInput.jsx';
import CodeBlock from '../shared/CodeBlock.jsx';
import { BackButton, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

const TARGETS = ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin'];

export default function CodeTranslation() {
  const { logRun } = useHistory();
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('Auto-detect');
  const [target, setTarget] = useState('Python');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const run = async () => {
    if (code.trim().length < 10) { setError('Paste a bit more code.'); return; }
    try {
      setError(''); setBusy(true);
      const lang = language === 'Auto-detect' ? '' : language;
      const translation = await translateCode(code, lang, target);
      setResult(translation);
      logRun({ workspaceId: 'developer', featureId: 'code-translate', featureLabel: 'Code Translation', result: translation });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const reset = () => { setResult(null); setCode(''); setError(''); };

  if (result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Translate other code" />
        <ResultActions entry={{ workspaceId: 'developer', featureId: 'code-translate', featureLabel: 'Code Translation', result: result }} />
        <p className="dev-intro">{result.fromLanguage} → {result.toLanguage}</p>
        <CodeBlock code={result.translatedCode} language={(result.toLanguage || '').toLowerCase()} filename={`translated.${result.toLanguage}`} />
        <BulletList title="Translation Notes" items={result.notes} tone="info" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p className="dev-intro">Translate code from one language to another, idiomatically.</p>
      <CodeInput
        code={code} setCode={setCode} language={language} setLanguage={setLanguage}
        onSubmit={run} busy={busy} error={error}
        submitLabel={`Translate to ${target}`} loadingLabel="Translating…"
      />
      <div className="fu-field">
        <label className="fu-label">Target language</label>
        <select className="fu-input" value={target} onChange={(e) => setTarget(e.target.value)} disabled={busy}>
          {TARGETS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
    </div>
  );
}
