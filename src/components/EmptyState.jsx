// EmptyState — Shown when no data is available
function EmptyState({ icon = '🎬', title, description, action }) {
  return (
    <div className="empty-state animate-fade-in">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {action && action}
    </div>
  );
}

export default EmptyState;
