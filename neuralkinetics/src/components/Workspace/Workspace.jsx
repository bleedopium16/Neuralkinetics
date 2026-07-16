import { motion } from 'motion/react';
import { EASE } from '../../animations/variants.js';
import './Workspace.css';

const reveal = (delay = 0) => ({
  initial: { y: 24, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, delay, ease: EASE },
});

/** One mock floating window in the stack. */
function FloatingWindow({ className, title, float, children }) {
  return (
    <motion.div
      className={`fwindow ${className}`}
      animate={{ y: [0, float, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="fwindow__bar">
        <span className="fwindow__dot" />
        <span className="fwindow__dot" />
        <span className="fwindow__dot" />
        <span className="fwindow__title">{title}</span>
      </div>
      <div className="fwindow__body">{children}</div>
    </motion.div>
  );
}

export default function Workspace() {
  return (
    <section className="workspace">
      <div className="workspace__inner">
        <motion.div className="workspace__copy" {...reveal(0)}>
          <p className="section-eyebrow">
            <span className="section-eyebrow__dot" aria-hidden="true" />
            One Connected Ecosystem
          </p>
          <h2 className="section-heading">
            They don't just
            <br />
            coexist. They connect.
          </h2>
          <p className="section-sub">
            Extract skills from a document into your resume. Turn code into
            documentation, then summarize it. Each workspace feeds the next —
            one connected intelligence, not three separate tools.
          </p>
        </motion.div>

        <motion.div className="workspace__visual" {...reveal(0.15)} aria-hidden="true">
          <FloatingWindow className="fwindow--back" title="Document AI" float={-6}>
            <span className="skel skel--w90" />
            <span className="skel skel--w70" />
            <span className="skel skel--w80" />
          </FloatingWindow>

          <FloatingWindow className="fwindow--mid" title="Developer AI" float={8}>
            <span className="skel skel--w80" />
            <span className="skel skel--w50" />
            <span className="skel skel--w90" />
          </FloatingWindow>

          <FloatingWindow className="fwindow--front" title="Resume AI" float={-10}>
            <span className="skel skel--w70" />
            <span className="skel skel--w90" />
            <span className="skel skel--w60" />
            <span className="skel skel--w80" />
          </FloatingWindow>
        </motion.div>
      </div>
    </section>
  );
}
