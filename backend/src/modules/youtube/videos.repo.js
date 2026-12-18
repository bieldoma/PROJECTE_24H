import { readJson, writeJson } from '../../config/json-store.js';

const VIDEOS_FILE = 'videos.json';

//=====================
// REPOSITORIO DE VÍDEOS
//=====================

export function listVideos() {
  return readJson(VIDEOS_FILE, []);
}

export function listVideosByChallenge(challengeId) {
  return listVideos().filter(function matchesChallenge(item) {
    return item.challengeId === challengeId;
  });
}

export function findVideo(videoId, challengeId) {
  const videos = listVideos();
  const video = videos.find(function matchesVideo(item) {
    return item.videoId === videoId && item.challengeId === challengeId;
  });

  return video ?? null;
}

export function createVideo(video) {
  const videos = listVideos();
  videos.push(video);
  writeJson(VIDEOS_FILE, videos);

  return video;
}

export function deleteVideosByChallenge(challengeId) {
  const videos = listVideos();
  const remaining = videos.filter(function keepsOtherChallenges(item) {
    return item.challengeId !== challengeId;
  });

  writeJson(VIDEOS_FILE, remaining);

  return videos.length - remaining.length;
}

export function deleteVideosByCompany(companyId) {
  const videos = listVideos();
  const remaining = videos.filter(function keepsOtherCompanies(item) {
    return item.companyId !== companyId;
  });

  writeJson(VIDEOS_FILE, remaining);

  return videos.length - remaining.length;
}

export function updateVideoStats(videoId, challengeId, stats) {
  const videos = listVideos();
  const video = videos.find(function matchesVideo(item) {
    return item.videoId === videoId && item.challengeId === challengeId;
  });

  if (video === undefined) {
    return null;
  }

  video.views = stats.views;
  video.likes = stats.likes;
  video.fetchedAt = stats.fetchedAt;
  writeJson(VIDEOS_FILE, videos);

  return video;
}
