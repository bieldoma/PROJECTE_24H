import { readJson, writeJson } from '../../config/json-store.js';

const COMPANIES_FILE = 'companies.json';

//=====================
// REPOSITORIO DE EMPRESAS
//=====================

export function listCompanies() {
  return readJson(COMPANIES_FILE, []);
}

export function findCompanyById(companyId) {
  const companies = listCompanies();
  const company = companies.find(function matchesId(item) {
    return item.companyId === companyId;
  });

  return company ?? null;
}

export function upsertCompany(company) {
  const companies = listCompanies();
  const index = companies.findIndex(function matchesId(item) {
    return item.companyId === company.companyId;
  });
  const isNew = index === -1;

  if (isNew) {
    companies.push(company);
  } else {
    companies[index] = company;
  }

  writeJson(COMPANIES_FILE, companies);

  return { company, isNew };
}

export function updateCompany(company) {
  const companies = listCompanies();
  const index = companies.findIndex(function matchesId(item) {
    return item.companyId === company.companyId;
  });

  if (index === -1) {
    return null;
  }

  companies[index] = company;
  writeJson(COMPANIES_FILE, companies);

  return company;
}

export function deleteCompany(companyId) {
  const companies = listCompanies();
  const remaining = companies.filter(function keepsOtherCompanies(item) {
    return item.companyId !== companyId;
  });

  writeJson(COMPANIES_FILE, remaining);

  return remaining.length !== companies.length;
}
