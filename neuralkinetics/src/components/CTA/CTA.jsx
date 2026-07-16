import { motion } from 'motion/react';
import Button from '../Buttons/Button.jsx';
import { EASE } from '../../animations/variants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import './CTA.css';

export default function CTA() {
  const { user, openAuth } = useAuth();

  const handleLaunch = () => {
    if (!user) openAuth();
    else document.getElementById('modules')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="cta">
      <motion.div
        className="cta__inner"
        initial={{ y: 24, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <h2 className="cta__heading">
          Your workspace
          <br />
          is waiting.
        </h2>
        <p className="cta__sub">
          One place. Three specialists. Zero friction.
        </p>
        <Button variant="primary" onClick={handleLaunch}>Launch Workspace</Button>
      </motion.div>
    </section>
  );
}
