import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

// Simula el TaskController de Spring Boot con una "base de datos" en memoria.
function fakeBackend({ tasks = [], failList = false } = {}) {
  const db = tasks.map((task) => ({ ownerEmail: 'ana@correo.com', description: '', completed: false, ...task }));
  const calls = [];
  let nextId = 100;

  const fetchMock = vi.fn(async (input, options = {}) => {
    const url = new URL(String(input), 'http://test');
    const method = options.method ?? 'GET';
    calls.push({ method, path: url.pathname, search: url.search, body: options.body && JSON.parse(options.body) });

    if (method === 'GET') {
      if (failList) throw new TypeError('network down');
      const email = url.searchParams.get('email').toLowerCase();
      return json(db.filter((task) => task.ownerEmail.toLowerCase() === email));
    }
    if (method === 'POST') {
      const created = { id: nextId++, completed: false, ...JSON.parse(options.body) };
      db.push(created);
      return json(created);
    }
    const id = Number(url.pathname.split('/')[3]);
    const task = db.find((item) => item.id === id);
    if (method === 'PUT') {
      task.completed = true;
      return json(task);
    }
    if (method === 'DELETE') {
      db.splice(db.indexOf(task), 1);
      return new Response(null, { status: 200 });
    }
    return json({}, 405);
  });

  vi.stubGlobal('fetch', fetchMock);
  return { calls, fetchMock };
}

async function openList(user, email = 'ana@correo.com') {
  await user.type(screen.getByLabelText('Tu correo'), email);
  await user.click(screen.getByRole('button', { name: 'Abrir mi lista' }));
}

describe('TaskNotify', () => {
  it('rechaza un correo inválido sin llamar al backend', async () => {
    const { fetchMock } = fakeBackend();
    const user = userEvent.setup();
    render(<App />);

    await openList(user, 'esto-no-es-un-correo');

    expect(screen.getByRole('alert')).toHaveTextContent('Escribe un correo válido');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('abre la lista del correo normalizado y muestra solo sus tareas', async () => {
    const { calls } = fakeBackend({
      tasks: [
        { id: 1, title: 'Estudiar cálculo' },
        { id: 2, title: 'Tarea de otra persona', ownerEmail: 'otra@correo.com' },
      ],
    });
    const user = userEvent.setup();
    render(<App />);

    await openList(user, '  ANA@Correo.com ');

    expect(await screen.findByText('Estudiar cálculo')).toBeInTheDocument();
    expect(screen.queryByText('Tarea de otra persona')).not.toBeInTheDocument();
    expect(calls[0].search).toBe('?email=ana%40correo.com');
  });

  it('muestra un estado vacío con indicaciones cuando no hay tareas', async () => {
    fakeBackend();
    const user = userEvent.setup();
    render(<App />);

    await openList(user);

    expect(await screen.findByText(/Aún no tienes tareas/)).toBeInTheDocument();
  });

  it('crea una tarea con el correo como dueño y avisa del correo', async () => {
    const { calls } = fakeBackend();
    const user = userEvent.setup();
    render(<App />);
    await openList(user);
    await screen.findByText(/Aún no tienes tareas/);

    await user.type(screen.getByLabelText('Título'), 'Entregar informe');
    await user.type(screen.getByLabelText(/Descripción/), 'Antes del viernes');
    await user.click(screen.getByRole('button', { name: 'Añadir tarea' }));

    expect(await screen.findByText('Entregar informe')).toBeInTheDocument();
    expect(screen.getByText('Antes del viernes')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Te enviaremos un aviso a ana@correo.com');
    expect(calls.find((call) => call.method === 'POST').body).toEqual({
      title: 'Entregar informe',
      description: 'Antes del viernes',
      ownerEmail: 'ana@correo.com',
    });
    expect(screen.getByLabelText('Título')).toHaveValue('');
  });

  it('rechaza un título en blanco sin crear nada', async () => {
    const { calls } = fakeBackend();
    const user = userEvent.setup();
    render(<App />);
    await openList(user);
    await screen.findByText(/Aún no tienes tareas/);

    await user.type(screen.getByLabelText('Título'), '   ');
    await user.click(screen.getByRole('button', { name: 'Añadir tarea' }));

    expect(screen.getByText('Escribe un título para la tarea.')).toBeInTheDocument();
    expect(calls.some((call) => call.method === 'POST')).toBe(false);
  });

  it('marca una tarea como hecha, muestra el sello y no ofrece repetirlo', async () => {
    const { calls } = fakeBackend({ tasks: [{ id: 1, title: 'Estudiar cálculo' }] });
    const user = userEvent.setup();
    render(<App />);
    await openList(user);

    await user.click(await screen.findByRole('button', { name: 'Marcar hecha: Estudiar cálculo' }));

    expect(await screen.findByRole('img', { name: 'Tarea hecha' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Marcar hecha/ })).not.toBeInTheDocument();
    expect(calls.filter((call) => call.method === 'PUT')).toHaveLength(1);
    expect(screen.getByText('1 de 1 tareas hechas')).toBeInTheDocument();
  });

  it('pide confirmación antes de eliminar y permite cancelar', async () => {
    const { calls } = fakeBackend({ tasks: [{ id: 1, title: 'Estudiar cálculo' }] });
    const user = userEvent.setup();
    render(<App />);
    await openList(user);

    await user.click(await screen.findByRole('button', { name: 'Eliminar tarea: Estudiar cálculo' }));
    const confirmation = screen.getByRole('group', { name: 'Confirmar eliminación' });
    await user.click(within(confirmation).getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByText('Estudiar cálculo')).toBeInTheDocument();
    expect(calls.some((call) => call.method === 'DELETE')).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Eliminar tarea: Estudiar cálculo' }));
    await user.click(within(screen.getByRole('group', { name: 'Confirmar eliminación' })).getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByText('Tarea eliminada.')).toBeInTheDocument();
    expect(screen.queryByText('Estudiar cálculo')).not.toBeInTheDocument();
  });

  it('informa cuando no se puede cargar la lista y permite reintentar', async () => {
    fakeBackend({ failList: true });
    const user = userEvent.setup();
    render(<App />);

    await openList(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus tareas');
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });

  it('recuerda el correo y permite cambiarlo', async () => {
    fakeBackend({ tasks: [{ id: 1, title: 'Estudiar cálculo' }] });
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await openList(user);
    await screen.findByText('Estudiar cálculo');
    unmount();

    render(<App />);
    expect(await screen.findByText('Estudiar cálculo')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cambiar correo' }));
    expect(screen.getByLabelText('Tu correo')).toBeInTheDocument();
  });
});
