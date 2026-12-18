import { HttpError } from '../../config/http-error.js';
import { findCompanyById, listCompanies } from './companies.repo.js';

//=====================
// SERVICIO DE EMPRESAS
//=====================

export function getCompanies(searchText) {
  const companies = listCompanies();

  // SOLO SE FILTRA CUANDO HAY TEXTO: sin q se devuelven todas.
  let filteredCompanies = companies;
  if (searchText !== '') {
    const normalizedSearch = searchText.toLowerCase();
    filteredCompanies = companies.filter(function matchesName(company) {
      return company.name.toLowerCase().includes(normalizedSearch);
    });
  }

  // ORDEN ALFABÉTICO ASCENDENTE TANTO EN EL LISTADO COMPLETO COMO EN EL FILTRADO.
  return filteredCompanies.sort(function compareByName(first, second) {
    return first.name.localeCompare(second.name);
  });
}

export function getCompanyById(companyId) {
  const company = findCompanyById(companyId);

  if (company === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Company not found');
  }

  return company;
}
