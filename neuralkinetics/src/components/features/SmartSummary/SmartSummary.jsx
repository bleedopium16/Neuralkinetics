import { useState } from 'react';
import { extractPdfText } from '../../../lib/pdf.js';
import { summarizeDoc } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import DocUpload from '../shared/DocUpload.jsx';
import { BackButton, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

export default function SmartSummary() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStatus('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 100) { setStatus('error'); setError("Couldn't read enough text. Is it a scan?"); return; }
      setStatus('analyzing');
      const summary = await summarizeDoc(text);
      setResult(summary); setStatus('done');
      logRun({ workspaceId: 'document', featureId: 'smart-summary', featureLabel: 'Smart Summary', result: summary });
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const reset = () => { setStatus('idle'); setFileName(''); setResult(null); setError(''); };

  if (status === 'done' && result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Summarize another" />
        <ResultActions entry={{ workspaceId: 'document', featureId: 'smart-summary', featureLabel: 'Smart Summary', result: result }} />
        <div className="fu-block">
          <p className="fu-block-title">{result.title}</p>
          <p style={{ fontSize: 15, lineHeight: 1.6, fontWeight: 500 }}>{result.tldr}</p>
        </div>
        <BulletList title="Key Points" items={result.keyPoints} tone="info" />
        {result.sections?.length > 0 && (
          <div className="fu-block">
            <p className="fu-block-title">Section Summaries</p>
            <div className="fu-items">
              {result.sections.map((s, i) => (
                <div className="fu-item fu-item--nodot" style={{ paddingLeft: 16 }} key={i}>
                  <strong style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>{s.heading}</strong>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>{s.summary}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <BulletList title="Takeaways" items={result.takeaways} tone="good" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>Upload a document to get a clear, structured summary.</p>
      <DocUpload status={status} fileName={fileName} error={error} onFile={handleFile}
        hint="PDF — articles, reports, papers, notes" loadingLabel="Summarizing…" />
    </div>
  );
}
