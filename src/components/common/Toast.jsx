// src/components/common/Toast.jsx
export default function ToastContainer({ toasts, removeToast }) {
  if (!toasts || toasts.length === 0) return null;

  const icons = {
    success: 'bi-check-circle-fill',
    warning: 'bi-exclamation-triangle-fill',
    error: 'bi-x-circle-fill',
    info: 'bi-info-circle-fill'
  };

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}>
      {toasts.map(toast => (
        <div 
          key={toast.id} 
          className={`db-toast ${toast.type} show`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            minWidth: '300px',
          }}
        >
          <i className={`bi ${icons[toast.type] || icons.success}`} />
          {toast.message}
          <button 
            onClick={() => removeToast(toast.id)}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
              opacity: 0.7,
            }}
          >
            <i className="bi bi-x" />
          </button>
        </div>
      ))}
    </div>
  );
}