import { HttpError } from './http-error.js';

//=====================
// MANEJO COMÚN DE ERRORES
//=====================

// EXPRESS SOLO RECONOCE ESTE MIDDLEWARE CON CUATRO PARÁMETROS.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  console.error('Unhandled error:', error);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  });
}
