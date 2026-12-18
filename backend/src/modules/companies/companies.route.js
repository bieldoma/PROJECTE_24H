import { Router } from 'express';
import { requireAdmin } from '../auth/auth.middleware.js';
import {
  createCompanyRecord,
  deleteCompanyRecord,
  getCompanies,
  getCompanyById,
  getCompanyDetail,
  updateCompanyRecord,
} from './companies.service.js';

//=====================
// RUTA DE EMPRESAS
//=====================

export const companiesRouter = Router();

companiesRouter.post('/companies', requireAdmin, function handleCreateCompany(req, res, next) {
  try {
    const company = createCompanyRecord(req.body ?? {});

    res.status(201).json(company);
  } catch (error) {
    next(error);
  }
});

companiesRouter.put('/companies/:companyId', requireAdmin, function handleUpdateCompany(req, res, next) {
  try {
    const company = updateCompanyRecord(req.params.companyId, req.body ?? {});

    res.status(200).json(company);
  } catch (error) {
    next(error);
  }
});

companiesRouter.delete('/companies/:companyId', requireAdmin, function handleDeleteCompany(req, res, next) {
  try {
    deleteCompanyRecord(req.params.companyId);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

companiesRouter.get('/companies', function handleGetCompanies(req, res, next) {
  try {
    // q debe ser texto: un array u objeto se trata como si no hubiera búsqueda.
    let searchText = '';
    if (typeof req.query.q === 'string') {
      searchText = req.query.q;
    }

    res.json(getCompanies(searchText));
  } catch (error) {
    next(error);
  }
});

companiesRouter.get('/companies/:companyId/detail', function handleGetCompanyDetail(req, res, next) {
  try {
    res.json(getCompanyDetail(req.params.companyId));
  } catch (error) {
    next(error);
  }
});

companiesRouter.get('/companies/:companyId', function handleGetCompany(req, res, next) {
  try {
    res.json(getCompanyById(req.params.companyId));
  } catch (error) {
    next(error);
  }
});
