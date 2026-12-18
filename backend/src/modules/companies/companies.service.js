import { HttpError } from '../../config/http-error.js';
import { isNonEmptyText } from '../../config/validation.js';
import { getChallengeById } from '../challenges/challenges.service.js';
import { listChallenges } from '../challenges/challenges.repo.js';
import { deleteVideosByCompany, listVideos } from '../youtube/videos.repo.js';
import {
  deleteCompany,
  findCompanyById,
  listCompanies,
  updateCompany,
  upsertCompany,
} from './companies.repo.js';

//=====================
// SERVICIO DE EMPRESAS
//=====================

export function createCompanyRecord(body) {
  if (!isNonEmptyText(body.companyId)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid companyId');
  }

  if (!isNonEmptyText(body.name)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid name');
  }

  const handle = readOptionalText(body, 'handle');
  const description = readOptionalText(body, 'description');
  const thumbnailUrl = readOptionalText(body, 'thumbnailUrl');

  // EL companyId ES GLOBAL: un mismo canal de YouTube no puede existir dos veces.
  if (findCompanyById(body.companyId) !== null) {
    throw new HttpError(409, 'COMPANY_ALREADY_EXISTS', 'Company already exists');
  }

  const now = new Date().toISOString();
  const company = {
    companyId: body.companyId,
    youtubeChannelId: body.companyId,
    name: body.name,
    handle,
    thumbnailUrl,
    description,
    createdAt: now,
    updatedAt: now,
  };

  upsertCompany(company);

  return company;
}

export function updateCompanyRecord(companyId, body) {
  const currentCompany = findCompanyById(companyId);
  if (currentCompany === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Company not found');
  }

  const updatedCompany = { ...currentCompany };

  if (body.name !== undefined) {
    if (!isNonEmptyText(body.name)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid name');
    }
    updatedCompany.name = body.name;
  }

  // SOLO SE SOBRESCRIBEN LOS CAMPOS ENVIADOS: los demás se conservan tal cual.
  const optionalFields = ['handle', 'description', 'thumbnailUrl'];
  for (const fieldName of optionalFields) {
    const value = body[fieldName];
    if (value === undefined || value === null) {
      continue;
    }
    if (typeof value !== 'string') {
      throw new HttpError(400, 'VALIDATION_ERROR', `Invalid ${fieldName}`);
    }
    updatedCompany[fieldName] = value;
  }

  updatedCompany.updatedAt = new Date().toISOString();

  updateCompany(updatedCompany);

  return updatedCompany;
}

export function deleteCompanyRecord(companyId) {
  if (findCompanyById(companyId) === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Company not found');
  }

  // BORRAR LOS VÍDEOS PRIMERO EVITA REFERENCIAS HUÉRFANAS AL CANAL ELIMINADO.
  deleteVideosByCompany(companyId);
  deleteCompany(companyId);
}

// DEVUELVE '' CUANDO EL CAMPO OPCIONAL NO VIENE EN LA PETICIÓN.
function readOptionalText(body, fieldName) {
  const value = body[fieldName];

  if (value === undefined || value === null) {
    return '';
  }

  if (typeof value !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', `Invalid ${fieldName}`);
  }

  return value;
}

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

//=====================
// DETALLE DE EMPRESA
//=====================

export function getCompanyDetail(companyId) {
  const company = findCompanyById(companyId);

  if (company === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Company not found');
  }

  const companyVideos = listVideos().filter(function matchesCompany(video) {
    return video.companyId === companyId;
  });
  const challenges = buildCompanyChallenges(companyId, companyVideos);

  let wins = 0;
  for (const challenge of challenges) {
    if (challenge.won) {
      wins += 1;
    }
  }

  return {
    companyId: company.companyId,
    youtubeChannelId: company.youtubeChannelId,
    name: company.name,
    handle: company.handle,
    thumbnailUrl: company.thumbnailUrl,
    description: company.description,
    createdAt: company.createdAt,
    updatedAt: company.updatedAt,
    wins,
    challenges,
  };
}

// SOLO SE INCLUYEN RETOS EXISTENTES CON AL MENOS UN VÍDEO DE LA EMPRESA.
function buildCompanyChallenges(companyId, companyVideos) {
  const details = [];

  for (const challenge of listChallenges()) {
    const videosInChallenge = companyVideos.filter(function matchesChallenge(video) {
      return video.challengeId === challenge.challengeId;
    });

    if (videosInChallenge.length === 0) {
      continue;
    }

    // getChallengeById aplica la lógica de ganador de T002 antes de calcular won.
    const resolvedChallenge = getChallengeById(challenge.challengeId);
    details.push(buildChallengeDetail(resolvedChallenge, videosInChallenge, companyId));
  }

  details.sort(function compareByCreatedAt(first, second) {
    return second.createdAt.localeCompare(first.createdAt);
  });

  return details;
}

function buildChallengeDetail(challenge, videos, companyId) {
  let totalViews = 0;
  let totalLikes = 0;

  for (const video of videos) {
    totalViews += readCount(video.views);
    totalLikes += readCount(video.likes);
  }

  let won = false;
  const winner = challenge.winner;
  if (winner !== null && winner !== undefined && winner.companyId === companyId) {
    won = true;
  }

  return {
    challengeId: challenge.challengeId,
    hashtag: challenge.hashtag,
    material: challenge.material,
    endDate: challenge.endDate,
    createdAt: challenge.createdAt,
    totalViews,
    totalLikes,
    videoCount: videos.length,
    won,
  };
}

function readCount(value) {
  const count = Number(value);

  if (Number.isFinite(count)) {
    return count;
  }

  return 0;
}
