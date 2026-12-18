import { Router } from 'express';
import { getCompanies, getCompanyById, getCompanyDetail } from './companies.service.js';

//=====================
// RUTA DE EMPRESAS
//=====================

export const companiesRouter = Router();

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
