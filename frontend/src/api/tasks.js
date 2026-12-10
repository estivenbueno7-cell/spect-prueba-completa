// Cliente del backend Spring Boot (TaskController).
//   GET    /api/tasks?email=         -> Task[]
//   POST   /api/tasks                -> Task      { title, description, ownerEmail }
//   PUT    /api/tasks/{id}/complete  -> Task
//   DELETE /api/tasks/{id}
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function messageForStatus(status) {
  if (status === 404) return 'No encontramos esa tarea. Puede que ya se haya eliminado.';
  if (status >= 400 && status < 500) return 'El servidor no aceptó los datos. Revísalos e inténtalo de nuevo.';
  return 'El servidor tuvo un problema. Inténtalo de nuevo en unos segundos.';
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
  }
  if (!response.ok) throw new ApiError(messageForStatus(response.status), response.status);

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function toTask(raw) {
  return {
    id: raw.id,
    title: raw.title ?? '',
    description: raw.description ?? '',
    completed: Boolean(raw.completed),
  };
}

export async function listTasks(email) {
  const data = await request(`/api/tasks?email=${encodeURIComponent(email)}`);
  const items = Array.isArray(data) ? data : (data?.items ?? []);
  return items.map(toTask);
}

export async function createTask({ email, title, description }) {
  const data = await request('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, ownerEmail: email }),
  });
  return toTask(data?.task ?? data);
}

export async function completeTask(id) {
  const data = await request(`/api/tasks/${encodeURIComponent(id)}/complete`, { method: 'PUT' });
  return toTask(data?.task ?? data);
}

export async function deleteTask(id) {
  await request(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
