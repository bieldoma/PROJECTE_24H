import { readJson, writeJson } from '../../config/json-store.js';

const USERS_FILE = 'users.json';

//=====================
// REPOSITORIO DE USUARIOS
//=====================

export function listUsers() {
  return readJson(USERS_FILE, []);
}

export function findUserByEmail(email) {
  const users = listUsers();
  const user = users.find(function matchesEmail(item) {
    return item.email === email;
  });

  return user ?? null;
}

export function findUserById(userId) {
  const users = listUsers();
  const user = users.find(function matchesId(item) {
    return item.userId === userId;
  });

  return user ?? null;
}

export function findUserByEmailIgnoringCase(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = listUsers().find(function matchesNormalizedEmail(item) {
    return item.email.trim().toLowerCase() === normalizedEmail;
  });

  return user ?? null;
}

export function createUser(user) {
  const users = listUsers();
  users.push(user);
  writeJson(USERS_FILE, users);

  return user;
}

export function deleteUser(userId) {
  const remainingUsers = listUsers().filter(function keepsUser(item) {
    return item.userId !== userId;
  });

  writeJson(USERS_FILE, remainingUsers);
}
