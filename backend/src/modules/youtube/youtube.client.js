import { HttpError } from '../../config/http-error.js';

const API_BASE_URL = 'https://www.googleapis.com/youtube/v3';
const GENERIC_ERROR_MESSAGE = 'YouTube API request failed';

//=====================
// CLIENTE DE YOUTUBE
//=====================

export class YouTubeClient {
  constructor({ apiKey, fetchImpl = fetch }) {
    this.apiKey = apiKey;
    this.fetchImpl = fetchImpl;
  }

  async searchVideos(hashtag) {
    // UNA SOLA PÁGINA: la API devuelve como máximo 50 resultados por llamada.
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      q: hashtag,
      maxResults: '50',
      key: this.apiKey,
    });

    return this.requestItems('search', params);
  }

  async getVideoDetails(videoIds) {
    const params = new URLSearchParams({
      part: 'snippet,contentDetails,statistics',
      id: videoIds.join(','),
      key: this.apiKey,
    });

    return this.requestItems('videos', params);
  }

  async getChannels(channelIds) {
    const params = new URLSearchParams({
      part: 'snippet',
      id: channelIds.join(','),
      key: this.apiKey,
    });

    return this.requestItems('channels', params);
  }

  // EL ERROR ES GENÉRICO: la URL contiene la clave y nunca debe aparecer en el mensaje.
  async requestItems(resource, params) {
    const url = `${API_BASE_URL}/${resource}?${params.toString()}`;

    let response;
    try {
      response = await this.fetchImpl(url);
    } catch {
      throw new HttpError(502, 'YOUTUBE_API_ERROR', GENERIC_ERROR_MESSAGE);
    }

    if (response.ok === false) {
      throw new HttpError(502, 'YOUTUBE_API_ERROR', GENERIC_ERROR_MESSAGE);
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new HttpError(502, 'YOUTUBE_API_ERROR', GENERIC_ERROR_MESSAGE);
    }

    if (payload === null || typeof payload !== 'object' || !Array.isArray(payload.items)) {
      throw new HttpError(502, 'YOUTUBE_API_ERROR', GENERIC_ERROR_MESSAGE);
    }

    return payload.items;
  }
}

export function createYouTubeClient(options) {
  return new YouTubeClient(options);
}
