import { Router } from 'express';
import { requireAdmin } from '../auth/auth.middleware.js';
import {
  createChallengeRecord,
  deleteChallengeRecord,
  getChallengeById,
  getChallengeVideos,
  getChallengesPage,
  getRanking,
  searchChallenge,
  updateChallengeRecord,
} from './challenges.service.js';

//=====================
// RUTA DE RETOS
//=====================

export const challengesRouter = Router();

challengesRouter.post('/challenges', requireAdmin, function handleCreateChallenge(req, res, next) {
  try {
    const challenge = createChallengeRecord(req.body ?? {}, req.user.userId);

    res.status(201).json(challenge);
  } catch (error) {
    next(error);
  }
});

challengesRouter.put('/challenges/:challengeId', requireAdmin, function handleUpdateChallenge(req, res, next) {
  try {
    const challenge = updateChallengeRecord(req.params.challengeId, req.body ?? {});

    res.status(200).json(challenge);
  } catch (error) {
    next(error);
  }
});

challengesRouter.delete('/challenges/:challengeId', requireAdmin, function handleDeleteChallenge(req, res, next) {
  try {
    deleteChallengeRecord(req.params.challengeId);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

challengesRouter.get('/challenges', function handleGetChallenges(req, res, next) {
  try {
    res.json(getChallengesPage(req.query.hashtag, req.query.page, req.query.limit));
  } catch (error) {
    next(error);
  }
});

challengesRouter.get('/challenges/:challengeId', function handleGetChallenge(req, res, next) {
  try {
    res.json(getChallengeById(req.params.challengeId));
  } catch (error) {
    next(error);
  }
});

challengesRouter.get('/challenges/:challengeId/videos', function handleGetChallengeVideos(req, res, next) {
  try {
    res.json(getChallengeVideos(req.params.challengeId));
  } catch (error) {
    next(error);
  }
});

challengesRouter.post(
  '/challenges/:challengeId/search',
  requireAdmin,
  async function handleSearchChallenge(req, res, next) {
    try {
      const result = await searchChallenge(req.params.challengeId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },
);

challengesRouter.get('/challenges/:challengeId/ranking', function handleGetRanking(req, res, next) {
  try {
    res.json(getRanking(req.params.challengeId));
  } catch (error) {
    next(error);
  }
});
