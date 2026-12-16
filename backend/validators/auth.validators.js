import { AppError } from '../utils/AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

function validationError(errors) {
  return new AppError(400, 'Datele trimise nu sunt valide.', errors);
}

export function validateRegisterInput(body = {}) {
  const errors = [];

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 80) {
    errors.push({
      field: 'name',
      message: 'Numele trebuie să aibă între 2 și 80 de caractere.',
    });
  }

  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) {
    errors.push({ field: 'email', message: 'Emailul este obligatoriu.' });
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.push({
      field: 'email',
      message: 'Introdu o adresă de email validă.',
    });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    errors.push({ field: 'password', message: 'Parola este obligatorie.' });
  } else if (!PASSWORD_PATTERN.test(password)) {
    errors.push({
      field: 'password',
      message:
        'Parola trebuie să aibă între 8 și 72 de caractere, cel puțin o literă și o cifră.',
    });
  }

  const role = body.role ?? 'user';
  if (!['user', 'agent'].includes(role)) {
    errors.push({
      field: 'role',
      message: 'Rolul trebuie să fie user sau agent.',
    });
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return { name, email, password, role };
}

export function validateLoginInput(body = {}) {
  const errors = [];

  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || !EMAIL_PATTERN.test(email)) {
    errors.push({
      field: 'email',
      message: 'Introdu o adresă de email validă.',
    });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    errors.push({ field: 'password', message: 'Parola este obligatorie.' });
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return { email, password };
}
