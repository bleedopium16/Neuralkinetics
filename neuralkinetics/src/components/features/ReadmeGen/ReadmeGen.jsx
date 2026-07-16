import { useState } from 'react';
import { generateReadme } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import CodeInput from '../shared/CodeInput.jsx';
import CodeBlock from '../shared/CodeBlock.jsx';
import { BackButton, ChipRow, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

export default function ReadmeGen() {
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
      const readme = await generateReadme(code, lang);
      setResult(readme);
      logRun({ workspaceId: 'developer', featureId: 'readme-gen', featureLabel: 'README Generator', result: readme });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const reset = () => { setResult(null); setCode(''); setError(''); };

  if (result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Generate another" />
        <ResultActions entry={{ workspaceId: 'developer', featureId: 'readme-gen', featureLabel: 'README Generator', result: result }} />
        <ChipRow title="Sections" chips={result.sections} />
        <CodeBlock code={result.readme} language="markdown" filename="README.md" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p className="dev-intro">Generate a polished README from your project code.</p>
      <CodeInput
        code={code} setCode={setCode} language={language} setLanguage={setLanguage}
        onSubmit={run} busy={busy} error={error}
        submitLabel="Generate README" loadingLabel="Writing README…"
      />
    </div>
  );
}
