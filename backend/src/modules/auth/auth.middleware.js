import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../../config/env.js';
import { HttpError } from '../../config/http-error.js';

const BEARER_PREFIX = 'Bearer ';

//=====================
// MIDDLEWARE DE AUTENTICACIÓN
//=====================

export function requireAdmin(req, res, next) {
  const authorization = req.get('Authorization');

  if (typeof authorization !== 'string' || !authorization.startsWith(BEARER_PREFIX)) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Missing authorization token'));
    return;
  }

  const token = authorization.slice(BEARER_PREFIX.length).trim();

  try {
    req.user = jwt.verify(token, getJwtSecret());
  } catch {
    next(new HttpError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
    return;
  }

  next();
}
