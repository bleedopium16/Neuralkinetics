import { useState } from 'react';
import { Download, Star, FileText, FileType } from 'lucide-react';
import { exportTxt, exportPdf } from '../../../lib/export.js';
import { useFavorites } from '../../../context/FavoritesContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import './ResultActions.css';

/**
 * A small action bar for any result: Export (txt/pdf) + Favorite.
 * Drop <ResultActions entry={{workspaceId, featureId, featureLabel, result}} />
 * at the top of a result view.
 */
export default function ResultActions({ entry }) {
  const { pin } = useFavorites();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinned, setPinned] = useState(false);

  const doExport = (fmt) => {
    setMenuOpen(false);
    try {
      if (fmt === 'txt') exportTxt(entry.featureLabel, entry.result);
      else exportPdf(entry.featureLabel, entry.result);
      toast(`Downloaded as ${fmt.toUpperCase()}`, 'success');
    } catch {
      toast('Export failed', 'error');
    }
  };

  const doPin = async () => {
    if (pinned) return;
    const saved = await pin(entry);
    if (saved) { setPinned(true); toast('Saved to favorites', 'success'); }
    else toast('Log in to save favorites', 'warning');
  };

  return (
    <div className="ra-bar">
      <div className="ra-export">
        <button className="ra-btn" onClick={() => setMenuOpen((o) => !o)}>
          <Download size={14} strokeWidth={2} /> Export
        </button>
        {menuOpen && (
          <div className="ra-menu">
            <button className="ra-menu-item" onClick={() => doExport('txt')}>
              <FileText size={14} /> Text (.txt)
            </button>
            <button className="ra-menu-item" onClick={() => doExport('pdf')}>
              <FileType size={14} /> PDF (.pdf)
            </button>
          </div>
        )}
      </div>

      <button className={`ra-btn ${pinned ? 'ra-btn--pinned' : ''}`} onClick={doPin}>
        <Star size={14} strokeWidth={2} fill={pinned ? 'currentColor' : 'none'} />
        {pinned ? 'Saved' : 'Favorite'}
      </button>
    </div>
  );
}
