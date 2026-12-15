import {
  useState,
  useEffect,
  useCallback,
  createContext,
  useContext,
} from "react";
import { AppState, Platform } from "react-native";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { useAuth } from "@clerk/expo";

import { useNetwork } from "../../network/NetworkProvider";
import { notificationApi } from "../../features/notification/notificationApi";
import { rootNavigationRef } from "../../navigations/navigationRef";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface NotificationContextType {
  expoPushToken: string | null;
  notification: Notifications.Notification | undefined;
  /** Unread inbox rows, shown as the bell badge on Home. */
  unreadCount: number;
  /** Re-fetch the badge after reading rows on the notification screen. */
  refreshUnread: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);

interface NotificationProviderProps {
  children: React.ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const { isSignedIn, userId, getToken } = useAuth();
  const { isOffline } = useNetwork();

  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<
    Notifications.Notification | undefined
  >(undefined);
  const [unreadCount, setUnreadCount] = useState(0);

  /** Badge count for the home bell; silent when signed out or offline. */
  const refreshUnread = useCallback(async () => {
    if (!isSignedIn || isOffline) return;

    try {
      const token = await getToken();
      const count = await notificationApi.unreadCount(token);

      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to load unread notification count:", error);
    }
  }, [getToken, isOffline, isSignedIn]);

  useEffect(() => {
    let cancelled = false;

    requestPushToken().then((token) => {
      if (!cancelled) setExpoPushToken(token);
    });

    // A tap that launched the app arrives before the response listener exists.
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (!cancelled && response) handleNotificationResponse(response);
      })
      .catch((error) => {
        console.error("Failed to read the last notification response:", error);
      });

    const notificationListener = Notifications.addNotificationReceivedListener(
      (incoming) => {
        setNotification(incoming);
        // A push means a new inbox row; keep the bell in sync immediately.
        setUnreadCount((count) => count + 1);
      },
    );

    const responseListner =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse,
      );

    return () => {
      cancelled = true;
      notificationListener.remove();
      responseListner.remove();
    };
  }, []);

  // Persist this device's token against the signed-in user so the backend can
  // fan out analysis and announcement pushes.
  useEffect(() => {
    if (!expoPushToken || !isSignedIn || isOffline) return;

    let cancelled = false;

    (async () => {
      try {
        const token = await getToken();

        if (!cancelled) {
          await notificationApi.registerPushToken(expoPushToken, token);
        }
      } catch (error) {
        console.error("Failed to register push token:", error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [expoPushToken, getToken, isOffline, isSignedIn, userId]);

  // Refresh the badge on entry and whenever the app comes back to the
  // foreground (e.g. after tapping a notification).
  useEffect(() => {
    if (!isSignedIn || isOffline) return;

    refreshUnread();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshUnread();
    });

    return () => subscription.remove();
  }, [isOffline, isSignedIn, refreshUnread]);

  return (
    <NotificationContext.Provider
      value={{ expoPushToken, notification, unreadCount, refreshUnread }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

/** Responses already routed, so a warm tap is not handled twice. */
const handledNotificationResponses = new Set<string>();

/**
 * Route a tapped push notification into the user stack.
 *
 * Completed analyses open their diagnosis detail, failed ones fall back to the
 * diagnoses list, and announcements open the notification inbox.
 */
const handleNotificationResponse = (
  response: Notifications.NotificationResponse,
) => {
  const responseId = response.notification.request.identifier;

  if (handledNotificationResponses.has(responseId)) return;
  if (!rootNavigationRef.isReady()) return;

  handledNotificationResponses.add(responseId);

  const data = response.notification.request.content.data as
    | Record<string, unknown>
    | undefined;

  const type = typeof data?.type === "string" ? data.type : undefined;
  const diagnosisId =
    typeof data?.diagnosisId === "string" ? data.diagnosisId : undefined;
  const videoId = typeof data?.videoId === "string" ? data.videoId : undefined;
  const status = typeof data?.status === "string" ? data.status : undefined;

  if (type === "analysis") {
    const failed = status === "failed";

    if (!failed && (diagnosisId || videoId)) {
      rootNavigationRef.navigate("User", {
        screen: "DiagnosisDetail",
        params: {
          videoId: diagnosisId || videoId!,
          fallbackVideoId: videoId,
        },
      });
    } else {
      // `pop: true` makes the User stack return to its existing HomeTabs
      // instead of pushing a second one (React Navigation 7 navigate default)
      // when the notification is opened from a detail screen.
      rootNavigationRef.navigate("User", {
        screen: "HomeTabs",
        params: { screen: "Diagnoses" },
        pop: true,
      });
    }
  } else if (type === "announcement") {
    rootNavigationRef.navigate("User", { screen: "Notifications" });
  }

  // Consume the native response so the next cold start does not re-route it.
  Notifications.clearLastNotificationResponseAsync().catch((error) => {
    console.error("Failed to clear the notification response:", error);
  });
};

/** Ask for permission (once) and return this device's Expo push token. */
const requestPushToken = async (): Promise<string | null> => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("sipatChannel", {
      name: "Sipat Updates",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  let finalStatus: Notifications.PermissionStatus;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.error("Failed to get token for push notification");
    return null;
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    if (!projectId) {
      throw new Error("Project ID not found");
    }

    const token = await Notifications.getExpoPushTokenAsync({ projectId });

    return token.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    console.log("Undefined Notification Context");
  }

  return context;
};
