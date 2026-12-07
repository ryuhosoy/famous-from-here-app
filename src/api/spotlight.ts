import { sampleCityPinsForSpotlight } from './cities';
import { fetchCelebritiesByCandidates, NotFoundError } from './wikipedia';
import { Lang } from '../i18n';
import { matchesInterestCategories } from '../occupation';
import { Celebrity, Coordinates, OccupationId } from '../types';

export type DailySpotlight = {
  celebrity: Celebrity;
  placeUsed: string;
  coordinates: Coordinates;
  candidates: string[];
};

function pickRandom<T>(items: T[]): T | null {
  if (items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Tries several random cities until it finds a celebrity matching the user's interests.
 */
export async function pickDailySpotlight(
  interests: OccupationId[],
  lang: Lang,
  maxCityAttempts = 14
): Promise<DailySpotlight | null> {
  const cities = sampleCityPinsForSpotlight(lang, maxCityAttempts);

  for (const city of cities) {
    try {
      const result = await fetchCelebritiesByCandidates(city.candidates, lang);
      const matched = result.celebrities.filter((item) => matchesInterestCategories(item, interests));
      const celebrity = pickRandom(matched);
      if (!celebrity) continue;

      return {
        celebrity,
        placeUsed: result.placeUsed,
        coordinates: city.coordinates,
        candidates: city.candidates,
      };
    } catch (e) {
      if (!(e instanceof NotFoundError)) {
        console.warn('pickDailySpotlight city failed', city.name, e);
      }
    }
  }

  return null;
}