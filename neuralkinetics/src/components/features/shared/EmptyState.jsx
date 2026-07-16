import './EmptyState.css';

/**
 * Friendly empty-state block. Pass an icon (lucide component), title, subtitle.
 */
export default function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="empty">
      {Icon && <div className="empty__icon"><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></div>}
      <p className="empty__title">{title}</p>
      {subtitle && <p className="empty__subtitle">{subtitle}</p>}
    </div>
  );
}
