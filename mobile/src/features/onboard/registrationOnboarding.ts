import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Local hint that a signed-in account still has to see registration onboarding.
 *
 * The backend (`hasSeenOnboardScreen` on the user document) is the source of
 * truth; this hint exists so the root navigator can react immediately after
 * sign-up without waiting for the profile request to finish.
 *
 * The key is scoped per Clerk user so one account can never consume another
 * account's onboarding on a shared device.
 */
const STORAGE_KEY_PREFIX = "pending_registration_onboarding:";

type Listener = () => void;

const listeners = new Set<Listener>();

const storageKey = (userId: string): string => `${STORAGE_KEY_PREFIX}${userId}`;

const notify = (): void => {
  listeners.forEach((listener) => listener());
};

/** Subscribe to onboarding-state changes; returns an unsubscribe function. */
export const subscribeToRegistrationOnboarding = (
  listener: Listener,
): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/**
 * Tell listeners the onboarding state may have changed, without touching the
 * stored hint (for example once `POST /signup` has created the user document).
 */
export const notifyRegistrationOnboardingChanged = (): void => {
  notify();
};

/** Remember that this account still has to see registration onboarding. */
export const markRegistrationOnboardingPending = async (
  userId: string,
): Promise<void> => {
  await AsyncStorage.setItem(storageKey(userId), "true");
  notify();
};

/** Forget the local hint once onboarding has been seen or persisted. */
export const clearRegistrationOnboardingPending = async (
  userId: string,
  options: { notify?: boolean } = {},
): Promise<void> => {
  await AsyncStorage.removeItem(storageKey(userId));

  if (options.notify ?? true) {
    notify();
  }
};

/** Whether the local hint says this account still needs onboarding. */
export const isRegistrationOnboardingPending = async (
  userId: string,
): Promise<boolean> => {
  return (await AsyncStorage.getItem(storageKey(userId))) === "true";
};
