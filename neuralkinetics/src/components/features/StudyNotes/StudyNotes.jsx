import { useState } from 'react';
import { extractPdfText } from '../../../lib/pdf.js';
import { studyNotes } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import DocUpload from '../shared/DocUpload.jsx';
import { BackButton, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

export default function StudyNotes() {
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
      const notes = await studyNotes(text);
      setResult(notes); setStatus('done');
      logRun({ workspaceId: 'document', featureId: 'study-notes', featureLabel: 'Study Notes', result: notes });
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const reset = () => { setStatus('idle'); setFileName(''); setResult(null); setError(''); };

  if (status === 'done' && result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="New notes" />
        <ResultActions entry={{ workspaceId: 'document', featureId: 'study-notes', featureLabel: 'Study Notes', result: result }} />
        <div className="fu-block">
          <p className="fu-block-title">{result.topic}</p>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-muted)' }}>{result.summary}</p>
        </div>
        {result.notes?.map((group, i) => (
          <BulletList key={i} title={group.heading} items={group.points} tone="info" />
        ))}
        {result.definitions?.length > 0 && (
          <div className="fu-block">
            <p className="fu-block-title">Key Terms</p>
            <div className="fu-items">
              {result.definitions.map((d, i) => (
                <div className="fu-item fu-item--nodot" style={{ paddingLeft: 16 }} key={i}>
                  <strong style={{ fontWeight: 600 }}>{d.term}</strong>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13.5, display: 'block', marginTop: 2 }}>{d.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>Turn any document into clean, organized study notes.</p>
      <DocUpload status={status} fileName={fileName} error={error} onFile={handleFile}
        hint="PDF — textbooks, lectures, articles" loadingLabel="Making notes…" />
    </div>
  );
}
