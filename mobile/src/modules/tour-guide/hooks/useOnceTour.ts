import { useCallback, useEffect, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SEEN_PREFIX = "sipat:tour:seen:";

const seenKey = (tourId: string) => `${SEEN_PREFIX}${tourId}`;

/**
 * Clears the "already seen" flags so tours can start again. With no `tourId`
 * every SIPAT tour is reset; the screen `useOnceTour` hooks then replay their
 * tour the next time they are focused.
 */
export async function resetTourSeen(tourId?: string): Promise<void> {
  try {
    if (tourId) {
      await AsyncStorage.removeItem(seenKey(tourId));
      return;
    }

    const keys = await AsyncStorage.getAllKeys();
    const tourKeys = keys.filter((key) => key.startsWith(SEEN_PREFIX));

    if (tourKeys.length > 0) {
      await AsyncStorage.multiRemove(tourKeys);
    }
  } catch (error) {
    console.warn("Failed to reset tour guide state:", error);
  }
}

/**
 * Starts a tour the first time its screen is focused, then remembers it so it
 * does not show again. The seen flag is stored before starting so leaving the
 * screen mid-tour does not replay it on every visit.
 *
 * `startTour` is read through a ref: the guideway controller changes identity
 * whenever the tour state changes (e.g. when the tour starts) and should not
 * retrigger this effect.
 */
export default function useOnceTour(
  tourId: string,
  startTour: (tourId: string) => void,
  options: { enabled?: boolean; delayMs?: number } = {},
) {
  const { enabled = true, delayMs = 500 } = options;
  const startRef = useRef(startTour);

  useEffect(() => {
    startRef.current = startTour;
  }, [startTour]);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;

      let cancelled = false;

      const timer = setTimeout(async () => {
        const key = seenKey(tourId);
        const seen = await AsyncStorage.getItem(key).catch(() => null);
        if (seen || cancelled) return;

        void AsyncStorage.setItem(key, "1").catch(() => undefined);
        startRef.current(tourId);
      }, delayMs);

      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [delayMs, enabled, tourId]),
  );
}
