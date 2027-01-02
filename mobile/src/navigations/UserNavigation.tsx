import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeTabNavigator, { TabParamList } from "./HomeTabNavigation";
import VideoScanningScreen from "../features/scan/screens/VideoScanning";
import VideoPreviewScreen from "../features/scan/screens/VideoPreview";
import { DiagnosisDetailScreen } from "../features/diagnosis/screens/DiagnosisDetailScreen";
import { EvidencePreviewScreen } from "../features/diagnosis/screens/EvidencePreviewScreen";
import { CropProblemsScreen } from "../features/crop-problems/screens/CropProblemsScreen";
import { CropProblemDetailScreen } from "../features/crop-problems/screens/CropProblemDetailScreen";
import { ChatMessagesScreen } from "../features/chat/screens/ChatMessagesScreen";
import { ChatProvider } from "../features/chat/ChatProvider";
import EditProfileScreen from "../features/profile/screen/EditProfileScreen";
import ChangePasswordScreen from "../features/profile/screen/ChangePasswordScreen";
import LanguageSettingsScreen from "../features/profile/screen/LanguageSettingsScreen";
import HowToUseScreen from "../features/profile/screen/HowToUseScreen";
import AboutScreen from "../features/profile/screen/AboutScreen";
import { NavigatorScreenParams } from "@react-navigation/native";
import { NotificationProvider } from "../modules/notification/NotificationProvider";
import { NotificationScreen } from "../features/notification/screens/NotificationScreen";

export type UserStackParamList = {
  HomeTabs: NavigatorScreenParams<TabParamList>;
  Notifications: undefined;
  Chat: undefined;
  VideoScanning: undefined;
  VideoPreview: {
    videoUri: string;
    /** True when the clip came from the gallery (so it has no capture location). */
    uploaded: boolean;
    /**
     * Set by the recorder/sync service when the video was already uploaded or
     * saved to the local queue. The preview then never uploads it a second time.
     */
    uploadState?: "uploaded" | "queued";
    /** Row id in the local SQLite queue, when this clip went through it. */
    localVideoId?: string;
    /** Backend video id, when the clip was uploaded immediately. */
    videoId?: string;
  };
  DiagnosisDetail: {
    /**
     * Diagnosis id. Kept as `videoId` for backwards compatibility with the
     * screen's existing route contract.
     */
    videoId: string;
    /** Video id used to re-resolve the diagnosis when the id above is stale. */
    fallbackVideoId?: string;
  };
  EditProfile: undefined;
  ChangePassword: undefined;
  Language: undefined;
  HowToUse: undefined;
  About: undefined;
  EvidencePreview: {
    crop: string;
    condition: string;
    detections: {
      _id: string;
      trackId: number;
      crop: string;
      condition: string;
      confidence: number;
      duration: number;
      observations: number;
      evidenceKey: string;
      evidenceUrl: string;
    }[];
  };
  /** Offline crop-care browser, optionally pre-filtered from a Home shortcut. */
  CropProblems: { query?: string } | undefined;
  /** One guide record from the bundled crop-problem data. */
  CropProblemDetail: { id: string };
};

const UserStack = createNativeStackNavigator<UserStackParamList>();

export default function UserNavigation() {
  return (
    <NotificationProvider>
      <ChatProvider>
        <UserStack.Navigator screenOptions={{ headerShown: false }}>
          <UserStack.Screen component={HomeTabNavigator} name="HomeTabs" />
          <UserStack.Screen
            component={NotificationScreen}
            name="Notifications"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={ChatMessagesScreen}
            name="Chat"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={VideoScanningScreen}
            name="VideoScanning"
            options={{
              // animation: "slide_from_left", // Optional: nice animation for scanner
              animation: "none",
              freezeOnBlur: false,
            }}
          />
          <UserStack.Screen
            component={VideoPreviewScreen}
            name="VideoPreview"
            options={{
              animation: "slide_from_left", // Optional: nice animation for scanner
            }}
          />
          <UserStack.Screen
            component={DiagnosisDetailScreen}
            name="DiagnosisDetail"
            options={{
              animation: "slide_from_right", // Optional: nice animation for scanner
            }}
          />
          <UserStack.Screen
            component={EditProfileScreen}
            name="EditProfile"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={ChangePasswordScreen}
            name="ChangePassword"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={LanguageSettingsScreen}
            name="Language"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={HowToUseScreen}
            name="HowToUse"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={AboutScreen}
            name="About"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={EvidencePreviewScreen}
            name="EvidencePreview"
            options={{
              animation: "slide_from_right", // Optional: nice animation for scanner
            }}
          />
          <UserStack.Screen
            component={CropProblemsScreen}
            name="CropProblems"
            options={{
              animation: "slide_from_right",
            }}
          />
          <UserStack.Screen
            component={CropProblemDetailScreen}
            name="CropProblemDetail"
            options={{
              animation: "slide_from_right",
            }}
          />
        </UserStack.Navigator>
      </ChatProvider>
    </NotificationProvider>
  );
}
