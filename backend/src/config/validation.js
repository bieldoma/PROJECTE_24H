const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MIN_PASSWORD_LENGTH = 8;

//=====================
// VALIDACIÓN MANUAL
//=====================

export function isValidEmail(value) {
  return typeof value === 'string' && EMAIL_PATTERN.test(value);
}

export function isValidPassword(value) {
  return typeof value === 'string' && value.length >= MIN_PASSWORD_LENGTH;
}

export function isNonEmptyText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
