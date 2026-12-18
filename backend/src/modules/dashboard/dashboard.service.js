import { getChallenges } from '../challenges/challenges.service.js';
import { listCompanies } from '../companies/companies.repo.js';

//=====================
// SERVICIO DE DASHBOARD
//=====================

export function getDashboard() {
  // SE REUTILIZA getChallenges: aplica el ganador de T002 y ordena por createdAt desc.
  const challenges = getChallenges();
  const now = Date.now();

  const activeChallenges = [];
  const finishedChallenges = [];

  for (const challenge of challenges) {
    const endTime = new Date(challenge.endDate).getTime();
    const isFinished = Number.isFinite(endTime) && endTime <= now;

    if (isFinished) {
      finishedChallenges.push(challenge);
    } else {
      activeChallenges.push(challenge);
    }
  }

  return {
    counts: {
      challenges: challenges.length,
      activeChallenges: activeChallenges.length,
      finishedChallenges: finishedChallenges.length,
      companies: listCompanies().length,
    },
    activeChallenges,
    finishedChallenges,
  };
}
