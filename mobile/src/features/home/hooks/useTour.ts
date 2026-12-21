import { useRef } from "react";
import type { ScrollView } from "react-native";
import { useTour, useTourTarget } from "guideway";

/**
 * Target refs for the home tour. Targets inside the vertical ScrollView get
 * `scrollRef` so the tour scrolls them into view before highlighting.
 */
export default function useHomeTour() {
  const scrollRef = useRef<ScrollView>(null);

  const chatHeaderTarget = useTourTarget("home-header-chat");
  const notificationHeaderTarget = useTourTarget("home-header-notification");
  const weatherTarget = useTourTarget("home-weather", { scrollRef });
  const chatPromptTarget = useTourTarget("home-chat-prompt", { scrollRef });
  const recentDiagnosesTarget = useTourTarget("home-recent-diagnoses", {
    scrollRef,
  });
  const browseProblemsTarget = useTourTarget("home-browse-problems", {
    scrollRef,
  });

  const { start: startHomeTour } = useTour();

  return {
    scrollRef,
    chatHeaderTarget,
    notificationHeaderTarget,
    weatherTarget,
    chatPromptTarget,
    recentDiagnosesTarget,
    browseProblemsTarget,
    startHomeTour,
  };
}
