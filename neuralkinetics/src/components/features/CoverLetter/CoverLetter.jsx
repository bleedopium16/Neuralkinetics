import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { coverLetter } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { UploadZone, BackButton, BulletList, ResultShell } from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

export default function CoverLetter() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [jobText, setJobText] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStatus('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 50) { setStatus('error'); setError("Couldn't read enough text from that PDF."); return; }
      setResumeText(text); setStatus('ready');
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const runCover = async () => {
    try {
      setError(''); setStatus('analyzing');
      const cover = await coverLetter(resumeText, jobText);
      setResult(cover); setStatus('done');
      logRun({ workspaceId: 'resume', featureId: 'cover-letter', featureLabel: 'Cover Letter Generator', result: cover });
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(result.coverLetter); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  const reset = () => { setStatus('idle'); setResumeText(''); setJobText(''); setFileName(''); setResult(null); setError(''); };

  if (status === 'done' && result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Generate another" />
        <ResultActions entry={{ workspaceId: 'resume', featureId: 'cover-letter', featureLabel: 'Cover Letter Generator', result: result }} />
        <div style={{
          background: 'var(--off-white)', border: '1px solid var(--border-light)',
          borderRadius: 16, padding: 24, whiteSpace: 'pre-wrap',
          fontSize: 14, lineHeight: 1.7, color: 'var(--black)',
        }}>
          {result.coverLetter}
        </div>
        <button className="fu-submit" onClick={copy} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy cover letter</>}
        </button>
        <BulletList title="Personalization Tips" items={result.tips} tone="info" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <UploadZone
        status={status === 'ready' ? 'idle' : status}
        fileName={fileName} error={error} onFile={handleFile}
        hint="Step 1 — upload your resume PDF"
        loadingLabel="Writing your cover letter…"
      />
      {(status === 'ready' || status === 'analyzing') && (
        <>
          {fileName && <p className="fu-muted">✓ {fileName}</p>}
          <div className="fu-field">
            <label className="fu-label">Step 2 — job description (optional)</label>
            <textarea
              className="fu-textarea"
              placeholder="Paste the job posting for a tailored letter, or leave blank…"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              disabled={status === 'analyzing'}
            />
          </div>
          {status === 'error' && error && <div className="fu-error">{error}</div>}
          <button className="fu-submit" onClick={runCover} disabled={status === 'analyzing'}>
            {status === 'analyzing' ? 'Writing…' : 'Generate cover letter'}
          </button>
        </>
      )}
    </div>
  );
}
