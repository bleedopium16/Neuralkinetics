import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, X, Trash2, ArrowLeft, Star, History as HistoryIcon } from 'lucide-react';
import { useHistory } from '../../context/HistoryContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { EASE } from '../../animations/variants.js';
import EmptyState from '../features/shared/EmptyState.jsx';
import ResultViewer from './ResultViewer.jsx';
import './HistoryBar.css';

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function HistoryBar() {
  const { entries, clearHistory } = useHistory();
  const { favorites, unpin } = useFavorites();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('history'); // 'history' | 'favorites'
  const [viewing, setViewing] = useState(null);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const list = tab === 'history' ? entries : favorites;

  const switchTab = (t) => { setTab(t); setConfirmingClear(false); };

  const close = () => { setOpen(false); setViewing(null); setConfirmingClear(false); };

  const handleClear = () => {
    clearHistory();
    toast('History cleared', 'success');
    setConfirmingClear(false);
  };

  const handleUnpin = (id, e) => {
    e.stopPropagation();
    unpin(id);
    toast('Removed from favorites', 'info');
  };

  return (
    <>
      <button className="hb-trigger" type="button" onClick={() => setOpen(true)} aria-label="View history">
        <Clock size={16} strokeWidth={2} aria-hidden="true" />
        {entries.length > 0 && <span className="hb-badge">{entries.length}</span>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="hb-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={close}
          >
            <motion.aside
              className="hb-panel"
              initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              {viewing ? (
                <>
                  <div className="hb-head">
                    <button className="hb-back" onClick={() => setViewing(null)}>
                      <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" /> Back
                    </button>
                    <button className="hb-close" onClick={close} aria-label="Close">
                      <X size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="hb-view">
                    <p className="hb-view-title">{viewing.featureLabel}</p>
                    <p className="hb-view-time">{timeAgo(viewing.at)}</p>
                    {tab === 'favorites' && (
                      <button
                        className="hb-remove-fav"
                        onClick={() => { handleUnpin(viewing.id, { stopPropagation: () => {} }); setViewing(null); }}
                      >
                        <Star size={13} fill="currentColor" strokeWidth={2} /> Remove from favorites
                      </button>
                    )}
                    <ResultViewer entry={viewing} />
                  </div>
                </>
              ) : (
                <>
                  <div className="hb-head">
                    <div className="hb-tabs">
                      <button className={`hb-tab ${tab === 'history' ? 'hb-tab--on' : ''}`} onClick={() => switchTab('history')}>
                        <HistoryIcon size={14} strokeWidth={2} /> History
                      </button>
                      <button className={`hb-tab ${tab === 'favorites' ? 'hb-tab--on' : ''}`} onClick={() => switchTab('favorites')}>
                        <Star size={14} strokeWidth={2} /> Favorites
                      </button>
                    </div>
                    <button className="hb-close" onClick={close} aria-label="Close">
                      <X size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  {list.length === 0 ? (
                    <EmptyState
                      icon={tab === 'history' ? Clock : Star}
                      title={tab === 'history' ? 'No history yet' : 'No favorites yet'}
                      subtitle={tab === 'history'
                        ? 'Run any AI feature and it will appear here. Log in to save across devices.'
                        : 'Star a result to pin it here for quick access later.'}
                    />
                  ) : (
                    <>
                      <div className="hb-list">
                        {list.map((e) => (
                          <button key={e.id} className="hb-item" onClick={() => setViewing(e)}>
                            <div className="hb-item-main">
                              <span className="hb-item-label">{e.featureLabel}</span>
                              <span className="hb-item-time">{timeAgo(e.at)}</span>
                            </div>
                            {tab === 'favorites' && (
                              <span className="hb-unpin" onClick={(ev) => handleUnpin(e.id, ev)} title="Remove">
                                <Star size={14} fill="currentColor" strokeWidth={2} />
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      {tab === 'history' && (
                        confirmingClear ? (
                          <div className="hb-confirm">
                            <span className="hb-confirm-text">Clear all history? This can't be undone.</span>
                            <div className="hb-confirm-actions">
                              <button className="hb-confirm-yes" onClick={handleClear}>Yes, clear it</button>
                              <button className="hb-confirm-no" onClick={() => setConfirmingClear(false)}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <button className="hb-clear" onClick={() => setConfirmingClear(true)}>
                            <Trash2 size={13} strokeWidth={2} aria-hidden="true" /> Clear history
                          </button>
                        )
                      )}
                    </>
                  )}
                </>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
