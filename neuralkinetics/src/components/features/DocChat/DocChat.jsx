import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Loader2, Database } from 'lucide-react';
import { extractPdfText } from '../../../lib/pdf.js';
import { chatDoc } from '../../../lib/api.js';
import { useHistory } from '../../../context/HistoryContext.jsx';
import { EASE } from '../../../animations/variants.js';
import DocUpload from '../shared/DocUpload.jsx';
import { BackButton } from '../shared/FeatureUI.jsx';
import './DocChat.css';

export default function DocChat() {
  const { logRun } = useHistory();
  const [status, setStatus] = useState('idle'); // idle|reading|ready|error
  const [fileName, setFileName] = useState('');
  const [docText, setDocText] = useState('');
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]); // { role, text, meta? }
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { setStatus('error'); setError('Please upload a PDF file.'); return; }
    try {
      setFileName(file.name); setError(''); setStatus('reading');
      const text = await extractPdfText(file);
      if (text.length < 100) { setStatus('error'); setError("Couldn't read enough text. Is it a scan?"); return; }
      setDocText(text);
      setMessages([{ role: 'ai', text: `I've read "${file.name}". Ask me anything about it.` }]);
      setStatus('ready');
    } catch (e) { setStatus('error'); setError(e.message); }
  };

  const send = async () => {
    if (input.trim().length < 3 || thinking) return;
    const q = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setThinking(true);
    try {
      const res = await chatDoc(docText, q);
      setMessages((m) => [...m, {
        role: 'ai',
        text: res.answer,
        meta: `Searched ${res.chunksSearched} chunks · used ${res.chunksUsed}`,
        notFound: !res.foundInDocument,
      }]);
      logRun({ workspaceId: 'document', featureId: 'doc-chat', featureLabel: 'Document Chat', result: { question: q, answer: res.answer, doc: fileName } });
    } catch (e) {
      setMessages((m) => [...m, { role: 'ai', text: e.message, isError: true }]);
    } finally { setThinking(false); }
  };

  const reset = () => { setStatus('idle'); setFileName(''); setDocText(''); setMessages([]); setInput(''); setError(''); };

  if (status === 'ready') {
    return (
      <div className="dc">
        <BackButton onClick={reset} label="New document" />
        <div className="dc-badge"><Database size={12} strokeWidth={2} /> RAG · {fileName}</div>

        <div className="dc-chat" ref={scrollRef}>
          {messages.map((m, i) => (
            <div key={i} className={`dc-msg dc-msg--${m.role}`}>
              {m.role === 'ai' && m.notFound && <span className="dc-notfound">Not in document</span>}
              {m.text}
              {m.meta && <span className="dc-meta">{m.meta}</span>}
            </div>
          ))}
          {thinking && (
            <div className="dc-msg dc-msg--ai dc-thinking">
              <Loader2 className="dc-spin" size={14} /> Retrieving relevant sections…
            </div>
          )}
        </div>

        <div className="dc-input-row">
          <input
            className="dc-input"
            placeholder="Ask your document…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            disabled={thinking}
          />
          <button className="dc-send" onClick={send} disabled={thinking || !input.trim()} aria-label="Send">
            <Send size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fu">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>
        Chat with your document using retrieval (RAG) — it finds the relevant parts and answers from them.
      </p>
      <DocUpload status={status} fileName={fileName} error={error} onFile={handleFile}
        hint="PDF — then chat with it" loadingLabel="Reading…" />
    </div>
  );
}
