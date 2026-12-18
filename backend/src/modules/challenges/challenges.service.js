import { randomUUID } from 'node:crypto';
import { HttpError } from '../../config/http-error.js';
import { isValidDate } from '../../config/validation.js';
import { findCompanyById } from '../companies/companies.repo.js';
import { listMaterials } from '../materials/materials.repo.js';
import { deleteVideosByChallenge, listVideosByChallenge } from '../youtube/videos.repo.js';
import { searchForChallenge } from '../youtube/youtube.service.js';
import {
  createChallenge,
  deleteChallenge,
  findChallengeById,
  listChallenges,
  updateChallenge,
  updateChallengeWinner,
} from './challenges.repo.js';

//=====================
// SERVICIO DE RETOS
//=====================

export function createChallengeRecord(body, createdBy) {
  const fields = validateChallengeFields(body);

  const challenge = {
    challengeId: randomUUID(),
    hashtag: fields.hashtag,
    endDate: fields.endDate,
    material: fields.material,
    createdBy,
    createdAt: new Date().toISOString(),
    lastSearchAt: null,
    winner: null,
  };

  createChallenge(challenge);

  return challenge;
}

export function updateChallengeRecord(challengeId, body) {
  // Se lee del repositorio, no de getChallengeById, para conservar winner tal cual está guardado.
  const currentChallenge = findChallengeById(challengeId);
  if (currentChallenge === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Challenge not found');
  }

  const fields = validateChallengeFields(body);

  const updatedChallenge = {
    ...currentChallenge,
    hashtag: fields.hashtag,
    endDate: fields.endDate,
    material: fields.material,
  };

  updateChallenge(updatedChallenge);

  return updatedChallenge;
}

export function deleteChallengeRecord(challengeId) {
  if (findChallengeById(challengeId) === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Challenge not found');
  }

  deleteVideosByChallenge(challengeId);
  deleteChallenge(challengeId);
}

export function getChallenges(hashtagFilter) {
  const challenges = listChallenges();
  const normalizedFilter = normalizeHashtag(hashtagFilter);

  let filteredChallenges = challenges;
  if (normalizedFilter !== null) {
    filteredChallenges = challenges.filter(function matchesHashtag(challenge) {
      return challenge.hashtag === normalizedFilter;
    });
  }

  const sortedChallenges = filteredChallenges.sort(function compareByCreatedAt(first, second) {
    return second.createdAt.localeCompare(first.createdAt);
  });

  return sortedChallenges.map(function resolveWinner(challenge) {
    return saveWinnerIfFinished(challenge);
  });
}

// EL LISTADO PÚBLICO PAGINA Y ORDENA ACTIVOS ANTES QUE CADUCADOS; EL DASHBOARD SIGUE USANDO getChallenges.
export function getChallengesPage(hashtagFilter, pageValue, limitValue) {
  const page = parseIntegerQuery(pageValue, 'page', 1, Number.MAX_SAFE_INTEGER);
  const limit = parseIntegerQuery(limitValue, 'limit', 10, 50);
  const now = Date.now();
  const challenges = listChallenges();
  const normalizedFilter = normalizeHashtag(hashtagFilter);

  let filteredChallenges = challenges;
  if (normalizedFilter !== null) {
    filteredChallenges = challenges.filter(function matchesHashtag(challenge) {
      return challenge.hashtag === normalizedFilter;
    });
  }

  const sortedChallenges = filteredChallenges.slice().sort(function compareForListing(first, second) {
    return compareChallengesForListing(first, second, now);
  });

  const startIndex = (page - 1) * limit;
  const pageChallenges = sortedChallenges.slice(startIndex, startIndex + limit);
  const items = pageChallenges.map(function resolveWinner(challenge) {
    return saveWinnerIfFinished(challenge);
  });

  return {
    items,
    total: sortedChallenges.length,
    page,
    limit,
    totalPages: Math.ceil(sortedChallenges.length / limit),
  };
}

export function getChallengeById(challengeId) {
  const challenge = findChallengeById(challengeId);

  if (challenge === null) {
    throw new HttpError(404, 'NOT_FOUND', 'Challenge not found');
  }

  return saveWinnerIfFinished(challenge);
}

export async function searchChallenge(challengeId) {
  const challenge = getChallengeById(challengeId);

  return searchForChallenge(challenge);
}

export function getRanking(challengeId) {
  getChallengeById(challengeId);

  return collectRankingEntries(challengeId).map(function addPosition(entry, index) {
    return {
      position: index + 1,
      companyId: entry.companyId,
      name: entry.name,
      handle: entry.handle,
      thumbnailUrl: entry.thumbnailUrl,
      totalViews: entry.totalViews,
      totalLikes: entry.totalLikes,
      videoCount: entry.videoCount,
    };
  });
}

export function getChallengeVideos(challengeId) {
  getChallengeById(challengeId);

  const videos = listVideosByChallenge(challengeId);
  const result = videos.map(function addCompanyName(video) {
    const company = findCompanyById(video.companyId);

    return {
      videoId: video.videoId,
      challengeId: video.challengeId,
      companyId: video.companyId,
      companyName: company?.name ?? '',
      title: video.title,
      url: video.url,
      thumbnailUrl: video.thumbnailUrl,
      isShort: video.isShort,
      publishedAt: video.publishedAt,
      views: video.views,
      likes: video.likes,
      fetchedAt: video.fetchedAt,
    };
  });

  result.sort(compareChallengeVideos);

  return result;
}

//=====================
// FUNCIONES AUXILIARES
//=====================

// Fija el ganador de forma perezosa la primera vez que se lee un reto acabado con vídeos.
function saveWinnerIfFinished(challenge) {
  const currentWinner = challenge.winner;
  if (currentWinner !== undefined && currentWinner !== null) {
    return challenge;
  }

  // LOS RETOS SIN GANADOR DEVUELVEN winner null SIN ESCRIBIRLO EN challenges.json.
  challenge.winner = null;

  const endTime = new Date(challenge.endDate).getTime();
  const isFinished = Number.isFinite(endTime) && endTime <= Date.now();
  if (!isFinished) {
    return challenge;
  }

  const rankingEntries = collectRankingEntries(challenge.challengeId);
  if (rankingEntries.length === 0) {
    return challenge;
  }

  const firstEntry = rankingEntries[0];
  const winner = {
    companyId: firstEntry.companyId,
    name: firstEntry.name,
    handle: firstEntry.handle,
    thumbnailUrl: firstEntry.thumbnailUrl,
    totalViews: firstEntry.totalViews,
    totalLikes: firstEntry.totalLikes,
    videoCount: firstEntry.videoCount,
    savedAt: new Date().toISOString(),
  };

  return updateChallengeWinner(challenge.challengeId, winner);
}

function collectRankingEntries(challengeId) {
  const videos = listVideosByChallenge(challengeId);
  const entriesByCompany = new Map();

  for (const video of videos) {
    const companyId = video.companyId;
    let entry = entriesByCompany.get(companyId);

    if (entry === undefined) {
      const company = findCompanyById(companyId);
      entry = {
        companyId,
        name: company?.name ?? '',
        handle: company?.handle ?? '',
        thumbnailUrl: company?.thumbnailUrl ?? '',
        totalViews: 0,
        totalLikes: 0,
        videoCount: 0,
      };
      entriesByCompany.set(companyId, entry);
    }

    entry.totalViews += readCount(video.views);
    entry.totalLikes += readCount(video.likes);
    entry.videoCount += 1;
  }

  const entries = [...entriesByCompany.values()];
  entries.sort(compareRanking);

  return entries;
}

// Comparte las reglas de creación y edición: devuelve los tres campos ya normalizados.
function validateChallengeFields(body) {
  const hashtag = normalizeHashtag(body.hashtag);
  if (hashtag === null) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid hashtag');
  }

  const { endDate, material } = body;
  if (!isValidDate(endDate)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid endDate');
  }

  // YYYY-MM-DD se compara como texto: mantiene el orden cronológico en UTC.
  const today = new Date().toISOString().slice(0, 10);
  if (endDate < today) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid endDate');
  }

  if (!listMaterials().includes(material)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid material');
  }

  return {
    hashtag,
    endDate: `${endDate}T23:59:59.999Z`,
    material,
  };
}

// Devuelve null cuando el valor no puede ser un hashtag válido.
function normalizeHashtag(hashtag) {
  if (typeof hashtag !== 'string') {
    return null;
  }

  const normalized = hashtag.trim().toLowerCase();
  if (normalized === '' || normalized.includes(' ')) {
    return null;
  }

  if (normalized.startsWith('#')) {
    return normalized;
  }

  return `#${normalized}`;
}

const INTEGER_PATTERN = /^\d+$/;

// LOS PARÁMETROS LLEGAN COMO TEXTO: SOLO SE ACEPTAN ENTEROS DECIMALES DENTRO DEL RANGO.
function parseIntegerQuery(value, fieldName, defaultValue, maximum) {
  if (value === undefined) {
    return defaultValue;
  }

  if (typeof value !== 'string' || !INTEGER_PATTERN.test(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Invalid ${fieldName}`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Invalid ${fieldName}`);
  }

  return parsed;
}

function readEndTime(endDate) {
  const endTime = new Date(endDate).getTime();
  if (Number.isFinite(endTime)) {
    return endTime;
  }

  return 0;
}

function compareChallengesForListing(first, second, now) {
  const firstEndTime = readEndTime(first.endDate);
  const secondEndTime = readEndTime(second.endDate);
  const firstIsActive = firstEndTime > now;
  const secondIsActive = secondEndTime > now;

  if (firstIsActive !== secondIsActive) {
    if (firstIsActive) {
      return -1;
    }

    return 1;
  }

  if (firstEndTime !== secondEndTime) {
    if (firstIsActive) {
      return firstEndTime - secondEndTime;
    }

    return secondEndTime - firstEndTime;
  }

  const createdDifference = String(second.createdAt).localeCompare(String(first.createdAt));
  if (createdDifference !== 0) {
    return createdDifference;
  }

  return String(first.challengeId).localeCompare(String(second.challengeId));
}

function readCount(value) {
  const count = Number(value);

  if (Number.isFinite(count)) {
    return count;
  }

  return 0;
}

function compareRanking(first, second) {
  if (first.totalViews !== second.totalViews) {
    return second.totalViews - first.totalViews;
  }

  if (first.totalLikes !== second.totalLikes) {
    return second.totalLikes - first.totalLikes;
  }

  return first.name.localeCompare(second.name);
}

function compareChallengeVideos(first, second) {
  const viewsDifference = readCount(second.views) - readCount(first.views);
  if (viewsDifference !== 0) {
    return viewsDifference;
  }

  const likesDifference = readCount(second.likes) - readCount(first.likes);
  if (likesDifference !== 0) {
    return likesDifference;
  }

  return String(second.publishedAt).localeCompare(String(first.publishedAt));
}
