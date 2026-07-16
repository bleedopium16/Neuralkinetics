import { useState } from 'react';
import { generateTests } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import CodeInput from '../shared/CodeInput.jsx';
import CodeBlock from '../shared/CodeBlock.jsx';
import { BackButton, BulletList, ChipRow, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

export default function UnitTests() {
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
      const tests = await generateTests(code, lang);
      setResult(tests);
      logRun({ workspaceId: 'developer', featureId: 'unit-tests', featureLabel: 'Unit Test Generator', result: tests });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const reset = () => { setResult(null); setCode(''); setError(''); };

  if (result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Test other code" />
        <ResultActions entry={{ workspaceId: 'developer', featureId: 'unit-tests', featureLabel: 'Unit Test Generator', result: result }} />
        <ChipRow title="Framework" chips={[result.framework]} />
        <CodeBlock code={result.testCode} language={(result.language || '').toLowerCase()} filename={`tests.${result.framework || 'test'}`} />
        <BulletList title="What These Tests Cover" items={result.covers} tone="good" />
        <BulletList title="Notes" items={result.notes} tone="info" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p className="dev-intro">Generate runnable unit tests for your code.</p>
      <CodeInput
        code={code} setCode={setCode} language={language} setLanguage={setLanguage}
        onSubmit={run} busy={busy} error={error}
        submitLabel="Generate tests" loadingLabel="Writing tests…"
      />
    </div>
  );
}
