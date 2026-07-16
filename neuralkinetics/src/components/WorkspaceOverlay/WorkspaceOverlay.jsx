import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { WORKSPACES } from '../../data/workspaces.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { EASE } from '../../animations/variants.js';
import FeatureHub from '../FeatureHub/FeatureHub.jsx';
import './WorkspaceOverlay.css';

export default function WorkspaceOverlay() {
  const { activeId, closeWorkspace } = useWorkspace();
  const workspace = WORKSPACES.find((w) => w.id === activeId) || null;
  const isOpen = Boolean(workspace);

  // Close on Escape, and lock background scroll while the overlay is open.
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e) => {
      if (e.key === 'Escape') closeWorkspace();
    };
    window.addEventListener('keydown', onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeWorkspace]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={closeWorkspace}
          role="dialog"
          aria-modal="true"
          aria-label={`${workspace.name} workspace`}
        >
          <motion.div
            className="overlay__window"
            initial={{ y: 24, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 24, scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title bar — mac-style dots + close */}
            <div className="overlay__bar">
              <div className="overlay__dots" aria-hidden="true">
                <span className="overlay__dot" />
                <span className="overlay__dot" />
                <span className="overlay__dot" />
              </div>
              <span className="overlay__bar-title">{workspace.name}</span>
              <button
                className="overlay__close"
                type="button"
                onClick={closeWorkspace}
                aria-label="Close workspace"
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="overlay__body">
              <div className="overlay__intro">
                <div className="overlay__icon">
                  <workspace.icon size={22} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h2 className="overlay__name">{workspace.name}</h2>
                <p className="overlay__builds">
                  Helps you build <span>{workspace.builds}</span>.
                </p>
                <p className="overlay__desc">{workspace.description}</p>
              </div>

              <FeatureHub workspace={workspace} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
