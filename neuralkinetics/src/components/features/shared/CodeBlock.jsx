import { useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import hljs from 'highlight.js/lib/common';
import 'highlight.js/styles/github.css';
import './CodeBlock.css';

/**
 * Displays code with syntax highlighting + a copy button.
 * `language` is optional; highlight.js auto-detects if omitted.
 */
export default function CodeBlock({ code, language, filename }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (ref.current) {
      // Remove the "already highlighted" flag so re-renders re-highlight.
      ref.current.removeAttribute('data-highlighted');
      ref.current.className = language ? `language-${language}` : '';
      ref.current.textContent = code;
      hljs.highlightElement(ref.current);
    }
  }, [code, language]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="cb">
      <div className="cb-bar">
        <span className="cb-name">{filename || language || 'code'}</span>
        <button className="cb-copy" type="button" onClick={copy}>
          {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
        </button>
      </div>
      <pre className="cb-pre"><code ref={ref} /></pre>
    </div>
  );
}
