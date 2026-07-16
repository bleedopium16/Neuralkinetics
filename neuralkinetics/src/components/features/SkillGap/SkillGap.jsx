import { useState } from 'react';
import { motion } from 'motion/react';
import { extractPdfText } from '../../../lib/pdf.js';
import { skillGap } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import {
  UploadZone, BackButton, ScoreHeader, BulletList, ChipRow, ResultShell,
} from '../shared/FeatureUI.jsx';
import ResultActions from '../shared/ResultActions.jsx';

const PRIORITY_COLORS = { high: '#b42318', medium: '#b54708', low: '#067647' };

export default function SkillGap() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [role, setRole] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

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

  const runGap = async () => {
    if (role.trim().length < 2) { setError('Enter a target role.'); return; }
    try {
      setError(''); setStatus('analyzing');
      const gap = await skillGap(resumeText, role);
      setResult(gap); setStatus('done');
      logRun({ workspaceId: 'resume', featureId: 'skill-gap', featureLabel: 'Skill Gap Analysis', result: gap });
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const reset = () => { setStatus('idle'); setResumeText(''); setRole(''); setFileName(''); setResult(null); setError(''); };

  if (status === 'done' && result) {
    return (
      <ResultShell>
        <BackButton onClick={reset} label="Analyze another" />
        <ResultActions entry={{ workspaceId: 'resume', featureId: 'skill-gap', featureLabel: 'Skill Gap Analysis', result: result }} />
        <ScoreHeader score={result.readiness} text={result.summary} />
        <ChipRow title={`Skills You Have (for ${result.role})`} chips={result.haveSkills} />
        <div className="fu-block">
          <p className="fu-block-title">Skill Gaps</p>
          <div className="fu-items">
            {result.gapSkills?.map((g, i) => (
              <motion.div
                key={i}
                className="fu-item fu-item--nodot"
                style={{ paddingLeft: 16 }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05, ease: EASE }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <strong style={{ fontWeight: 600 }}>{g.skill}</strong>
                  <span style={{
                    fontSize: 10, fontWeight: 600, textTransform: 'uppercase',
                    letterSpacing: '0.05em', color: PRIORITY_COLORS[g.priority] || '#111',
                    border: `1px solid ${PRIORITY_COLORS[g.priority] || '#ccc'}33`,
                    borderRadius: 999, padding: '2px 8px',
                  }}>{g.priority}</span>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{g.why}</span>
              </motion.div>
            ))}
          </div>
        </div>
        <BulletList title="Learning Path" items={result.learningPath} tone="info" />
      </ResultShell>
    );
  }

  return (
    <div className="fu">
      <UploadZone
        status={status === 'ready' ? 'idle' : status}
        fileName={fileName} error={error} onFile={handleFile}
        hint="Step 1 — upload your resume PDF"
        loadingLabel="Finding your skill gaps…"
      />
      {(status === 'ready' || status === 'analyzing') && (
        <>
          {fileName && <p className="fu-muted">✓ {fileName}</p>}
          <div className="fu-field">
            <label className="fu-label">Step 2 — target role</label>
            <input
              className="fu-input"
              placeholder="e.g. Senior Frontend Engineer"
              value={role}
              onChange={(e) => { setRole(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && runGap()}
              disabled={status === 'analyzing'}
            />
          </div>
          {status === 'error' && error && <div className="fu-error">{error}</div>}
          <button className="fu-submit" onClick={runGap} disabled={status === 'analyzing'}>
            {status === 'analyzing' ? 'Analyzing…' : 'Analyze skill gap'}
          </button>
        </>
      )}
    </div>
  );
}
