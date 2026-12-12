import React, { useCallback, useEffect, useState } from "react";
import {
  NavigationContainer,
  type NavigatorScreenParams,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "@clerk/expo";

import AuthNavigator from "./AuthStackNavigation";
import UserNavigation, { type UserStackParamList } from "./UserNavigation";
import { rootNavigationRef } from "./navigationRef";
import { useNetwork } from "../network/NetworkProvider";
import { OFFLINE_ROUTE_NAMES } from "./offlineRoutes";
import WelcomeOnboardingScreen from "../features/onboard/screens/WelcomeOnboardingScreen";
import RegistrationOnboardingScreen from "../features/onboard/screens/RegistrationOnboardingScreen";
import { useOnboard } from "../features/onboard/context/OnboardContext";

export type RootStackParamList = {
  Welcome: undefined;
  RegistrationOnboarding: undefined;
  Auth: undefined;
  User: NavigatorScreenParams<UserStackParamList> | undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

const WELCOME_STORAGE_KEY = "sipat_welcome_completed";

const DARK_SURFACE_ROUTES: ReadonlySet<string> = new Set(["VideoScanning"]);

export default function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();
  const { isOffline } = useNetwork();
  const { hasSeenOnboardRegistration, completeRegistrationOnboarding } =
    useOnboard();

  const navigationRef = rootNavigationRef;

  const [statusBarStyle, setStatusBarStyle] = useState<"light" | "dark">(
    "dark",
  );

  // Welcome onboarding persistence
  const [welcomeBoardIsSeen, setWelcomeBoardIsSeen] = useState<boolean | null>(
    null,
  );

  // Clerk bootstrap state
  const [hasBootstrapped, setHasBootstrapped] = useState(false);

  // Escape hatch: a hung Clerk bootstrap must never leave the app on the bare
  // native background (which is green) forever.
  const [startupTimedOut, setStartupTimedOut] = useState(false);

  /**
   * Load welcome onboarding completion status.
   */
  useEffect(() => {
    const loadWelcomeStatus = async () => {
      try {
        const completed = await AsyncStorage.getItem(WELCOME_STORAGE_KEY);

        setWelcomeBoardIsSeen(completed === "true");
      } catch (error) {
        console.error("Failed to load welcome onboarding status:", error);

        setWelcomeBoardIsSeen(false);
      }
    };

    loadWelcomeStatus();
  }, []);

  /**
   * Persist welcome onboarding completion.
   */
  const completeWelcome = useCallback(async () => {
    try {
      await AsyncStorage.setItem(WELCOME_STORAGE_KEY, "true");
    } catch (error) {
      console.error("Failed to save welcome onboarding status:", error);
    } finally {
      setWelcomeBoardIsSeen(true);
    }
  }, []);

  /**
   * Track whether Clerk has initialized or the app has entered
   * its limited offline experience.
   */
  useEffect(() => {
    if (isLoaded || isOffline) {
      setHasBootstrapped(true);
    }
  }, [isLoaded, isOffline]);

  /**
   * The splash screen already gives Clerk a bounded amount of time. Mirror
   * that here so the navigator also stops waiting instead of sitting on a
   * blank background if bootstrap never reports back.
   */
  useEffect(() => {
    if (hasBootstrapped || isOffline) return;

    const timeout = setTimeout(() => setStartupTimedOut(true), 6_000);

    return () => clearTimeout(timeout);
  }, [hasBootstrapped, isOffline]);

  /**
   * Synchronize status bar appearance based on the active route.
   */
  const syncStatusBar = useCallback(() => {
    const route = navigationRef.getCurrentRoute();

    setStatusBarStyle(
      route && DARK_SURFACE_ROUTES.has(route.name) ? "light" : "dark",
    );
  }, [navigationRef]);

  /**
   * Redirect online-only screens to the offline Home experience.
   */
  const goToOfflineHome = useCallback(() => {
    if (!navigationRef.isReady()) return;

    const route = navigationRef.getCurrentRoute();

    // Never interrupt the welcome onboarding.
    if (route?.name === "Welcome") return;

    // Already inside an offline-compatible route.
    if (route && OFFLINE_ROUTE_NAMES.has(route.name)) return;

    navigationRef.reset({
      index: 0,
      routes: [{ name: "User" }],
    });
  }, [navigationRef]);

  /**
   * Apply offline navigation guard when connectivity changes.
   */
  useEffect(() => {
    if (isOffline && welcomeBoardIsSeen === true) {
      goToOfflineHome();
    }
  }, [isOffline, welcomeBoardIsSeen, goToOfflineHome]);

  /**
   * Navigation state listener.
   */
  const handleNavigationChange = useCallback(() => {
    syncStatusBar();

    if (isOffline && welcomeBoardIsSeen === true) {
      goToOfflineHome();
    }
  }, [syncStatusBar, isOffline, welcomeBoardIsSeen, goToOfflineHome]);

  /**
   * Wait for welcome persistence and Clerk initialization.
   *
   * The onboarding status is deliberately NOT part of this gate: if its
   * request is slow or fails, the navigator must still render. It is only used
   * below to decide whether the registration board is due.
   */
  if (
    welcomeBoardIsSeen === null ||
    (!startupTimedOut && !hasBootstrapped && !isOffline && !isLoaded)
  ) {
    return <StatusBar style="dark" animated />;
  }

  /**
   * Offline is a limited, guest-capable experience.
   * Signed-in users also access the User navigation.
   */
  const showUserExperience = isOffline || isSignedIn || !isLoaded;

  /**
   * Only signed-in, online accounts that explicitly have not seen the
   * registration board are sent through the crop onboarding.
   */
  const showRegistrationOnboarding =
    isSignedIn && !isOffline && hasSeenOnboardRegistration === false;

  return (
    <>
      <NavigationContainer
        ref={navigationRef}
        onReady={handleNavigationChange}
        onStateChange={handleNavigationChange}
      >
        <RootStack.Navigator
          screenOptions={{
            headerShown: false,
            // Top-level screens change by condition (welcome -> registration ->
            // home). Treat those as forward transitions and keep them a simple
            // cross-fade instead of a mixed slide/pop.
            animation: "fade",
            animationTypeForReplace: "push",
          }}
        >
          {!welcomeBoardIsSeen ? (
            <RootStack.Screen name="Welcome">
              {() => (
                <WelcomeOnboardingScreen
                  onGetStarted={completeWelcome}
                  onSkip={completeWelcome}
                />
              )}
            </RootStack.Screen>
          ) : showRegistrationOnboarding ? (
            <RootStack.Screen name="RegistrationOnboarding">
              {() => (
                <RegistrationOnboardingScreen
                  onComplete={completeRegistrationOnboarding}
                  onSkip={completeRegistrationOnboarding}
                />
              )}
            </RootStack.Screen>
          ) : showUserExperience ? (
            <RootStack.Screen name="User" component={UserNavigation} />
          ) : (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          )}
        </RootStack.Navigator>
      </NavigationContainer>

      <StatusBar style={statusBarStyle} animated />
    </>
  );
}
