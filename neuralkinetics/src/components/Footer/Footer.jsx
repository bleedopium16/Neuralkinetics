import { motion } from 'motion/react';
import Button from '../Buttons/Button.jsx';
import { footerMotion, riseMotion } from '../../animations/variants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import './Footer.css';

const MODULES = ['Resume Intelligence', 'Developer Intelligence', 'Document Intelligence'];

export default function Footer() {
  const { user, openAuth } = useAuth();

  const handleLaunch = () => {
    if (user) {
      document.getElementById('modules')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      openAuth();
    }
  };

  const scrollToCapabilities = () => {
    document.getElementById('workspaces')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.footer className="footer" {...footerMotion}>
      <div className="footer__inner">
        <div className="footer__left">
          <motion.p className="footer__subtitle" {...riseMotion(0.6)}>
            <span className="footer__dot" aria-hidden="true" />
            Intelligent AI Workspace
          </motion.p>

          <motion.h1 className="footer__heading" {...riseMotion(0.8, 20)}>
            One Workspace.
            <br />
            Infinite Intelligence.
          </motion.h1>

          <motion.div className="footer__actions" {...riseMotion(1.0)}>
            <Button variant="primary" onClick={handleLaunch}>Launch Workspace</Button>
            <Button variant="secondary" onClick={scrollToCapabilities}>
              View AI Modules
            </Button>
          </motion.div>
        </div>

        <div className="footer__right" aria-label="AI modules">
          {MODULES.map((name) => (
            <span key={name} className="footer__pill">
              {name}
            </span>
          ))}
        </div>
      </div>
    </motion.footer>
  );
}
