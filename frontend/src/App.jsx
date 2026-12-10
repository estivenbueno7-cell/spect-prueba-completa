import { useEffect, useMemo, useState } from 'react';
import { completeTask, createTask, deleteTask, listTasks } from './api/tasks.js';
import EmailEntryForm from './components/EmailEntryForm.jsx';
import Notice from './components/Notice.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import { isValidEmail, normalizeEmail } from './lib/email.js';

const STORAGE_KEY = 'tasknotify.email';

function readStoredEmail() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && isValidEmail(stored) ? normalizeEmail(stored) : null;
  } catch {
    return null;
  }
}

function storeEmail(email) {
  try {
    if (email) localStorage.setItem(STORAGE_KEY, email);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* El almacenamiento puede estar bloqueado; la app funciona igual. */
  }
}

function Wordmark() {
  return (
    <p className="wordmark">
      <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="6" y="14" width="52" height="36" rx="6" fill="#fff" stroke="#13203A" strokeWidth="4" />
        <path d="M10 20l22 17 22-17" fill="none" stroke="#2457C5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      TaskNotify
    </p>
  );
}

export default function App() {
  const [email, setEmail] = useState(readStoredEmail);
  const [tasks, setTasks] = useState([]);
  const [loadState, setLoadState] = useState(() => (email ? 'loading' : 'idle'));
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState('all');
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [freshId, setFreshId] = useState(null);
  const [notice, setNotice] = useState(null);

  // Carga la lista cada vez que cambia el correo (o se pide reintentar).
  useEffect(() => {
    if (!email) return undefined;
    let ignore = false;
    setLoadState('loading');
    listTasks(email)
      .then((items) => {
        if (ignore) return;
        setTasks(items);
        setLoadState('ready');
      })
      .catch((error) => {
        if (ignore) return;
        setLoadError(error.message);
        setLoadState('error');
      });
    return () => {
      ignore = true;
    };
  }, [email, reloadKey]);

  // Los avisos de éxito se retiran solos; los errores esperan a que el usuario los cierre.
  useEffect(() => {
    if (!notice || notice.kind === 'error') return undefined;
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  const counts = useMemo(() => {
    const done = tasks.filter((task) => task.completed).length;
    return { all: tasks.length, done, pending: tasks.length - done };
  }, [tasks]);

  // Pendientes primero y, dentro de cada grupo, las más nuevas arriba.
  const visibleTasks = useMemo(() => {
    const byNewest = (a, b) => String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
    return tasks
      .filter((task) => (filter === 'all' ? true : filter === 'done' ? task.completed : !task.completed))
      .sort((a, b) => Number(a.completed) - Number(b.completed) || byNewest(a, b));
  }, [tasks, filter]);

  function setBusy(id, busy) {
    setBusyIds((previous) => {
      const next = new Set(previous);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function openMailbox(nextEmail) {
    storeEmail(nextEmail);
    setTasks([]);
    setNotice(null);
    setFilter('all');
    setEmail(nextEmail);
  }

  function changeEmail() {
    storeEmail(null);
    setEmail(null);
    setTasks([]);
    setNotice(null);
    setLoadState('idle');
  }

  async function handleAdd({ title, description }) {
    try {
      const saved = await createTask({ email, title, description });
      setTasks((previous) => [saved, ...previous]);
      if (filter === 'done') setFilter('all');
      setNotice({ kind: 'success', text: `Tarea añadida. Te enviaremos un aviso a ${email}.` });
      return true;
    } catch (error) {
      setNotice({ kind: 'error', text: `No pudimos añadir la tarea. ${error.message}` });
      return false;
    }
  }

  async function handleComplete(id) {
    setBusy(id, true);
    try {
      const updated = await completeTask(id);
      setTasks((previous) => previous.map((task) => (task.id === id ? updated : task)));
      setFreshId(id);
      setNotice({ kind: 'success', text: `Tarea marcada como hecha. Te enviaremos un aviso a ${email}.` });
    } catch (error) {
      setNotice({ kind: 'error', text: `No pudimos marcar la tarea como hecha. ${error.message}` });
    } finally {
      setBusy(id, false);
    }
  }

  async function handleDelete(id) {
    setBusy(id, true);
    try {
      await deleteTask(id);
      setTasks((previous) => previous.filter((task) => task.id !== id));
      setNotice({ kind: 'success', text: 'Tarea eliminada.' });
    } catch (error) {
      setNotice({ kind: 'error', text: `No pudimos eliminar la tarea. ${error.message}` });
    } finally {
      setBusy(id, false);
    }
  }

  const progress = counts.all === 0 ? 0 : Math.round((counts.done / counts.all) * 100);

  return (
    <div className="page">
      <header>
        <Wordmark />
      </header>

      <main>
        {!email ? (
          <EmailEntryForm onSubmit={openMailbox} />
        ) : (
          <>
            <section className="sheet" aria-labelledby="mailbox-title">
              <div className="sheet__edge" aria-hidden="true" />
              <div className="sheet__body mailbox">
                <div className="mailbox__who">
                  <h1 id="mailbox-title" className="display display--sm">
                    Tus tareas
                  </h1>
                  <p className="address">
                    Lista de <strong>{email}</strong>
                  </p>
                </div>
                <button type="button" className="btn btn--neutral btn--sm" onClick={changeEmail}>
                  Cambiar correo
                </button>
              </div>
              {loadState === 'ready' && (
                <div className="progress-wrap">
                  <div
                    className="progress"
                    role="progressbar"
                    aria-label="Tareas hechas"
                    aria-valuemin={0}
                    aria-valuemax={Math.max(counts.all, 1)}
                    aria-valuenow={counts.done}
                  >
                    <span style={{ width: `${progress}%` }} />
                  </div>
                  <p className="progress__text">
                    {counts.all === 0 ? 'Sin tareas todavía' : `${counts.done} de ${counts.all} tareas hechas`}
                  </p>
                </div>
              )}
            </section>

            {notice && (
              <Notice kind={notice.kind} onDismiss={() => setNotice(null)}>
                {notice.text}
              </Notice>
            )}

            <TaskForm onAdd={handleAdd} />

            <TaskList
              tasks={visibleTasks}
              counts={counts}
              filter={filter}
              onFilterChange={setFilter}
              loadState={loadState}
              loadError={loadError}
              onRetry={() => setReloadKey((key) => key + 1)}
              busyIds={busyIds}
              freshId={freshId}
              onComplete={handleComplete}
              onDelete={handleDelete}
            />
          </>
        )}
      </main>
    </div>
  );
}
