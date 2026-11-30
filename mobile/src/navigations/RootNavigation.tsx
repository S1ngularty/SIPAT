
import React, { useCallback, useEffect, useState } from "react";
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
import OnboardingScreen from "../features/onboard-welcome/screens/WelcomeOnboardingScreen";

export type RootStackParamList = {
  Welcome: undefined;
  Auth: undefined;
  User: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

const WELCOME_STORAGE_KEY = "sipat_welcome_completed";

const DARK_SURFACE_ROUTES: ReadonlySet<string> = new Set([
  "VideoScanning",
]);

export default function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();
  const { isOffline } = useNetwork();

  const navigationRef = useNavigationContainerRef<ParamListBase>();

  const [statusBarStyle, setStatusBarStyle] = useState<"light" | "dark">(
    "dark",
  );

  // Welcome onboarding persistence
  const [welcomeBoardIsSeen, setWelcomeBoardIsSeen] = useState<
    boolean | null
  >(null);

  // Clerk bootstrap state
  const [hasBootstrapped, setHasBootstrapped] = useState(false);

  /**
   * Load welcome onboarding completion status.
   */
  useEffect(() => {
    const loadWelcomeStatus = async () => {
      try {
        const completed = await AsyncStorage.getItem(
          WELCOME_STORAGE_KEY,
        );

        setWelcomeBoardIsSeen(completed === "true");
      } catch (error) {
        console.error(
          "Failed to load welcome onboarding status:",
          error,
        );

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
      console.error(
        "Failed to save welcome onboarding status:",
        error,
      );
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
   * Synchronize status bar appearance based on the active route.
   */
  const syncStatusBar = useCallback(() => {
    const route = navigationRef.getCurrentRoute();

    setStatusBarStyle(
      route && DARK_SURFACE_ROUTES.has(route.name)
        ? "light"
        : "dark",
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
  }, [
    syncStatusBar,
    isOffline,
    welcomeBoardIsSeen,
    goToOfflineHome,
  ]);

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
  const showUserExperience =
    isOffline || isSignedIn || !isLoaded;

  console.log(
    "Is signedIn?:",
    isSignedIn,
    "Is offline?:",
    isOffline,
  );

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
          ) : showUserExperience ? (
            <RootStack.Screen
              name="User"
              component={UserNavigation}
            />
          ) : (
            <RootStack.Screen
              name="Auth"
              component={AuthNavigator}
            />
          )}
        </RootStack.Navigator>
      </NavigationContainer>

      <StatusBar style={statusBarStyle} animated />
    </>
  );
}
