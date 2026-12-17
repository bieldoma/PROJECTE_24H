import { getYouTubeApiKey } from '../../config/env.js';
import { HttpError } from '../../config/http-error.js';
import { updateLastSearchAt } from '../challenges/challenges.repo.js';
import { findCompanyById, upsertCompany } from '../companies/companies.repo.js';
import { YouTubeClient } from './youtube.client.js';
import { createVideo, findVideo, updateVideoStats } from './videos.repo.js';

const YOUTUBE_WATCH_URL = 'https://www.youtube.com/watch?v=';
const MAX_SHORT_DURATION_SECONDS = 60;

//=====================
// SERVICIO DE YOUTUBE
//=====================

export async function searchForChallenge(challenge) {
  const apiKey = getYouTubeApiKey();

  if (apiKey === '') {
    throw new HttpError(500, 'CONFIG_ERROR', 'YouTube API key is not configured');
  }

  const client = new YouTubeClient({ apiKey });
  const fetchedAt = new Date().toISOString();
  const searchItems = await client.searchVideos(challenge.hashtag);
  const relevantVideos = filterByCreationDate(searchItems, challenge.createdAt);
  const uniqueVideos = deduplicateVideos(relevantVideos);

  if (uniqueVideos.length === 0) {
    updateChallengeSearchTime(challenge, fetchedAt);
    return { videosFound: 0, newVideos: 0, newCompanies: 0 };
  }

  const videoIds = uniqueVideos.map(readVideoId);
  const detailItems = await client.getVideoDetails(videoIds);
  const videos = buildVideos(uniqueVideos, detailItems, challenge.challengeId, fetchedAt);

  const channelIds = [...new Set(videos.map(function readCompanyId(video) {
    return video.companyId;
  }))].filter(function hasCompanyId(companyId) {
    return companyId !== '';
  });

  let newCompanies = 0;
  if (channelIds.length > 0) {
    const channelItems = await client.getChannels(channelIds);
    newCompanies = saveCompanies(channelItems, fetchedAt);
  }

  let newVideos = 0;
  for (const video of videos) {
    const existingVideo = findVideo(video.videoId, video.challengeId);

    if (existingVideo === null) {
      createVideo(video);
      newVideos += 1;
    } else {
      updateVideoStats(video.videoId, video.challengeId, {
        views: video.views,
        likes: video.likes,
        fetchedAt: video.fetchedAt,
      });
    }
  }

  updateChallengeSearchTime(challenge, fetchedAt);

  return { videosFound: uniqueVideos.length, newVideos, newCompanies };
}

//=====================
// FUNCIONES AUXILIARES
//=====================

function updateChallengeSearchTime(challenge, fetchedAt) {
  challenge.lastSearchAt = fetchedAt;
  updateLastSearchAt(challenge.challengeId, fetchedAt);
}

function readVideoId(item) {
  return item?.id?.videoId ?? item?.videoId ?? '';
}

function readChannelId(channel) {
  return channel?.id ?? channel?.channelId ?? '';
}

function filterByCreationDate(searchItems, createdAt) {
  const creationTime = new Date(createdAt).getTime();

  return searchItems.filter(function isNewEnough(item) {
    const publishedTime = new Date(item?.snippet?.publishedAt).getTime();
    return Number.isFinite(publishedTime) && publishedTime >= creationTime;
  });
}

function deduplicateVideos(searchItems) {
  const seenVideoIds = new Set();
  const uniqueVideos = [];

  for (const item of searchItems) {
    const videoId = readVideoId(item);

    if (videoId === '' || seenVideoIds.has(videoId)) {
      continue;
    }

    seenVideoIds.add(videoId);
    uniqueVideos.push(item);
  }

  return uniqueVideos;
}

function buildVideos(searchItems, detailItems, challengeId, fetchedAt) {
  const detailsById = new Map();
  for (const detail of detailItems) {
    const videoId = detail?.id ?? detail?.videoId ?? '';

    if (videoId !== '') {
      detailsById.set(videoId, detail);
    }
  }

  const publishedById = new Map();
  for (const item of searchItems) {
    publishedById.set(readVideoId(item), item?.snippet?.publishedAt ?? '');
  }

  const videos = [];
  for (const item of searchItems) {
    const videoId = readVideoId(item);
    const detail = detailsById.get(videoId);

    if (detail === undefined) {
      continue;
    }

    const snippet = detail.snippet ?? {};
    const statistics = detail.statistics ?? {};
    const contentDetails = detail.contentDetails ?? {};
    const publishedAt = snippet.publishedAt ?? publishedById.get(videoId) ?? '';

    videos.push({
      videoId,
      challengeId,
      companyId: snippet.channelId ?? '',
      title: snippet.title ?? '',
      url: `${YOUTUBE_WATCH_URL}${videoId}`,
      thumbnailUrl: selectThumbnailUrl(snippet.thumbnails),
      isShort: isShortDuration(contentDetails.duration),
      publishedAt,
      views: toCount(statistics.viewCount),
      likes: toCount(statistics.likeCount),
      fetchedAt,
    });
  }

  return videos;
}

function selectThumbnailUrl(thumbnails) {
  if (thumbnails === null || typeof thumbnails !== 'object') {
    return '';
  }

  const candidates = [thumbnails.high?.url, thumbnails.medium?.url, thumbnails.default?.url];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate !== '') {
      return candidate;
    }
  }

  return '';
}

function isShortDuration(duration) {
  if (typeof duration !== 'string') {
    return false;
  }

  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(duration);

  if (match === null) {
    return false;
  }

  const days = Number(match[1] ?? 0);
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);
  const seconds = Number(match[4] ?? 0);
  const totalSeconds = days * 86400 + hours * 3600 + minutes * 60 + seconds;

  return totalSeconds <= MAX_SHORT_DURATION_SECONDS;
}

function toCount(value) {
  const count = Number(value);

  if (Number.isFinite(count)) {
    return count;
  }

  return 0;
}

function saveCompanies(channelItems, fetchedAt) {
  let newCompanies = 0;

  for (const channel of channelItems) {
    const companyId = readChannelId(channel);

    if (companyId === '') {
      continue;
    }

    const snippet = channel?.snippet ?? {};
    const existingCompany = findCompanyById(companyId);
    let createdAt = fetchedAt;

    if (existingCompany !== null) {
      createdAt = existingCompany.createdAt;
    }

    const company = {
      companyId,
      youtubeChannelId: companyId,
      name: snippet.title ?? '',
      handle: snippet.customUrl ?? '',
      thumbnailUrl: selectThumbnailUrl(snippet.thumbnails),
      description: snippet.description ?? '',
      createdAt,
      updatedAt: fetchedAt,
    };

    const upsertResult = upsertCompany(company);
    if (upsertResult.isNew) {
      newCompanies += 1;
    }
  }

  return newCompanies;
}
