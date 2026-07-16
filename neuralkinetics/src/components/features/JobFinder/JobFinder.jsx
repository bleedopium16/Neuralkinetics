import { useState } from 'react';
import { motion } from 'motion/react';
import { Upload, Loader2, ExternalLink, MapPin, Building2, Sparkles, Briefcase, GraduationCap, CheckCircle2 } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { findJobs } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import Skeleton from '../shared/Skeleton.jsx';
import EmptyState from '../shared/EmptyState.jsx';
import './JobFinder.css';

export default function JobFinder() {
  const { logRun } = useHistory();

  // Left-panel form fields
  const [jobType, setJobType] = useState('job'); // job | internship
  const [workMode, setWorkMode] = useState('any'); // any | remote | onsite | hybrid
  const [city, setCity] = useState('');
  const [keywords, setKeywords] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState(null); // null=not searched yet, []=no results

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setError('Please upload a PDF resume.'); return; }
    try {
      setError(''); setFileName(file.name);
      const text = await extractPdfText(file);
      if (text.length < 50) { setError("Couldn't read enough text from that PDF."); setFileName(''); return; }
      setResumeText(text);
    } catch (e) { setError(e.message); }
  };

  const search = async () => {
    if (!resumeText) { setError('Please upload your resume first.'); return; }
    try {
      setError(''); setBusy(true); setJobs(null);
      const results = await findJobs({ resumeText, keywords, city, workMode, jobType });
      setJobs(results);
      if (results.length > 0) {
        logRun({
          workspaceId: 'resume', featureId: 'job-finder', featureLabel: 'Job & Internship Finder',
          result: { count: results.length, top: results.slice(0, 3).map((j) => `${j.title} @ ${j.company}`), filters: { jobType, workMode, city, keywords } },
        });
      }
    } catch (e) { setError(e.message); setJobs(null); }
    finally { setBusy(false); }
  };

  return (
    <div className="jf">
      {/* LEFT PANEL — inputs */}
      <div className="jf-left">
        <div className="jf-field">
          <label className="jf-label">Looking for</label>
          {/* Segmented control with an animated sliding highlight */}
          <div className="jf-seg" role="tablist">
            <motion.span
              className="jf-seg-slider"
              animate={{ x: jobType === 'job' ? 0 : '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
            <button
              role="tab"
              className={`jf-seg-btn ${jobType === 'job' ? 'jf-seg-btn--on' : ''}`}
              onClick={() => setJobType('job')}
            >
              <Briefcase size={15} strokeWidth={2} /> Jobs
            </button>
            <button
              role="tab"
              className={`jf-seg-btn ${jobType === 'internship' ? 'jf-seg-btn--on' : ''}`}
              onClick={() => setJobType('internship')}
            >
              <GraduationCap size={16} strokeWidth={2} /> Internships
            </button>
          </div>
        </div>

        <div className="jf-field">
          <label className="jf-label">Work mode</label>
          <select className="jf-input" value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
            <option value="any">Any</option>
            <option value="remote">Remote</option>
            <option value="onsite">On-site</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        <div className="jf-field">
          <label className="jf-label">City</label>
          <input className="jf-input" placeholder="e.g. Mumbai" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>

        <div className="jf-field">
          <label className="jf-label">Role / keywords</label>
          <input className="jf-input" placeholder="e.g. React developer" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
        </div>

        <div className="jf-field">
          <label className="jf-label">Resume</label>
          <label className={`jf-upload ${fileName ? 'jf-upload--done' : ''}`}>
            <input type="file" accept="application/pdf" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files?.[0])} />
            {fileName ? <CheckCircle2 size={15} strokeWidth={2} /> : <Upload size={15} strokeWidth={2} />}
            {fileName ? fileName : 'Upload resume PDF'}
          </label>
        </div>

        {error && <div className="jf-error">{error}</div>}

        <button className="jf-search" onClick={search} disabled={busy}>
          {busy ? <><Loader2 className="jf-spin" size={16} /> Searching…</> : <><Sparkles size={15} /> Find best matches</>}
        </button>
      </div>

      {/* DIVIDER between input and output */}
      <div className="jf-divider" aria-hidden="true" />

      {/* RIGHT PANEL — results */}
      <div className="jf-right">
        {busy && (
          <div className="jf-loading">
            <Skeleton variant="default" />
            <Skeleton variant="default" />
          </div>
        )}

        {!busy && jobs === null && (
          <EmptyState icon={Building2} title="Your matches will appear here"
            subtitle="Fill in the filters, upload your resume, and we'll find and rank the best-fitting roles for you." />
        )}

        {!busy && jobs?.length === 0 && (
          <EmptyState icon={Building2} title="No jobs found"
            subtitle="Try broadening your filters — a different city, fewer keywords, or 'Any' work mode." />
        )}

        {!busy && jobs?.length > 0 && (
          <div className="jf-results">
            <p className="jf-results-label">{jobs.length} matches · best fit first</p>
            {jobs.map((job, i) => (
              <motion.a
                key={i}
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="jf-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04, ease: EASE }}
              >
                <div className="jf-card-head">
                  <div>
                    <h4 className="jf-card-title">{job.title}</h4>
                    <p className="jf-card-company"><Building2 size={12} /> {job.company}</p>
                  </div>
                  {job.fitScore != null && (
                    <div className="jf-fit">
                      <span className="jf-fit-num">{job.fitScore}</span>
                      <span className="jf-fit-label">fit</span>
                    </div>
                  )}
                </div>
                <div className="jf-card-meta">
                  {job.location && <span><MapPin size={11} /> {job.location}</span>}
                  {job.salary && <span>{job.salary}</span>}
                </div>
                {job.reason && <p className="jf-card-reason">{job.reason}</p>}
                <span className="jf-card-apply">View & apply <ExternalLink size={12} /></span>
              </motion.a>
            ))}
            <p className="jf-disclaimer">Links open the original posting. You apply directly on the job site.</p>
          </div>
        )}
      </div>
    </div>
  );
}