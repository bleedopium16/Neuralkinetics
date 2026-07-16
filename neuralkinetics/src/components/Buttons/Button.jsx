import './Button.css';

/**
 * Pill button. variant: "primary" (black) | "secondary" (outlined).
 */
export default function Button({ variant = 'primary', children, ...props }) {
  return (
    <button className={`btn btn--${variant}`} type="button" {...props}>
      {children}
    </button>
  );
}
