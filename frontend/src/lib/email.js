// El correo es la "llave" de la lista (spec FR-012): se compara sin espacios
// alrededor y sin distinguir mayúsculas, así que lo normalizamos antes de enviarlo.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function isValidEmail(value) {
  const email = normalizeEmail(value);
  return email.length > 0 && email.length <= 254 && EMAIL_PATTERN.test(email);
}
