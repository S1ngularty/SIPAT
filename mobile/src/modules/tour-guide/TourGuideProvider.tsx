import React from "react";

import { TourProvider as GuidewayProvider } from "guideway";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { homeTour } from "./tours/homeTour";
import { accountSettingsTour } from "./tours/accountSettingsTour";
import TourTooltip from "./TourTooltip";

const tours = [homeTour, accountSettingsTour];

export default function AppTourProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();

  return (
    <GuidewayProvider
      tours={tours}
      insets={insets}
      colorScheme="light"
      tooltipComponent={TourTooltip}
      allowTargetInteraction={false}
      // `storage` / `showOnce` auto-start is intentionally not used: it would
      // start the tour at app launch regardless of which screen is visible.
      // Each screen claims its tour once on focus via `useOnceTour`.
    >
      {children}
    </GuidewayProvider>
  );
}
