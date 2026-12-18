import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { HttpError } from '../../config/http-error.js';
import { isValidEmail, isValidPassword } from '../../config/validation.js';
import { createUser, deleteUser, findUserByEmailIgnoringCase, listUsers } from './auth.repo.js';

const PASSWORD_SALT_ROUNDS = 10;

//=====================
// SERVICIO DE ADMINISTRADORES
//=====================

function toPublicAdmin(user) {
  return { userId: user.userId, email: user.email, createdAt: user.createdAt };
}

export function listAdmins() {
  const admins = listUsers().map(function keepsPublicFields(user) {
    return toPublicAdmin(user);
  });

  admins.sort(function comparesAdmins(firstAdmin, secondAdmin) {
    const byCreatedAt = firstAdmin.createdAt.localeCompare(secondAdmin.createdAt);
    if (byCreatedAt !== 0) {
      return byCreatedAt;
    }

    return firstAdmin.email.localeCompare(secondAdmin.email);
  });

  return admins;
}

export function createAdmin(email, password) {
  let trimmedEmail = '';
  if (typeof email === 'string') {
    trimmedEmail = email.trim();
  }

  if (!isValidEmail(trimmedEmail) || !isValidPassword(password)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid email or password');
  }

  if (findUserByEmailIgnoringCase(trimmedEmail) !== null) {
    throw new HttpError(409, 'EMAIL_ALREADY_EXISTS', 'Email already exists');
  }

  const user = {
    userId: randomUUID(),
    email: trimmedEmail,
    passwordHash: bcrypt.hashSync(password, PASSWORD_SALT_ROUNDS),
    createdAt: new Date().toISOString(),
  };

  createUser(user);

  return toPublicAdmin(user);
}

export function deleteAdmin(userId, requesterUserId) {
  const users = listUsers();
  const target = users.find(function matchesUserId(item) {
    return item.userId === userId;
  });

  if (target === undefined) {
    throw new HttpError(404, 'NOT_FOUND', 'Administrator not found');
  }

  // CON UN SOLO ADMIN CUALQUIER BORRADO ES EL PROPIO: LAST_ADMIN se comprueba antes para que sea alcanzable.
  if (users.length === 1) {
    throw new HttpError(409, 'LAST_ADMIN', 'Cannot delete the last administrator');
  }

  if (target.userId === requesterUserId) {
    throw new HttpError(409, 'CANNOT_DELETE_SELF', 'Cannot delete your own administrator account');
  }

  deleteUser(userId);
}
