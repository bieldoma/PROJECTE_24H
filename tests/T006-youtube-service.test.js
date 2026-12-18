import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError } from '../backend/src/config/http-error.js';
import { findChallengeById, listChallenges } from '../backend/src/modules/challenges/challenges.repo.js';
import { findCompanyById, listCompanies } from '../backend/src/modules/companies/companies.repo.js';
import { YouTubeClient, createYouTubeClient } from '../backend/src/modules/youtube/youtube.client.js';
import { searchForChallenge } from '../backend/src/modules/youtube/youtube.service.js';
import { listVideos, listVideosByChallenge } from '../backend/src/modules/youtube/videos.repo.js';
import { setupTempData } from './helpers/temp-data.js';
import {
  createChannelItem,
  createJsonResponse,
  createSearchItem,
  createVideoItem,
  createYouTubeMockFetch,
} from './helpers/youtube-mock.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');

const TEST_API_KEY = 't006-secret-api-key';
const CHALLENGE_ID = 'challenge-t006';
const CREATED_AT = '2026-12-10T00:00:00.000Z';
const PUBLISHED_AT = '2026-12-12T00:00:00.000Z';
const NOW = '2026-12-18T12:00:00.000Z';
const LATER = '2026-12-18T13:00:00.000Z';

const BASE_CHALLENGE = {
  challengeId: CHALLENGE_ID,
  hashtag: '#reciclatge',
  endDate: '2026-12-31T23:59:59.999Z',
  material: 'aluminio',
  createdBy: 'admin-t006',
  createdAt: CREATED_AT,
  lastSearchAt: null,
};

let cleanupTempData = null;
let previousApiKey;

beforeAll(function saveApiKey() {
  previousApiKey = process.env.YOUTUBE_API_KEY;
});

beforeEach(function setApiKey() {
  process.env.YOUTUBE_API_KEY = TEST_API_KEY;
});

afterAll(function restoreApiKey() {
  if (previousApiKey === undefined) {
    delete process.env.YOUTUBE_API_KEY;
  } else {
    process.env.YOUTUBE_API_KEY = previousApiKey;
  }
});

afterEach(function restoreEnvironment() {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();

  if (cleanupTempData !== null) {
    cleanupTempData();
    cleanupTempData = null;
  }
});

function useTempData(initialFiles) {
  cleanupTempData = setupTempData(initialFiles);
  return process.env.DATA_DIR;
}

function useChallenge(overrides = {}) {
  const challenge = { ...BASE_CHALLENGE, ...overrides };
  useTempData({ 'challenges.json': [challenge] });
  return { ...challenge };
}

function freezeNow(time = NOW) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(time));
}

function stubYouTubeFetch(options) {
  const fetchImpl = createYouTubeMockFetch(options);
  vi.stubGlobal('fetch', fetchImpl);
  return fetchImpl;
}

function createSingleVideoFixture() {
  return {
    searchItems: [createSearchItem({ videoId: 'video-1', channelId: 'UC-1', publishedAt: PUBLISHED_AT })],
    videoItems: [createVideoItem({ videoId: 'video-1', channelId: 'UC-1', publishedAt: PUBLISHED_AT })],
    channelItems: [createChannelItem({ channelId: 'UC-1' })],
  };
}

function findStoredVideo(videoId) {
  return listVideos().find(function matchesVideo(item) {
    return item.videoId === videoId;
  });
}

function findRequest(fetchImpl, resource) {
  return fetchImpl.requests.find(function matchesResource(request) {
    return request.resource === resource;
  });
}

function readRealDataSnapshot() {
  const files = ['users.json', 'materials.json', 'challenges.json', 'companies.json', 'videos.json'];
  const snapshot = {};

  for (const name of files) {
    snapshot[name] = readFileSync(join(realDataDir, name), 'utf8');
  }

  return snapshot;
}

async function captureError(promise) {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  return null;
}

function expectNoApiKeyLeak(error) {
  const serialized = `${String(error)} ${error.name} ${error.message} ${error.code} ${JSON.stringify(error)}`;
  expect(serialized).not.toContain(TEST_API_KEY);
}

describe('T006 youtube service', function describeYoutubeService() {
  it('T006-YouTubeClient acepta fetchImpl inyectable y hace search.list, videos.list y channels.list', async function usesInjectedFetch() {
    const fetchImpl = createYouTubeMockFetch({
      searchItems: [createSearchItem({ videoId: 'video-client' })],
      videoItems: [createVideoItem({ videoId: 'video-client' })],
      channelItems: [createChannelItem({ channelId: 'UC-client' })],
    });
    const client = createYouTubeClient({ apiKey: TEST_API_KEY, fetchImpl });

    expect(client).toBeInstanceOf(YouTubeClient);

    const searchItems = await client.searchVideos('#reciclatge');
    const videoItems = await client.getVideoDetails(['video-client']);
    const channelItems = await client.getChannels(['UC-client']);

    expect(searchItems).toHaveLength(1);
    expect(videoItems).toHaveLength(1);
    expect(channelItems).toHaveLength(1);
    expect(fetchImpl.requests.map(function resource(request) { return request.resource; })).toEqual([
      'search',
      'videos',
      'channels',
    ]);
    expect(fetchImpl.requests[0].params).toEqual({
      part: 'snippet',
      type: 'video',
      q: '#reciclatge',
      maxResults: '50',
      key: TEST_API_KEY,
    });
    expect(fetchImpl.requests[1].params).toEqual({
      part: 'snippet,contentDetails,statistics',
      id: 'video-client',
      key: TEST_API_KEY,
    });
    expect(fetchImpl.requests[2].params).toEqual({
      part: 'snippet',
      id: 'UC-client',
      key: TEST_API_KEY,
    });
  });

  it('T006-search.list usa part=snippet, type=video, q=hashtag, maxResults=50 y una sola página', async function requestsFiftyResults() {
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch(createSingleVideoFixture());

    const result = await searchForChallenge(challenge);

    const searchRequests = fetchImpl.requests.filter(function isSearch(request) {
      return request.resource === 'search';
    });
    expect(searchRequests).toHaveLength(1);
    expect(searchRequests[0].url.startsWith('https://www.googleapis.com/youtube/v3/search?')).toBe(true);
    expect(searchRequests[0].params).toEqual({
      part: 'snippet',
      type: 'video',
      q: '#reciclatge',
      maxResults: '50',
      key: TEST_API_KEY,
    });
    expect(result).toEqual({ videosFound: 1, newVideos: 1, newCompanies: 1 });
  });

  it('T006-incluye vídeos con publishedAt anterior a challenge.createdAt', async function includesOlderVideos() {
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch({
      searchItems: [
        createSearchItem({ videoId: 'video-old', channelId: 'UC-1', publishedAt: '2026-12-09T23:59:59.999Z' }),
        createSearchItem({ videoId: 'video-same', channelId: 'UC-1', publishedAt: CREATED_AT }),
        createSearchItem({ videoId: 'video-new', channelId: 'UC-1', publishedAt: PUBLISHED_AT }),
      ],
      videoItems: [
        createVideoItem({ videoId: 'video-old', channelId: 'UC-1', publishedAt: '2026-12-09T23:59:59.999Z' }),
        createVideoItem({ videoId: 'video-same', channelId: 'UC-1', publishedAt: CREATED_AT }),
        createVideoItem({ videoId: 'video-new', channelId: 'UC-1', publishedAt: PUBLISHED_AT }),
      ],
      channelItems: [createChannelItem({ channelId: 'UC-1' })],
    });

    const result = await searchForChallenge(challenge);

    expect(result).toEqual({ videosFound: 3, newVideos: 3, newCompanies: 1 });
    expect(listVideos().map(function videoId(video) { return video.videoId; })).toEqual([
      'video-old',
      'video-same',
      'video-new',
    ]);
    expect(findRequest(fetchImpl, 'videos').params.id).toBe('video-old,video-same,video-new');
  });

  it('T006-deduplica videoId antes de consultar videos.list', async function deduplicatesVideoIds() {
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch({
      searchItems: [
        createSearchItem({ videoId: 'video-1', channelId: 'UC-1' }),
        createSearchItem({ videoId: 'video-1', channelId: 'UC-1' }),
        createSearchItem({ videoId: 'video-2', channelId: 'UC-1' }),
      ],
      videoItems: [
        createVideoItem({ videoId: 'video-1', channelId: 'UC-1' }),
        createVideoItem({ videoId: 'video-2', channelId: 'UC-1' }),
      ],
      channelItems: [createChannelItem({ channelId: 'UC-1' })],
    });

    const result = await searchForChallenge(challenge);

    expect(result).toEqual({ videosFound: 2, newVideos: 2, newCompanies: 1 });
    expect(findRequest(fetchImpl, 'videos').params.id).toBe('video-1,video-2');
    expect(listVideos().map(function videoId(video) { return video.videoId; })).toEqual([
      'video-1',
      'video-2',
    ]);
  });

  it('T006-convierte campos del vídeo y marca isShort en duración ≤60 s y no en >60 s', async function convertsVideosAndShortFlag() {
    freezeNow();
    const challenge = useChallenge();
    stubYouTubeFetch({
      searchItems: [
        createSearchItem({ videoId: 'video-short', channelId: 'UC-1', publishedAt: PUBLISHED_AT }),
        createSearchItem({ videoId: 'video-limit', channelId: 'UC-1', publishedAt: PUBLISHED_AT }),
        createSearchItem({ videoId: 'video-long', channelId: 'UC-1', publishedAt: PUBLISHED_AT }),
      ],
      videoItems: [
        createVideoItem({
          videoId: 'video-short',
          channelId: 'UC-1',
          title: 'Vídeo curt',
          publishedAt: PUBLISHED_AT,
          duration: 'PT45S',
          viewCount: '120',
          likeCount: '10',
        }),
        createVideoItem({
          videoId: 'video-limit',
          channelId: 'UC-1',
          publishedAt: PUBLISHED_AT,
          duration: 'PT1M',
        }),
        createVideoItem({
          videoId: 'video-long',
          channelId: 'UC-1',
          publishedAt: PUBLISHED_AT,
          duration: 'PT1M1S',
        }),
      ],
      channelItems: [createChannelItem({ channelId: 'UC-1' })],
    });

    const result = await searchForChallenge(challenge);

    expect(result).toEqual({ videosFound: 3, newVideos: 3, newCompanies: 1 });
    expect(findStoredVideo('video-short')).toEqual({
      videoId: 'video-short',
      challengeId: CHALLENGE_ID,
      companyId: 'UC-1',
      title: 'Vídeo curt',
      url: 'https://www.youtube.com/watch?v=video-short',
      thumbnailUrl: 'https://example.com/thumbnails/video-short-high.jpg',
      isShort: true,
      publishedAt: PUBLISHED_AT,
      views: 120,
      likes: 10,
      fetchedAt: NOW,
    });
    expect(findStoredVideo('video-limit').isShort).toBe(true);
    expect(findStoredVideo('video-long').isShort).toBe(false);
  });

  it('T006-hace upsert de empresas únicas y de vídeos nuevos con sus contadores', async function upsertsCompaniesAndVideos() {
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch({
      searchItems: [
        createSearchItem({ videoId: 'video-a1', channelId: 'UC-a' }),
        createSearchItem({ videoId: 'video-a2', channelId: 'UC-a' }),
        createSearchItem({ videoId: 'video-b1', channelId: 'UC-b' }),
      ],
      videoItems: [
        createVideoItem({ videoId: 'video-a1', channelId: 'UC-a' }),
        createVideoItem({ videoId: 'video-a2', channelId: 'UC-a' }),
        createVideoItem({ videoId: 'video-b1', channelId: 'UC-b' }),
      ],
      channelItems: [
        createChannelItem({
          channelId: 'UC-a',
          name: 'Empresa A',
          handle: '@empresaA',
          description: 'Reciclaje A',
        }),
        createChannelItem({
          channelId: 'UC-b',
          name: 'Empresa B',
          handle: '@empresaB',
          description: 'Reciclaje B',
        }),
      ],
    });

    const result = await searchForChallenge(challenge);

    expect(result).toEqual({ videosFound: 3, newVideos: 3, newCompanies: 2 });
    expect(findRequest(fetchImpl, 'channels').params).toEqual({
      part: 'snippet',
      id: 'UC-a,UC-b',
      key: TEST_API_KEY,
    });
    expect(listCompanies()).toEqual([
      {
        companyId: 'UC-a',
        youtubeChannelId: 'UC-a',
        name: 'Empresa A',
        handle: '@empresaA',
        thumbnailUrl: 'https://example.com/thumbnails/UC-a-high.jpg',
        description: 'Reciclaje A',
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        companyId: 'UC-b',
        youtubeChannelId: 'UC-b',
        name: 'Empresa B',
        handle: '@empresaB',
        thumbnailUrl: 'https://example.com/thumbnails/UC-b-high.jpg',
        description: 'Reciclaje B',
        createdAt: NOW,
        updatedAt: NOW,
      },
    ]);
    expect(listVideos()).toHaveLength(3);
    expect(listVideosByChallenge(CHALLENGE_ID)).toHaveLength(3);
  });

  it('T006-actualiza lastSearchAt del reto en challenges.json y en el objeto recibido', async function updatesLastSearchAt() {
    freezeNow();
    const challenge = useChallenge();
    stubYouTubeFetch(createSingleVideoFixture());

    await searchForChallenge(challenge);

    expect(challenge.lastSearchAt).toBe(NOW);
    expect(findChallengeById(CHALLENGE_ID).lastSearchAt).toBe(NOW);
    expect(listChallenges()).toHaveLength(1);
  });

  it('T006-repetir búsqueda actualiza vista, likes, fetchedAt y empresa sin duplicar', async function updatesExistingWithoutDuplicates() {
    freezeNow(NOW);
    const challenge = useChallenge();
    stubYouTubeFetch({
      searchItems: [createSearchItem({ videoId: 'video-1', channelId: 'UC-1' })],
      videoItems: [
        createVideoItem({
          videoId: 'video-1',
          channelId: 'UC-1',
          title: 'Primer título',
          viewCount: '100',
          likeCount: '10',
        }),
      ],
      channelItems: [
        createChannelItem({ channelId: 'UC-1', name: 'Empresa 1', description: 'Original' }),
      ],
    });

    const firstResult = await searchForChallenge(challenge);
    expect(firstResult).toEqual({ videosFound: 1, newVideos: 1, newCompanies: 1 });

    vi.setSystemTime(new Date(LATER));
    stubYouTubeFetch({
      searchItems: [createSearchItem({ videoId: 'video-1', channelId: 'UC-1' })],
      videoItems: [
        createVideoItem({
          videoId: 'video-1',
          channelId: 'UC-1',
          title: 'Título nuevo',
          viewCount: '350',
          likeCount: '42',
        }),
      ],
      channelItems: [
        createChannelItem({ channelId: 'UC-1', name: 'Empresa 1 actualizada', description: 'Actualizada' }),
      ],
    });

    const secondResult = await searchForChallenge(challenge);

    expect(secondResult).toEqual({ videosFound: 1, newVideos: 0, newCompanies: 0 });
    expect(listVideos()).toHaveLength(1);
    const storedVideo = listVideos()[0];
    expect(storedVideo.title).toBe('Primer título');
    expect(storedVideo.views).toBe(350);
    expect(storedVideo.likes).toBe(42);
    expect(storedVideo.fetchedAt).toBe(LATER);

    expect(listCompanies()).toHaveLength(1);
    const storedCompany = findCompanyById('UC-1');
    expect(storedCompany.name).toBe('Empresa 1 actualizada');
    expect(storedCompany.description).toBe('Actualizada');
    expect(storedCompany.createdAt).toBe(NOW);
    expect(storedCompany.updatedAt).toBe(LATER);
    expect(findChallengeById(CHALLENGE_ID).lastSearchAt).toBe(LATER);
    expect(challenge.lastSearchAt).toBe(LATER);
  });

  it('T006-sin resultados devuelve contadores a cero y actualiza lastSearchAt', async function handlesNoResults() {
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch({});

    const result = await searchForChallenge(challenge);

    expect(result).toEqual({ videosFound: 0, newVideos: 0, newCompanies: 0 });
    expect(fetchImpl.requests).toHaveLength(1);
    expect(fetchImpl.requests[0].resource).toBe('search');
    expect(challenge.lastSearchAt).toBe(NOW);
    expect(findChallengeById(CHALLENGE_ID).lastSearchAt).toBe(NOW);
    expect(listCompanies()).toEqual([]);
    expect(listVideos()).toEqual([]);
  });

  it('T006-todos los vídeos anteriores a createdAt se guardan y piden detalles', async function handlesAllOlderVideos() {
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch({
      searchItems: [
        createSearchItem({ videoId: 'video-old', publishedAt: '2026-12-01T00:00:00.000Z' }),
        createSearchItem({ videoId: 'video-no-date', publishedAt: '' }),
      ],
      videoItems: [
        createVideoItem({ videoId: 'video-old', publishedAt: '2026-12-01T00:00:00.000Z' }),
        createVideoItem({ videoId: 'video-no-date', publishedAt: '' }),
      ],
      channelItems: [createChannelItem({ channelId: 'UC-default' })],
    });

    const result = await searchForChallenge(challenge);

    expect(result).toEqual({ videosFound: 2, newVideos: 2, newCompanies: 1 });
    expect(fetchImpl.requests.map(function resource(request) { return request.resource; })).toEqual([
      'search',
      'videos',
      'channels',
    ]);
    expect(listVideos().map(function videoId(video) { return video.videoId; })).toEqual([
      'video-old',
      'video-no-date',
    ]);
    expect(challenge.lastSearchAt).toBe(NOW);
    expect(findChallengeById(CHALLENGE_ID).lastSearchAt).toBe(NOW);
  });

  it('T006-sin YOUTUBE_API_KEY lanza 500 CONFIG_ERROR sin llamar a fetch', async function throwsConfigErrorWithoutApiKey() {
    delete process.env.YOUTUBE_API_KEY;
    freezeNow();
    const challenge = useChallenge();
    const fetchImpl = stubYouTubeFetch(createSingleVideoFixture());

    const error = await captureError(searchForChallenge(challenge));

    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(500);
    expect(error.code).toBe('CONFIG_ERROR');
    expect(error.message).toBe('YouTube API key is not configured');
    expect(fetchImpl.requests).toHaveLength(0);
    expect(listVideos()).toEqual([]);
    expect(listCompanies()).toEqual([]);
  });

  it('T006-fallo de red lanza 502 YOUTUBE_API_ERROR con mensaje genérico y sin la clave', async function throwsOnNetworkError() {
    freezeNow();
    const challenge = useChallenge();
    const failingFetch = vi.fn().mockRejectedValue(new Error('network down'));
    vi.stubGlobal('fetch', failingFetch);

    const error = await captureError(searchForChallenge(challenge));

    expect(failingFetch).toHaveBeenCalledTimes(1);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(502);
    expect(error.code).toBe('YOUTUBE_API_ERROR');
    expect(error.message).toBe('YouTube API request failed');
    expectNoApiKeyLeak(error);
    expect(challenge.lastSearchAt).toBeNull();
  });

  it('T006-cuota excedida (HTTP 403) lanza 502 YOUTUBE_API_ERROR sin exponer la clave', async function throwsOnQuotaExceeded() {
    freezeNow();
    const challenge = useChallenge();
    const quotaBody = {
      error: {
        code: 403,
        message: 'The request cannot be completed because you have exceeded your quota.',
        errors: [{ reason: 'quotaExceeded' }],
      },
    };
    const failingFetch = vi.fn(function quotaFetch() {
      return Promise.resolve(createJsonResponse(quotaBody, { ok: false, status: 403 }));
    });
    vi.stubGlobal('fetch', failingFetch);

    const error = await captureError(searchForChallenge(challenge));

    expect(failingFetch).toHaveBeenCalledTimes(1);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(502);
    expect(error.code).toBe('YOUTUBE_API_ERROR');
    expect(error.message).toBe('YouTube API request failed');
    expectNoApiKeyLeak(error);
    expect(challenge.lastSearchAt).toBeNull();
  });

  it('T006-clave inválida (HTTP 400) lanza 502 YOUTUBE_API_ERROR sin exponer la clave', async function throwsOnInvalidKey() {
    freezeNow();
    const challenge = useChallenge();
    const invalidKeyBody = {
      error: {
        code: 400,
        message: 'API key not valid. Please pass a valid API key.',
        errors: [{ reason: 'keyInvalid' }],
      },
    };
    const failingFetch = vi.fn(function invalidKeyFetch() {
      return Promise.resolve(createJsonResponse(invalidKeyBody, { ok: false, status: 400 }));
    });
    vi.stubGlobal('fetch', failingFetch);

    const error = await captureError(searchForChallenge(challenge));

    expect(failingFetch).toHaveBeenCalledTimes(1);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(502);
    expect(error.code).toBe('YOUTUBE_API_ERROR');
    expect(error.message).toBe('YouTube API request failed');
    expectNoApiKeyLeak(error);
    expect(challenge.lastSearchAt).toBeNull();
  });

  it('T006-fallo en videos.list lanza 502 YOUTUBE_API_ERROR y no persiste datos', async function throwsOnDetailFailure() {
    freezeNow();
    const challenge = useChallenge();
    let callCount = 0;
    const failingFetch = vi.fn(function sequenceFetch() {
      callCount += 1;

      if (callCount === 1) {
        return Promise.resolve(
          createJsonResponse({
            items: [createSearchItem({ videoId: 'video-1', channelId: 'UC-1' })],
          }),
        );
      }

      return Promise.reject(new Error('videos.list unavailable'));
    });
    vi.stubGlobal('fetch', failingFetch);

    const error = await captureError(searchForChallenge(challenge));

    expect(failingFetch).toHaveBeenCalledTimes(2);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(502);
    expect(error.code).toBe('YOUTUBE_API_ERROR');
    expectNoApiKeyLeak(error);
    expect(listVideos()).toEqual([]);
    expect(listCompanies()).toEqual([]);
    expect(findChallengeById(CHALLENGE_ID).lastSearchAt).toBeNull();
  });

  it('T006 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    freezeNow();
    const challenge = useChallenge();
    stubYouTubeFetch(createSingleVideoFixture());

    await searchForChallenge(challenge);

    const after = readRealDataSnapshot();
    expect(after).toEqual(before);
  });
});
