import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, `Ruta ${req.method} ${req.originalUrl} nu a fost găsită.`));
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = Number(err.statusCode) || 500;
  let message = err.message || 'Eroare internă de server.';
  let errors = Array.isArray(err.errors) ? err.errors : undefined;

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Corpul cererii conține JSON invalid.';
    errors = undefined;
  }

  if (statusCode >= 500) {
    console.error('[EstateHub API]', err);
    statusCode = 500;
    message = 'A apărut o eroare internă de server.';
    errors = undefined;
  }

  const payload = { success: false, message };
  if (errors) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
}
