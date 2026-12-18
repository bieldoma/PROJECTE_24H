//=====================
// CLIENTE HTTP
//=====================

export const TOKEN_STORAGE_KEY = 'authToken';
export const EMAIL_STORAGE_KEY = 'authEmail';

const ERROR_MESSAGES = {
  VALIDATION_ERROR: 'Revisa les dades introduïdes.',
  INVALID_CREDENTIALS: 'Correu electrònic o contrasenya incorrectes.',
  UNAUTHORIZED: 'Cal iniciar sessió.',
  ADMIN_ALREADY_EXISTS: 'Ja existeix un administrador. Inicia sessió.',
  EMAIL_ALREADY_EXISTS: 'Ja existeix un administrador amb aquest correu electrònic.',
  COMPANY_ALREADY_EXISTS: 'Ja existeix una empresa amb aquest canal de YouTube.',
  CANNOT_DELETE_SELF: 'No pots eliminar el teu propi compte.',
  LAST_ADMIN: 'No pots eliminar l’últim administrador.',
  NOT_FOUND: 'No s’ha trobat el recurs.',
  INTERNAL_ERROR: 'S’ha produït un error. Torna-ho a provar.',
};

const GENERIC_ERROR = 'S’ha produït un error. Torna-ho a provar.';
const NETWORK_ERROR = 'No s’ha pogut connectar amb el servidor. Torna-ho a provar.';

export class ApiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function getBaseUrl() {
  const configuredUrl = import.meta.env?.VITE_API_URL;
  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, '');
  }
  return '/api';
}

function buildUrl(path) {
  if (path.startsWith('/')) {
    return `${getBaseUrl()}${path}`;
  }
  return `${getBaseUrl()}/${path}`;
}

function buildHeaders(options) {
  const headers = { ...options.headers };
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body !== undefined && typeof options.body !== 'string') {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function buildRequestOptions(options, headers) {
  const requestOptions = { ...options, headers };
  if (options.body !== undefined && typeof options.body !== 'string') {
    requestOptions.body = JSON.stringify(options.body);
  }
  return requestOptions;
}

function getErrorMessage(payload) {
  const errorData = payload?.error;
  if (errorData === undefined) {
    return GENERIC_ERROR;
  }
  const mappedMessage = ERROR_MESSAGES[errorData.code];
  if (mappedMessage !== undefined) {
    return mappedMessage;
  }
  return GENERIC_ERROR;
}

export async function apiFetch(path, options = {}) {
  const headers = buildHeaders(options);
  const requestOptions = buildRequestOptions(options, headers);

  let response;
  try {
    response = await fetch(buildUrl(path), requestOptions);
  } catch {
    throw new ApiError('NETWORK_ERROR', NETWORK_ERROR, 0);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // CUERPO VACÍO O NO JSON: algunas respuestas correctas no devuelven contenido.
  }

  if (!response.ok) {
    const errorData = payload?.error;
    const code = errorData?.code ?? 'UNKNOWN_ERROR';
    throw new ApiError(code, getErrorMessage(payload), response.status);
  }

  return payload;
}

export default apiFetch;
