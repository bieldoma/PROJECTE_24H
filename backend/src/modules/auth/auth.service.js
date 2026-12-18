import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../../config/env.js';
import { HttpError } from '../../config/http-error.js';
import { isValidEmail, isValidPassword } from '../../config/validation.js';
import { createUser, findUserByEmail, listUsers } from './auth.repo.js';

const PASSWORD_SALT_ROUNDS = 10;
const TOKEN_EXPIRATION = '24h';

//=====================
// SERVICIO DE AUTENTICACIÓN
//=====================

function validateCredentials(email, password) {
  if (!isValidEmail(email) || !isValidPassword(password)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid email or password');
  }
}

// EL SECRETO SE LEE EN CADA LLAMADA: los tests pueden cambiarlo entre casos.
function signToken(user) {
  return jwt.sign({ userId: user.userId, email: user.email }, getJwtSecret(), {
    expiresIn: TOKEN_EXPIRATION,
  });
}

export function registerAdmin(email, password) {
  validateCredentials(email, password);

  // SOLO PUEDE EXISTIR UN ADMIN: users.json debe estar vacío antes del registro.
  if (listUsers().length > 0) {
    throw new HttpError(409, 'ADMIN_ALREADY_EXISTS', 'Administrator already exists');
  }

  const passwordHash = bcrypt.hashSync(password, PASSWORD_SALT_ROUNDS);
  const user = {
    userId: randomUUID(),
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  createUser(user);

  return signToken(user);
}

export function login(email, password) {
  validateCredentials(email, password);

  const user = findUserByEmail(email);

  // MISMA RESPUESTA PARA EMAIL AUSENTE Y CONTRASEÑA INCORRECTA: no revela qué falló.
  if (user === null || !bcrypt.compareSync(password, user.passwordHash)) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
  }

  return signToken(user);
}
