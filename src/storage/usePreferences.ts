import { useCallback, useEffect, useRef, useState } from 'react';

import { OccupationId } from '../types';
import {
  loadPreferences,
  localDateKey,
  savePreferences,
  UserPreferences,
} from './preferences';

export function usePreferences() {
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const prefsRef = useRef<UserPreferences | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadPreferences();
      if (!cancelled) {
        prefsRef.current = loaded;
        setPrefs(loaded);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async (next: UserPreferences) => {
    prefsRef.current = next;
    setPrefs(next);
    await savePreferences(next).catch((e) => console.warn('savePreferences failed', e));
  }, []);

  const completeOnboarding = useCallback(
    async (interestCategories: OccupationId[]) => {
      const prev = prefsRef.current ?? {
        interestCategories: [],
        onboardingComplete: false,
        lastSpotlightDate: null,
      };
      await persist({
        ...prev,
        interestCategories,
        onboardingComplete: true,
      });
    },
    [persist]
  );

  const updateInterestCategories = useCallback(
    async (interestCategories: OccupationId[]) => {
      const prev = prefsRef.current;
      if (!prev) return;
      await persist({
        ...prev,
        interestCategories,
        onboardingComplete: true,
      });
    },
    [persist]
  );

  const markSpotlightShownToday = useCallback(async () => {
    const prev = prefsRef.current;
    if (!prev) return;
    const today = localDateKey();
    if (prev.lastSpotlightDate === today) return;
    await persist({ ...prev, lastSpotlightDate: today });
  }, [persist]);

  const needsOnboarding =
    prefs !== null && (!prefs.onboardingComplete || prefs.interestCategories.length === 0);

  const shouldShowDailySpotlight =
    prefs !== null &&
    prefs.onboardingComplete &&
    prefs.interestCategories.length > 0 &&
    prefs.lastSpotlightDate !== localDateKey();

  return {
    ready: prefs !== null,
    interestCategories: prefs?.interestCategories ?? [],
    needsOnboarding,
    shouldShowDailySpotlight,
    completeOnboarding,
    updateInterestCategories,
    markSpotlightShownToday,
  };
}