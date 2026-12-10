export default function Notice({ kind, children, onDismiss }) {
  return (
    <div className={`notice notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <p>{children}</p>
      <button type="button" className="notice__close" onClick={onDismiss}>
        Cerrar
      </button>
    </div>
  );
}
