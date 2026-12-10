import { useState } from 'react';
import { isValidEmail, normalizeEmail } from '../lib/email.js';

export default function EmailEntryForm({ onSubmit }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!isValidEmail(value)) {
      setError('Escribe un correo válido, por ejemplo nombre@correo.com.');
      return;
    }
    setError('');
    onSubmit(normalizeEmail(value));
  }

  return (
    <section className="sheet" aria-labelledby="entry-title">
      <div className="sheet__edge" aria-hidden="true" />
      <div className="sheet__body">
        <h1 id="entry-title" className="display">
          Tus tareas, con aviso por correo.
        </h1>
        <p className="lede">Escribe tu correo para abrir tu lista. No necesitas cuenta ni contraseña.</p>

        <form noValidate onSubmit={handleSubmit}>
          <label htmlFor="email">Tu correo</label>
          <div className="field-row">
            <input
              id="email"
              className="input"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              placeholder="nombre@correo.com"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'email-error' : undefined}
            />
            <button type="submit" className="btn btn--primary">
              Abrir mi lista
            </button>
          </div>
          {error && (
            <p id="email-error" className="field-error" role="alert">
              {error}
            </p>
          )}
        </form>

        <p className="fineprint">
          Cualquiera que conozca un correo puede ver sus tareas. Usa esta app solo para tareas que no sean privadas.
        </p>
      </div>
    </section>
  );
}
