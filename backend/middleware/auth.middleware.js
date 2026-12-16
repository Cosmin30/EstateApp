import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return next(new AppError(401, 'Autentificare necesară.'));
  }

  const token = authorization.slice('Bearer '.length).trim();
  if (!token) {
    return next(new AppError(401, 'Autentificare necesară.'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);

    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string'
    ) {
      return next(new AppError(401, 'Token invalid sau expirat.'));
    }

    req.auth = {
      userId: payload.sub,
      role: payload.role,
    };

    return next();
  } catch {
    return next(new AppError(401, 'Token invalid sau expirat.'));
  }
}
