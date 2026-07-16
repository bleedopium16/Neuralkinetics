import { useState } from 'react';
import { extractPdfText } from '../../../lib/pdf.js';
import { matchJob } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import {
  UploadZone, BackButton, ScoreHeader, BulletList, ChipRow, ResultShell,
} from '../shared/FeatureUI.jsx';

/**
 * Two-input feature: resume PDF + job description.
 *
 * Fixed state model:
 *   step   : 'upload' | 'job' | 'done'   (which screen we're on)
 *   busy   : 'reading' | 'matching' | null  (is something loading)
 *   error  : string                       (shown without hiding the form)
 *
 * Separating "which step" from "loading/error" means an error never hides the
 * job-description box — you can read the message and simply retry.
 */
export default function JobMatch() {
  const { logRun } = useHistory();
  const [step, setStep] = useState('upload');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [jobText, setJobText] = useState('');
  const [result, setResult] = useState(null);

  // Step 1: read the PDF into text, then move to the job step.
  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setBusy('reading');
      const text = await extractPdfText(file);
      if (text.length < 50) { setBusy(null); setError("Couldn't read enough text from that PDF."); return; }
      setResumeText(text);
      setBusy(null);
      setStep('job');
    } catch (e) {
      setBusy(null);
      setError(e.message || 'Failed to read the PDF.');
    }
  };

  // Step 2: run the match with resume + job.
  const runMatch = async () => {
    if (jobText.trim().length < 30) {
      setError('Please paste a longer job description (at least a few lines).');
      return;
    }
    try {
      setError(''); setBusy('matching');
      const match = await matchJob(resumeText, jobText);
      setResult(match);
      setBusy(null);
      setStep('done');
      logRun({ workspaceId: 'resume', featureId: 'jd-match', featureLabel: 'Job Description Matching', result: match });
    } catch (e) {
      setBusy(null); // stay on the job step so the user can retry
      setError(e.message || 'Matching failed. Please try again.');
    }
  };

  const reset = () => {
    setStep('upload'); setBusy(null); setError('');
    setResumeText(''); setJobText(''); setFileName(''); setResult(null);
  };

  // ---------- RESULT ----------
  if (step === 'done' && result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Match another" />
        <ScoreHeader score={result.matchScore} text={result.verdict} />
        <ChipRow title="Matching Skills" chips={result.matchingSkills} />
        <ChipRow title="Missing Skills" chips={result.missingSkills} />
        <BulletList title="Recommendations" items={result.recommendations} tone="info" />
      </ResultShell>
    );
  }

  // ---------- STEP 1: UPLOAD ----------
  if (step === 'upload') {
    return (
      <div className="fu">
        <UploadZone
          status={busy === 'reading' ? 'reading' : error ? 'error' : 'idle'}
          fileName={fileName}
          error={error}
          onFile={handleFile}
          hint="Step 1 — upload your resume PDF"
          loadingLabel="Reading your resume…"
        />
      </div>
    );
  }

  // ---------- STEP 2: JOB DESCRIPTION ----------
  return (
    <div className="fu">
      <p className="fu-muted">✓ {fileName}</p>
      <div className="fu-field">
        <label className="fu-label">Step 2 — paste the job description</label>
        <textarea
          className="fu-textarea"
          placeholder="Paste the full job posting here…"
          value={jobText}
          onChange={(e) => { setJobText(e.target.value); if (error) setError(''); }}
          disabled={busy === 'matching'}
        />
      </div>

      {error && <div className="fu-error">{error}</div>}

      <button className="fu-submit" onClick={runMatch} disabled={busy === 'matching'}>
        {busy === 'matching' ? 'Matching…' : 'Match to job'}
      </button>

      <button
        className="fu-back"
        type="button"
        onClick={reset}
        style={{ marginTop: 4 }}
      >
        Upload a different resume
      </button>
    </div>
  );
}
