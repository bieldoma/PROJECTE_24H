const THUMBNAIL_BASE_URL = 'https://example.com/thumbnails';

function defaultThumbnails(identifier) {
  return {
    high: { url: `${THUMBNAIL_BASE_URL}/${identifier}-high.jpg` },
    medium: { url: `${THUMBNAIL_BASE_URL}/${identifier}-medium.jpg` },
    default: { url: `${THUMBNAIL_BASE_URL}/${identifier}-default.jpg` },
  };
}

export function createSearchItem({
  videoId,
  channelId = 'UC-default',
  title = `Vídeo ${videoId}`,
  publishedAt = '2026-12-12T00:00:00.000Z',
  thumbnails,
}) {
  return {
    id: { videoId },
    snippet: {
      title,
      channelId,
      publishedAt,
      thumbnails: thumbnails ?? defaultThumbnails(videoId),
    },
  };
}

export function createVideoItem({
  videoId,
  channelId = 'UC-default',
  title = `Vídeo ${videoId}`,
  publishedAt = '2026-12-12T00:00:00.000Z',
  duration = 'PT45S',
  viewCount = '0',
  likeCount = '0',
  thumbnails,
}) {
  return {
    id: videoId,
    snippet: {
      title,
      channelId,
      publishedAt,
      thumbnails: thumbnails ?? defaultThumbnails(videoId),
    },
    contentDetails: { duration },
    statistics: { viewCount, likeCount },
  };
}

export function createChannelItem({
  channelId,
  name = `Empresa ${channelId}`,
  handle = `@${channelId}`,
  description = `Descripción ${channelId}`,
  thumbnailUrl = `${THUMBNAIL_BASE_URL}/${channelId}-high.jpg`,
}) {
  return {
    id: channelId,
    snippet: {
      title: name,
      customUrl: handle,
      description,
      thumbnails: { high: { url: thumbnailUrl } },
    },
  };
}

export function createJsonResponse(payload, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    json: async function parseJson() {
      return payload;
    },
  };
}

function selectItemsById(items, idParameter) {
  if (idParameter === null || idParameter === '') {
    return items;
  }

  const requestedIds = idParameter.split(',');
  return items.filter(function matchesRequestedId(item) {
    return requestedIds.includes(item.id);
  });
}

export function createYouTubeMockFetch({ searchItems = [], videoItems = [], channelItems = [] } = {}) {
  const requests = [];

  async function fetchImpl(url) {
    const parsedUrl = new URL(url);
    const resource = parsedUrl.pathname.split('/').pop();
    const params = Object.fromEntries(parsedUrl.searchParams.entries());
    requests.push({ url, resource, params });

    let items;
    if (resource === 'search') {
      items = searchItems;
    } else if (resource === 'videos') {
      items = selectItemsById(videoItems, parsedUrl.searchParams.get('id'));
    } else if (resource === 'channels') {
      items = selectItemsById(channelItems, parsedUrl.searchParams.get('id'));
    } else {
      throw new Error(`Unexpected YouTube resource: ${resource}`);
    }

    return createJsonResponse({ items });
  }

  fetchImpl.requests = requests;
  return fetchImpl;
}
