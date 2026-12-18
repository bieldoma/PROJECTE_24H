import { HttpError } from '../../config/http-error.js';
import { getChallengeById } from '../challenges/challenges.service.js';
import { listChallenges } from '../challenges/challenges.repo.js';
import { listVideos } from '../youtube/videos.repo.js';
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
