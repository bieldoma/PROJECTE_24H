import { Router } from 'express';
import { requireAdmin } from './auth.middleware.js';
import { login, registerAdmin } from './auth.service.js';

//=====================
// RUTA DE AUTENTICACIÓN
//=====================

export const authRouter = Router();

authRouter.post('/auth/register', function handleRegister(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    res.status(201).json({ token: registerAdmin(email, password) });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/auth/login', function handleLogin(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    res.status(200).json({ token: login(email, password) });
  } catch (error) {
    next(error);
  }
});

authRouter.get('/auth/me', requireAdmin, function handleGetMe(req, res) {
  const { userId, email } = req.user;

  res.status(200).json({ userId, email });
});
