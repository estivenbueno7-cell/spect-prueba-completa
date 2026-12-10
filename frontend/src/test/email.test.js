import { describe, expect, it } from 'vitest';
import { isValidEmail, normalizeEmail } from '../lib/email.js';

describe('email', () => {
  it('normaliza espacios y mayúsculas', () => {
    expect(normalizeEmail('  Ana@Correo.COM ')).toBe('ana@correo.com');
  });

  it('acepta correos válidos', () => {
    expect(isValidEmail('ana@correo.com')).toBe(true);
    expect(isValidEmail('  ana.perez+tareas@uni.edu.co  ')).toBe(true);
  });

  it('rechaza vacíos, sin arroba, sin dominio o demasiado largos', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('ana')).toBe(false);
    expect(isValidEmail('ana@correo')).toBe(false);
    expect(isValidEmail('ana @correo.com')).toBe(false);
    expect(isValidEmail(`${'a'.repeat(250)}@correo.com`)).toBe(false);
  });
});
