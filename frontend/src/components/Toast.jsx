export default function Toast({ toasts, onClose }) {
  function getIcon(type) {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  }

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(function (toast) {
        return (
          <div
            key={toast.id}
            className={'toast toast-' + toast.type + (toast.exiting ? ' toast-exit' : '')}
          >
            <span className="toast-icon">{getIcon(toast.type)}</span>
            <div className="toast-content">
              <div className="toast-title">{toast.title}</div>
              {toast.message && <div className="toast-message">{toast.message}</div>}
            </div>
            <button className="toast-close" onClick={function () { onClose(toast.id); }}>×</button>
          </div>
        );
      })}
    </div>
  );
}
