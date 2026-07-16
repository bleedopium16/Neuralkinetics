import Logo from '../Logo/Logo.jsx';
import './SiteFooter.css';

const LINKS = ['Resume Intelligence', 'Developer Intelligence', 'Document Intelligence'];

export default function SiteFooter() {
  return (
    <div className="site-footer-band"><footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Logo />
          <p className="site-footer__tag">One workspace. Infinite intelligence.</p>
        </div>
        <nav className="site-footer__links" aria-label="Modules">
          {LINKS.map((l) => (
            <span className="site-footer__link" key={l}>
              {l}
            </span>
          ))}
        </nav>
      </div>
      <div className="site-footer__base">
        <span>© 2026 NeuralKinetics</span>
        <span>Designed for focus.</span>
      </div>
    </footer></div>
  );
}
