import { useRef } from 'react';
import { Loader2, Upload } from 'lucide-react';
import './CodeInput.css';

const LANGUAGES = [
  'Auto-detect', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#',
  'Go', 'Rust', 'PHP', 'Ruby', 'SQL', 'HTML', 'CSS', 'Other',
];

// Map common file extensions to a language label for the picker.
const EXT_LANG = {
  js: 'JavaScript', jsx: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript',
  py: 'Python', java: 'Java', cpp: 'C++', cc: 'C++', c: 'C++', cs: 'C#',
  go: 'Go', rs: 'Rust', php: 'PHP', rb: 'Ruby', sql: 'SQL', html: 'HTML', css: 'CSS',
};

/**
 * Reusable code input: paste OR upload a code file, plus a language picker.
 * The developer equivalent of the resume UploadZone.
 */
export default function CodeInput({
  code, setCode, language, setLanguage,
  onSubmit, busy, error, submitLabel = 'Run', loadingLabel = 'Working…',
  placeholder = 'Paste your code here, or upload a file…',
}) {
  const fileRef = useRef(null);

  // Read an uploaded code file as text into the textarea.
  const handleFile = async (file) => {
    if (!file) return;
    const text = await file.text();
    setCode(text);
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (EXT_LANG[ext]) setLanguage(EXT_LANG[ext]);
  };

  return (
    <div className="ci">
      <div className="ci-toolbar">
        <select
          className="ci-lang"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={busy}
        >
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>

        <button
          className="ci-upload"
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
        >
          <Upload size={13} strokeWidth={2} aria-hidden="true" /> Upload file
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".js,.jsx,.ts,.tsx,.py,.java,.cpp,.cc,.c,.cs,.go,.rs,.php,.rb,.sql,.html,.css,.txt"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <textarea
        className="ci-code"
        placeholder={placeholder}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        disabled={busy}
        spellCheck={false}
      />

      {error && <div className="ci-error">{error}</div>}

      <button className="ci-submit" onClick={onSubmit} disabled={busy || !code.trim()}>
        {busy ? (
          <><Loader2 className="ci-spin" size={16} aria-hidden="true" /> {loadingLabel}</>
        ) : submitLabel}
      </button>
    </div>
  );
}
