import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";

import showToast from "../helper/toast";
import { useTranslation } from "../i18n";

/**
 * Lightweight backend health endpoint. It must be derived from the public API
 * URL the rest of the app already uses; a separate variable that is never
 * defined would make every health check fail and keep the app in offline mode.
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";
const SERVER_HEALTH_URL = API_URL ? `${API_URL}/api/v1/health` : "";
const HEALTH_CHECK_TIMEOUT_MS = 5000;
const POLL_INTERVAL_MS = 30000; // Check every 30s while app is active

/**
 * How long a connectivity change has to hold before it is applied and
 * announced. Brief drops (walking past a dead spot, switching cell towers,
 * flaky health checks) are absorbed while the current UI state persists.
 */
const NETWORK_SETTLE_DELAY_MS = 3000;

export type NetworkStatus = {
  /** `null` until the first NetInfo reading arrives. */
  isConnected: boolean | null;
  /** `null` when reachability has not been determined yet. */
  isInternetReachable: boolean | null;
  /** `null` until the first server check finishes. */
  isServerReachable: boolean | null;
  /**
   * True only when the device is definitely offline OR the server failed its health check.
   * Unknown states stay `false` so cold starts don't flash an offline banner.
   */
  isOffline: boolean;
  /** False until the first NetInfo reading arrives. */
  isInitialized: boolean;
  /** Manually trigger a server health check (e.g., on a "Retry" button). */
  recheckServer: () => Promise<boolean>;
};

type NetworkSnapshot = Omit<NetworkStatus, "recheckServer">;

const INITIAL_STATUS: NetworkSnapshot = {
  isConnected: null,
  isInternetReachable: null,
  isServerReachable: null,
  isOffline: false,
  isInitialized: false,
};

const NetworkContext = createContext<NetworkStatus | null>(null);

const computeIsOffline = (
  isConnected: boolean | null,
  isInternetReachable: boolean | null,
  isServerReachable: boolean | null,
): boolean =>
  isConnected === false ||
  isInternetReachable === false ||
  isServerReachable === false;

const snapshotsEqual = (a: NetworkSnapshot, b: NetworkSnapshot): boolean =>
  a.isConnected === b.isConnected &&
  a.isInternetReachable === b.isInternetReachable &&
  a.isServerReachable === b.isServerReachable &&
  a.isOffline === b.isOffline &&
  a.isInitialized === b.isInitialized;

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { t } = useTranslation();

  // Read through a ref inside timers so the toast always uses the language the
  // user has currently settled on.
  const tRef = useRef(t);
  tRef.current = t;

  const [status, setStatus] = useState<NetworkSnapshot>(INITIAL_STATUS);

  /** Last raw reading, including changes still waiting to settle. */
  const latestRawRef = useRef<NetworkSnapshot>(INITIAL_STATUS);
  /** State actually exposed to the app (persists until a change settles). */
  const committedRef = useRef<NetworkSnapshot>(INITIAL_STATUS);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);
  const isCheckingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;

      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, []);

  const commitSnapshot = useCallback((snapshot: NetworkSnapshot) => {
    committedRef.current = snapshot;

    if (isMountedRef.current) {
      setStatus(snapshot);
    }
  }, []);

  /**
   * Feed a raw connectivity reading into the settling logic.
   *
   * - Same offline/online mode as the committed state: apply immediately (the
   *   extra fields like server reachability stay fresh) and cancel any pending
   *   flip — this is how quick flaps are ignored.
   * - Different mode: keep the committed state for NETWORK_SETTLE_DELAY_MS.
   *   Only if the new mode still holds after the delay do we commit it and
   *   announce it with a localized toast.
   */
  const pushRawStatus = useCallback(
    (raw: NetworkSnapshot, options?: { skipSettle?: boolean }) => {
      latestRawRef.current = raw;

      const committed = committedRef.current;

      // Cold start: the very first reading is applied immediately so splash
      // and bootstrap can proceed, and first server health result is applied
      // without a toast — otherwise every launch would announce a state the
      // user did not change. Later transitions are debounced and announced.
      const isInitialSnapshot =
        !committed.isInitialized || options?.skipSettle === true;

      if (isInitialSnapshot && raw.isInitialized) {
        if (settleTimerRef.current) {
          clearTimeout(settleTimerRef.current);
          settleTimerRef.current = null;
        }

        commitSnapshot(raw);
        return;
      }

      if (raw.isOffline === committed.isOffline) {
        if (settleTimerRef.current) {
          clearTimeout(settleTimerRef.current);
          settleTimerRef.current = null;
        }

        if (!snapshotsEqual(committed, raw)) {
          commitSnapshot(raw);
        }

        return;
      }

      // A flip is already counting down; the callback reads the latest raw
      // reading, so newer updates don't need to restart the window.
      if (settleTimerRef.current) return;

      settleTimerRef.current = setTimeout(() => {
        settleTimerRef.current = null;

        const latest = latestRawRef.current;
        const current = committedRef.current;

        // Flapped back while we were waiting: keep the old state silently.
        if (latest.isOffline === current.isOffline) return;

        commitSnapshot(latest);

        if (latest.isOffline) {
          showToast(
            "warning",
            tRef.current("common.offlineTitle"),
            tRef.current("common.offlineToastBody"),
          );
        } else {
          showToast(
            "success",
            tRef.current("common.onlineTitle"),
            tRef.current("common.onlineMessage"),
          );
        }
      }, NETWORK_SETTLE_DELAY_MS);
    },
    [commitSnapshot],
  );

  const checkServer = useCallback(async (): Promise<boolean> => {
    if (isCheckingRef.current) return false;
    if (!SERVER_HEALTH_URL) return false;

    isCheckingRef.current = true;

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      HEALTH_CHECK_TIMEOUT_MS,
    );

    try {
      // HEAD avoids downloading a response body; switch to GET if your server rejects HEAD
      const response = await fetch(SERVER_HEALTH_URL, {
        method: "HEAD",
        cache: "no-store",
        signal: controller.signal,
      });

      const reachable = response.ok; // True for 200–299 status codes
      const previous = latestRawRef.current;
      const skipSettle = committedRef.current.isServerReachable === null;

      pushRawStatus(
        {
          ...previous,
          isServerReachable: reachable,
          isOffline: computeIsOffline(
            previous.isConnected,
            previous.isInternetReachable,
            reachable,
          ),
          isInitialized: true,
        },
        { skipSettle },
      );
      return reachable;
    } catch {
      const previous = latestRawRef.current;
      const skipSettle = committedRef.current.isServerReachable === null;

      pushRawStatus(
        {
          ...previous,
          isServerReachable: false,
          isOffline: computeIsOffline(
            previous.isConnected,
            previous.isInternetReachable,
            false,
          ),
          isInitialized: true,
        },
        { skipSettle },
      );
      return false;
    } finally {
      clearTimeout(timeoutId);
      isCheckingRef.current = false;
    }
  }, [pushRawStatus]);

  useEffect(() => {
    let isActive = true;

    const handleNetInfoUpdate = (state: NetInfoState) => {
      if (!isActive) return;

      const deviceOffline =
        state.isConnected === false || state.isInternetReachable === false;

      const previous = latestRawRef.current;
      // If the device just went offline, clear previous server reachability
      const nextServerReachable = deviceOffline
        ? false
        : previous.isServerReachable;

      pushRawStatus({
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
        isServerReachable: nextServerReachable,
        isOffline: computeIsOffline(
          state.isConnected,
          state.isInternetReachable,
          nextServerReachable,
        ),
        isInitialized: true,
      });

      // Only ping your server when the device has network connectivity
      if (!deviceOffline) {
        void checkServer();
      }
    };

    void NetInfo.fetch()
      .then(handleNetInfoUpdate)
      .catch(() => undefined);
    const unsubscribeNetInfo = NetInfo.addEventListener(handleNetInfoUpdate);

    // Re-check server when the user brings the app back to the foreground
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "active") {
        void checkServer();
      }
    };
    const appStateSub = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    // Periodic check while the app is open in the foreground
    const intervalId = setInterval(() => {
      if (AppState.currentState === "active") {
        void checkServer();
      }
    }, POLL_INTERVAL_MS);

    return () => {
      isActive = false;
      unsubscribeNetInfo();
      appStateSub.remove();
      clearInterval(intervalId);
    };
  }, [checkServer, pushRawStatus]);

  const value = useMemo(
    () => ({
      ...status,
      recheckServer: checkServer,
    }),
    [status, checkServer],
  );

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
};

export const useNetwork = (): NetworkStatus => {
  const context = useContext(NetworkContext);

  if (!context) {
    throw new Error("useNetwork must be used inside a NetworkProvider");
  }

  return context;
};
