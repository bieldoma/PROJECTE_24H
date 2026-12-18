import { readJson, writeJson } from '../../config/json-store.js';

const CHALLENGES_FILE = 'challenges.json';

//=====================
// REPOSITORIO DE RETOS
//=====================

export function listChallenges() {
  return readJson(CHALLENGES_FILE, []);
}

export function findChallengeById(challengeId) {
  const challenges = listChallenges();
  const challenge = challenges.find(function matchesId(item) {
    return item.challengeId === challengeId;
  });

  return challenge ?? null;
}

export function createChallenge(challenge) {
  const challenges = listChallenges();
  challenges.push(challenge);
  writeJson(CHALLENGES_FILE, challenges);

  return challenge;
}

export function updateChallenge(challenge) {
  const challenges = listChallenges();
  const index = challenges.findIndex(function matchesId(item) {
    return item.challengeId === challenge.challengeId;
  });

  if (index === -1) {
    return null;
  }

  challenges[index] = challenge;
  writeJson(CHALLENGES_FILE, challenges);

  return challenge;
}

export function deleteChallenge(challengeId) {
  const challenges = listChallenges();
  const remaining = challenges.filter(function keepsOtherChallenges(item) {
    return item.challengeId !== challengeId;
  });

  writeJson(CHALLENGES_FILE, remaining);

  return remaining.length !== challenges.length;
}

export function updateLastSearchAt(challengeId, lastSearchAt) {
  const challenges = listChallenges();
  const challenge = challenges.find(function matchesId(item) {
    return item.challengeId === challengeId;
  });

  if (challenge === undefined) {
    return null;
  }

  challenge.lastSearchAt = lastSearchAt;
  writeJson(CHALLENGES_FILE, challenges);

  return challenge;
}

export function updateChallengeWinner(challengeId, winner) {
  const challenges = listChallenges();
  const challenge = challenges.find(function matchesId(item) {
    return item.challengeId === challengeId;
  });

  if (challenge === undefined) {
    return null;
  }

  challenge.winner = winner;
  writeJson(CHALLENGES_FILE, challenges);

  return challenge;
}
