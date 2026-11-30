import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  NavigationContainer,
  useNavigationContainerRef,
  type ParamListBase,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "@clerk/expo";

import AuthNavigator from "./AuthStackNavigation";
import UserNavigation from "./UserNavigation";
import { useNetwork } from "../network/NetworkProvider";
import { OFFLINE_ROUTE_NAMES } from "./offlineRoutes";
import OnboardingScreen from "../features/onboard/screens/WelcomeOnboardingScreen";
import RegistrationOnboardingScreen from "../features/onboard/screens/RegistrationOnboardingScreen";
import { profileApi } from "../features/profile/profileApi";
import {
  clearRegistrationOnboardingPending,
  isRegistrationOnboardingPending,
  subscribeToRegistrationOnboarding,
} from "../features/onboard/registrationOnboarding";

export type RootStackParamList = {
  Welcome: undefined;
  Auth: undefined;
  User: undefined;
  RegistrationOnboarding: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

const WELCOME_STORAGE_KEY = "sipat_welcome_completed";

const DARK_SURFACE_ROUTES: ReadonlySet<string> = new Set(["VideoScanning"]);

export default function RootNavigator() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const { isOffline } = useNetwork();

  // Clerk's `getToken` changes identity between renders; read it from a ref so
  // the onboarding checks stay stable and don't re-fire every render.
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  const navigationRef = useNavigationContainerRef<ParamListBase>();

  const [statusBarStyle, setStatusBarStyle] = useState<"light" | "dark">(
    "dark",
  );

  // Welcome onboarding persistence
  const [welcomeBoardIsSeen, setWelcomeBoardIsSeen] = useState<boolean | null>(
    null,
  );

  // Clerk bootstrap state
  const [hasBootstrapped, setHasBootstrapped] = useState(false);

  const [isRegistrationOnboardingDue, setIsRegistrationOnboardingDue] =
    useState(false);

  // Monotonic id so an older, slower status check can never overwrite a newer
  // result. Without this, the `GET /users/me` that fires right after
  // `signUp.finalize()` (before `POST /signup` created the document) can 404
  // *after* onboarding was shown and pull the user straight back to Home.
  const onboardingCheckIdRef = useRef(0);

  /**
   * Decide whether the signed-in account still has to see registration
   * onboarding.
   *
   * The local hint is checked first because sign-up writes it immediately; the
   * backend flag then covers reinstalls, new devices and interrupted sessions.
   * Only an explicit `false` from the backend means onboarding is due, so
   * accounts created before the flag existed are never interrupted.
   */
  const checkRegistrationOnboarding = useCallback(async () => {
    const checkId = ++onboardingCheckIdRef.current;
    const isLatest = () => checkId === onboardingCheckIdRef.current;

    if (!isSignedIn || !userId) {
      setIsRegistrationOnboardingDue(false);
      return;
    }

    try {
      if (await isRegistrationOnboardingPending(userId)) {
        if (isLatest()) setIsRegistrationOnboardingDue(true);
        return;
      }
    } catch (error) {
      console.warn("Failed to read registration onboarding hint:", error);
    }

    if (!isLatest()) return;

    if (isOffline) {
      setIsRegistrationOnboardingDue(false);
      return;
    }

    try {
      const token = await getTokenRef.current();

      if (!isLatest()) return;

      const profile = await profileApi.getMe(token);

      if (!isLatest()) return;

      setIsRegistrationOnboardingDue(
        profile.hasSeenOnboardScreen === false,
      );
    } catch (error) {
      if (!isLatest()) return;

      // Right after sign-up this endpoint 404s until POST /signup has created
      // the profile. Leave the current (pending) state alone instead of hiding
      // the onboarding the sign-up flow just requested.
      if ((error as Error & { status?: number }).status === 404) return;

      // Never block the app because the profile could not be loaded.
      console.warn("Failed to check registration onboarding status:", error);
      setIsRegistrationOnboardingDue(false);
    }
  }, [isSignedIn, userId, isOffline]);

  // Re-check whenever the signed-in account or connectivity changes.
  useEffect(() => {
    void checkRegistrationOnboarding();
  }, [checkRegistrationOnboarding]);

  // Sign-up marks the hint as pending after this navigator has mounted, so
  // listen for that instead of relying on a one-time read.
  useEffect(() => {
    return subscribeToRegistrationOnboarding(() => {
      void checkRegistrationOnboarding();
    });
  }, [checkRegistrationOnboarding]);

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

  const completeRegistrationOnboarding = useCallback(async () => {
    // Invalidate any status check that is still in flight so it cannot bring
    // the screen back after the user dismissed it.
    onboardingCheckIdRef.current += 1;
    setIsRegistrationOnboardingDue(false);

    if (!userId) return;

    // Offline: keep the local hint so the account is asked again next launch,
    // when the completion can actually be persisted.
    if (isOffline) return;

    try {
      const token = await getTokenRef.current();
      await profileApi.updateMe({ hasSeenOnboardScreen: true }, token);
      // The backend now owns the state; skip the re-check so a momentarily
      // stale profile read cannot make the just-dismissed screen reappear.
      await clearRegistrationOnboardingPending(userId, { notify: false });
    } catch (error) {
      // Leave the hint in place so the next launch retries the persistence.
      console.warn(
        "Failed to persist registration onboarding completion:",
        error,
      );
    }
  }, [userId, isOffline]);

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
   * Wait for both welcome persistence and Clerk initialization.
   */
  if (
    welcomeBoardIsSeen === null ||
    (!hasBootstrapped && !isOffline && !isLoaded)
  ) {
    return <StatusBar style="dark" animated />;
  }

  /**
   * Offline is a limited, guest-capable experience.
   * Signed-in users also access the User navigation.
   */
  const showUserExperience = isOffline || isSignedIn || !isLoaded;

  const showRegistrationOnboarding =
    !isOffline && isSignedIn && isRegistrationOnboardingDue;

  console.log("Is signedIn?:", isSignedIn, "Is offline?:", isOffline);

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
            animation: "fade",
          }}
        >
          {!welcomeBoardIsSeen ? (
            <RootStack.Screen name="Welcome">
              {() => (
                <OnboardingScreen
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
