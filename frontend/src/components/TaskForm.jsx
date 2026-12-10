import { useRef, useState } from 'react';

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const titleRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    if (!title.trim()) {
      setError('Escribe un título para la tarea.');
      titleRef.current?.focus();
      return;
    }
    setError('');
    setSaving(true);
    const added = await onAdd({ title: title.trim(), description: description.trim() });
    setSaving(false);
    if (added) {
      setTitle('');
      setDescription('');
      titleRef.current?.focus();
    }
  }

  return (
    <form className="sheet sheet--pad" noValidate onSubmit={handleSubmit} aria-labelledby="new-task-title">
      <h2 id="new-task-title" className="h2">
        Nueva tarea
      </h2>

      <div className="field">
        <label htmlFor="task-title">Título</label>
        <input
          id="task-title"
          ref={titleRef}
          className="input"
          type="text"
          maxLength={200}
          autoComplete="off"
          placeholder="Entregar el informe de laboratorio"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'task-title-error' : undefined}
        />
        {error && (
          <p id="task-title-error" className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="task-description">
          Descripción <span className="optional">(opcional)</span>
        </label>
        <textarea
          id="task-description"
          className="input"
          rows={2}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Añadiendo…' : 'Añadir tarea'}
        </button>
      </div>
    </form>
  );
}
