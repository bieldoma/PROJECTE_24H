import { Router } from 'express';
import { requireAdmin } from '../auth/auth.middleware.js';
import { getDashboard } from './dashboard.service.js';

//=====================
// RUTA DE DASHBOARD
//=====================

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard', requireAdmin, function handleGetDashboard(req, res, next) {
  try {
    res.json(getDashboard());
  } catch (error) {
    next(error);
  }
});
