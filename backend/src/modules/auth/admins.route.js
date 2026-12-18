import { Router } from 'express';
import { createAdmin, deleteAdmin, listAdmins } from './admins.service.js';
import { requireAdmin } from './auth.middleware.js';

//=====================
// RUTA DE ADMINISTRADORES
//=====================

export const adminsRouter = Router();

adminsRouter.get('/admins', requireAdmin, function handleListAdmins(req, res, next) {
  try {
    res.status(200).json(listAdmins());
  } catch (error) {
    next(error);
  }
});

adminsRouter.post('/admins', requireAdmin, function handleCreateAdmin(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    res.status(201).json(createAdmin(email, password));
  } catch (error) {
    next(error);
  }
});

adminsRouter.delete('/admins/:userId', requireAdmin, function handleDeleteAdmin(req, res, next) {
  try {
    deleteAdmin(req.params.userId, req.user.userId);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
