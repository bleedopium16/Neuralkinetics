import { motion } from 'motion/react';
import { EASE } from '../../animations/variants.js';
import { WORKSPACES } from '../../data/workspaces.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import './Modules.css';

/** Mock floating-window preview inside each card — a quiet hint at the overlay UI to come. */
function CardPreview({ variant }) {
  return (
    <div className="card-preview" aria-hidden="true">
      <div className="card-preview__bar">
        <span className="card-preview__dot" />
        <span className="card-preview__dot" />
        <span className="card-preview__dot" />
      </div>
      <div className={`card-preview__body card-preview__body--${variant}`}>
        <span className="skel skel--w70" />
        <span className="skel skel--w90" />
        <span className="skel skel--w50" />
        <span className="skel skel--w80" />
      </div>
    </div>
  );
}

const revealMotion = (i) => ({
  initial: { y: 24, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, delay: i * 0.12, ease: EASE },
});

export default function Modules() {
  const { openWorkspace } = useWorkspace();

  return (
    <section className="modules-band"><div className="modules" id="modules">
      <motion.div className="modules__header" {...revealMotion(0)}>
        <p className="section-eyebrow">
          <span className="section-eyebrow__dot" aria-hidden="true" />
          AI Workspaces
        </p>
        <h2 className="section-heading">
          Three workspaces.
          <br />
          One intelligence.
        </h2>
        <p className="section-sub">
          Not three tools — three complete environments. Careers, software and
          knowledge, all inside one connected workspace.
        </p>
      </motion.div>

      <div className="modules__grid">
        {WORKSPACES.map((m, i) => {
          const featureCount = m.features?.length || 0;
          return (
            <motion.article
              className="module-card"
              key={m.id}
              {...revealMotion(i + 1)}
              onClick={() => openWorkspace(m.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openWorkspace(m.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Open ${m.name}`}
            >
              <CardPreview variant={i} />
              <div className="module-card__icon">
                <m.icon size={18} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="module-card__name">{m.name}</h3>
              <p className="module-card__tagline">{m.tagline}</p>
              <p className="module-card__desc">{m.description}</p>
              <div className="module-card__tags">
                {m.signature.map((t) => (
                  <span className="module-card__tag" key={t}>
                    {t}
                  </span>
                ))}
                <span className="module-card__tag module-card__tag--more">
                  {featureCount} features
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div></section>
  );
}
