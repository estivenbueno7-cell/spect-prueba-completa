import TaskItem from './TaskItem.jsx';

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'done', label: 'Hechas' },
];

function emptyMessage(filter, total) {
  if (total === 0) return 'Aún no tienes tareas. Escribe la primera arriba y te enviaremos un correo al guardarla.';
  if (filter === 'pending') return 'No te queda nada pendiente.';
  return 'Todavía no has marcado ninguna tarea como hecha.';
}

export default function TaskList({
  tasks,
  counts,
  filter,
  onFilterChange,
  loadState,
  loadError,
  onRetry,
  busyIds,
  freshId,
  onComplete,
  onDelete,
}) {
  return (
    <section className="sheet" aria-labelledby="list-title">
      <div className="list-head">
        <h2 id="list-title" className="h2">
          Mis tareas
        </h2>
        <div className="filters" role="group" aria-label="Filtrar tareas">
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={filter === id}
              onClick={() => onFilterChange(id)}
            >
              {label} <span className="chip__count">{counts[id]}</span>
            </button>
          ))}
        </div>
      </div>

      {loadState === 'loading' && (
        <ul className="tasks" aria-busy="true" aria-label="Cargando tareas">
          {[0, 1, 2].map((n) => (
            <li key={n} className="task task--skeleton" aria-hidden="true">
              <span className="bar bar--long" />
              <span className="bar bar--short" />
            </li>
          ))}
        </ul>
      )}

      {loadState === 'error' && (
        <div className="list-state" role="alert">
          <p>No pudimos cargar tus tareas. {loadError}</p>
          <button type="button" className="btn btn--outline btn--sm" onClick={onRetry}>
            Reintentar
          </button>
        </div>
      )}

      {loadState === 'ready' &&
        (tasks.length === 0 ? (
          <p className="list-state">{emptyMessage(filter, counts.all)}</p>
        ) : (
          <ul className="tasks">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                busy={busyIds.has(task.id)}
                fresh={freshId === task.id}
                onComplete={onComplete}
                onDelete={onDelete}
              />
            ))}
          </ul>
        ))}
    </section>
  );
}
