import './Logo.css';

/**
 * Brand mark: two rounded rectangles rotated -35deg,
 * paired with the NeuralKinetics wordmark (desktop only).
 */
export default function Logo() {
  return (
    <a href="/" className="logo" aria-label="NeuralKinetics home">
      <svg
        className="logo__mark"
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g transform="rotate(-35 13 13)">
          <rect x="4.5" y="7" width="17" height="5.5" rx="2.75" fill="#111111" />
          <rect x="4.5" y="14" width="17" height="5.5" rx="2.75" fill="#111111" />
        </g>
      </svg>
      <span className="logo__brand">NeuralKinetics</span>
    </a>
  );
}
