import { Upload, FileText, Loader2 } from 'lucide-react';

/**
 * PDF upload zone for Document features. Same idea as the resume UploadZone,
 * but generic wording. Shows idle / reading / analyzing / error states.
 */
export default function DocUpload({ status, fileName, error, onFile, hint, loadingLabel }) {
  const busy = status === 'reading' || status === 'analyzing';
  return (
    <>
      <label className={`fu-drop ${busy ? 'fu-drop--busy' : ''}`}>
        <input
          type="file"
          accept="application/pdf"
          className="fu-file"
          disabled={busy}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {busy ? (
          <div className="fu-center">
            <Loader2 className="fu-spin" size={22} aria-hidden="true" />
            <span>{status === 'reading' ? 'Reading your document…' : loadingLabel}</span>
            {fileName && <span className="fu-muted">{fileName}</span>}
          </div>
        ) : (
          <div className="fu-center">
            <div className="fu-icon"><Upload size={20} strokeWidth={1.75} aria-hidden="true" /></div>
            <span className="fu-title">Upload a document</span>
            <span className="fu-muted">{hint}</span>
          </div>
        )}
      </label>
      {status === 'error' && (
        <div className="fu-error">
          <FileText size={14} strokeWidth={2} aria-hidden="true" />
          {error}
        </div>
      )}
    </>
  );
}
