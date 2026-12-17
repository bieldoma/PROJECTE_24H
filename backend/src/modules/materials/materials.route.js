import { Router } from 'express';
import { getMaterials } from './materials.service.js';

//=====================
// RUTA DE MATERIALES
//=====================

export const materialsRouter = Router();

materialsRouter.get('/materials', function handleGetMaterials(req, res, next) {
  try {
    res.json(getMaterials());
  } catch (error) {
    next(error);
  }
});
