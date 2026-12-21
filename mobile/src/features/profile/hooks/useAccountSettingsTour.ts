import { useRef } from "react";
import type { ScrollView } from "react-native";
import { useTour, useTourTarget } from "guideway";

/**
 * Target refs for the account settings tour. Every section lives inside the
 * scroll view, so each target gets `scrollRef` to be scrolled into view.
 */
export default function useAccountSettingsTour() {
  const scrollRef = useRef<ScrollView>(null);

  const profileTarget = useTourTarget("account-profile", { scrollRef });
  const accountTarget = useTourTarget("account-account", { scrollRef });
  const farmTarget = useTourTarget("account-farm", { scrollRef });
  const preferencesTarget = useTourTarget("account-preferences", { scrollRef });
  const supportTarget = useTourTarget("account-support", { scrollRef });
  const logoutTarget = useTourTarget("account-logout", { scrollRef });

  const { start: startTour } = useTour();

  return {
    scrollRef,
    profileTarget,
    accountTarget,
    farmTarget,
    preferencesTarget,
    supportTarget,
    logoutTarget,
    startTour,
  };
}
