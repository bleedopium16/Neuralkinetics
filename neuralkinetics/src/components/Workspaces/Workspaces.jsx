import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { EASE } from '../../animations/variants.js';
import { WORKSPACES } from '../../data/workspaces.js';
import './Workspaces.css';

const reveal = (delay = 0) => ({
  initial: { y: 24, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, delay, ease: EASE },
});

export default function Workspaces() {
  // Which workspace's info panel is open (null = none). Opens on click.
  const [active, setActive] = useState(null);
  const activeWs = WORKSPACES.find((w) => w.id === active) || null;

  return (
    <section className="workspaces" id="workspaces">
      <motion.div className="workspaces__header" {...reveal(0)}>
        <p className="section-eyebrow">
          <span className="section-eyebrow__dot" aria-hidden="true" />
          Full Capabilities
        </p>
        <h2 className="section-heading">
          Everything each
          <br />
          workspace can do.
        </h2>
        <p className="section-sub">
          Click a workspace to see what each of its features does.
        </p>
      </motion.div>

      {/* Original giant blocks */}
      <div className="workspaces__list">
        {WORKSPACES.map((w, i) => (
          <motion.article
            className="ws"
            key={w.id}
            {...reveal(0.05 * i)}
            onClick={() => setActive(w.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActive(w.id); }
            }}
            role="button"
            tabIndex={0}
            aria-label={`View ${w.name} features`}
          >
            <div className="ws__intro">
              <div className="ws__icon">
                <w.icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="ws__name">{w.name}</h3>
              <p className="ws__builds">
                Helps you build <span>{w.builds}</span>.
              </p>
              <p className="ws__desc">{w.description}</p>
            </div>

            <div className="ws__caps">
              <p className="ws__caps-label">{w.capabilities.length} capabilities</p>
              <ul className="ws__caps-grid">
                {w.capabilities.map((c) => (
                  <li className="ws__cap" key={c}>
                    <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Info panel — opens when a block is clicked, explains each feature */}
      <AnimatePresence>
        {activeWs && (
          <motion.div
            className="ws-info"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={() => setActive(null)}
          >
            <motion.div
              className="ws-info__card"
              initial={{ y: 24, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 24, scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="ws-info__close" onClick={() => setActive(null)} aria-label="Close">
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="ws-info__head">
                <div className="ws-info__icon">
                  <activeWs.icon size={22} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="ws-info__name">{activeWs.name}</h3>
                  <p className="ws-info__builds">Helps you build <span>{activeWs.builds}</span></p>
                </div>
              </div>

              <p className="ws-info__desc">{activeWs.description}</p>

              <p className="ws-info__label">Its {activeWs.features.length} features</p>
              <div className="ws-info__features">
                {activeWs.features.map((f) => (
                  <div className="ws-info__feature" key={f.id}>
                    <div className="ws-info__feature-head">
                      <span className="ws-info__feature-name">{f.label}</span>
                      {f.live
                        ? <span className="ws-info__badge ws-info__badge--live"><Check size={11} strokeWidth={2.5} /> Live</span>
                        : <span className="ws-info__badge">Soon</span>}
                    </div>
                    <p className="ws-info__feature-desc">{f.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
