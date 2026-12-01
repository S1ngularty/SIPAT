import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "@clerk/expo";
import { useNetwork } from "../../../network/NetworkProvider";
import { profileApi } from "../../profile/profileApi";

interface OnboardContextType {
  /**
   * `null` until the signed-in account's status is known.
   * `false` means registration onboarding is still due.
   */
  hasSeenOnboardRegistration: boolean | null;
  setHasSeenOnboardRegistration: React.Dispatch<
    React.SetStateAction<boolean | null>
  >;
  /** Dismiss onboarding and persist the chosen crops + seen flag. */
  completeRegistrationOnboarding: (
    preferredCrops?: string[],
  ) => Promise<void>;
}

export const OnboardContext = createContext<OnboardContextType | undefined>(
  undefined,
);

export function OnboardProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const { isOffline } = useNetwork();

  const [hasSeenOnboardRegistration, setOnboardStatus] = useState<
    boolean | null
  >(null);

  // Clerk's `getToken` changes identity between renders; keep it in a ref so
  // the status loader stays stable.
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  /**
   * Invalidates any in-flight status read. A newer, authoritative value (from
   * sign-up or from completing onboarding) must never be overwritten by a
   * slower request that started earlier.
   */
  const requestIdRef = useRef(0);

  const setHasSeenOnboardRegistration = useCallback<
    React.Dispatch<React.SetStateAction<boolean | null>>
  >((value) => {
    requestIdRef.current += 1;
    setOnboardStatus(value);
  }, []);

  // Load the persisted status for the signed-in account. This covers cold
  // starts, reinstalls and devices that never saw the sign-up response.
  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !userId) {
      // Signing out must not leak the previous account's status into the next
      // session.
      requestIdRef.current += 1;
      setOnboardStatus(null);
      return;
    }

    // Offline: keep whatever we already know for this session.
    if (isOffline) return;

    const requestId = ++requestIdRef.current;

    void (async () => {
      try {
        const token = await getTokenRef.current();
        const profile = await profileApi.getMe(token);

        if (requestId !== requestIdRef.current) return;

        // Only an explicit `false` means onboarding is still due. Accounts
        // created before the flag existed have `undefined` and must not be
        // asked again.
        setOnboardStatus(profile.isSeenRegistrationBoard !== false);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;

        const status = (error as Error & { status?: number }).status;

        // Right after sign-up this 404s until POST /signup has created the
        // document. The sign-up flow already set an explicit `false`, and that
        // value must win. Any other failure falls back to "already seen" so a
        // bad profile request can never leave the status stuck at `null`.
        if (status !== 404) {
          console.warn(
            "Failed to load registration onboarding status:",
            error,
          );
        }

        setOnboardStatus((prev) => prev ?? true);
      }
    })();
  }, [isLoaded, isSignedIn, userId, isOffline]);

  const completeRegistrationOnboarding = useCallback(
    async (preferredCrops: string[] = []) => {
      // Optimistic update: leave the screen right away instead of waiting for
      // the profile request to finish.
      setHasSeenOnboardRegistration(true);

      if (!isSignedIn || isOffline) return;

      try {
        const token = await getTokenRef.current();

        await profileApi.updateMe(
          {
            isSeenRegistrationBoard: true,
            // Only send a non-empty selection so we never wipe crops a user
            // picked earlier if they skipped this step.
            ...(preferredCrops.length > 0 ? { preferredCrops } : {}),
          },
          token,
        );
      } catch (error) {
        // The screen stays dismissed for this session; the next cold start
        // re-reads the backend and can retry the persistence.
        console.warn(
          "Failed to persist registration onboarding completion:",
          error,
        );
      }
    },
    [isSignedIn, isOffline, setHasSeenOnboardRegistration],
  );

  return (
    <OnboardContext.Provider
      value={{
        hasSeenOnboardRegistration,
        setHasSeenOnboardRegistration,
        completeRegistrationOnboarding,
      }}
    >
      {children}
    </OnboardContext.Provider>
  );
}

export function useOnboard(): OnboardContextType {
  const context = useContext(OnboardContext);

  if (!context) {
    throw new Error("useOnboard must be used within an OnboardProvider");
  }

  return context;
}
