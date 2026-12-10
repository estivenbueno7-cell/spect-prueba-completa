import { useEffect, useRef, useState } from 'react';

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6l1 14h10l1-14" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );
}

export default function TaskItem({ task, busy, fresh, onComplete, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const cancelRef = useRef(null);
  const deleteRef = useRef(null);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  function cancelDelete() {
    setConfirming(false);
    deleteRef.current?.focus();
  }

  return (
    <li className={`task${task.completed ? ' task--done' : ''}`} aria-busy={busy || undefined}>
      <div className="task__main">
        <h3 className="task__title">{task.title}</h3>
        {task.description && <p className="task__desc">{task.description}</p>}
      </div>

      <div className="task__actions">
        {task.completed ? (
          <span className={`stamp${fresh ? ' stamp--fresh' : ''}`} role="img" aria-label="Tarea hecha">
            <span aria-hidden="true">Hecha</span>
          </span>
        ) : (
          <button
            type="button"
            className="btn btn--outline btn--sm"
            disabled={busy}
            onClick={() => onComplete(task.id)}
            aria-label={`Marcar hecha: ${task.title}`}
          >
            {busy ? 'Guardando…' : 'Marcar hecha'}
          </button>
        )}
        <button
          type="button"
          ref={deleteRef}
          className="icon-btn"
          disabled={busy}
          onClick={() => setConfirming(true)}
          aria-label={`Eliminar tarea: ${task.title}`}
          aria-expanded={confirming}
        >
          <TrashIcon />
        </button>
      </div>

      {confirming && (
        <div className="task__confirm" role="group" aria-label="Confirmar eliminación">
          <span>¿Eliminar esta tarea?</span>
          <button
            type="button"
            className="btn btn--danger btn--sm"
            disabled={busy}
            onClick={() => onDelete(task.id)}
          >
            Eliminar
          </button>
          <button type="button" ref={cancelRef} className="btn btn--neutral btn--sm" onClick={cancelDelete}>
            Cancelar
          </button>
        </div>
      )}
    </li>
  );
}
