import { useState, useRef, useEffect, useCallback } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Camera, CameraView } from "expo-camera";
import { File } from "expo-file-system";
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import showToast from "../../../helper/toast";
import { NavigationProp } from "../types/navigationTypes";
import { useTranslation } from "../../../i18n";

const MAX_DURATION = 15;

/**
 * Last known grant, remembered for the lifetime of the JS session.
 *
 * Re-reading the permission is cheap, but starting the screen from `null`
 * forces the "requesting permission" screen on every visit even when the user
 * granted access long ago. With this cache the camera renders immediately; the
 * stored status is still re-checked (without prompting) on every mount.
 */
let rememberedPermissionGranted: boolean | null = null;

/** Removes a recording the user abandoned by leaving mid-capture. */
const deleteAbandonedRecording = (uri?: string | null) => {
  if (!uri) return;

  try {
    const file = new File(uri);

    if (file.exists) file.delete();
  } catch (error) {
    console.error("Failed to delete an abandoned recording:", error);
  }
};

export default function useScanning() {
  const { t } = useTranslation();
  const [hasPermission, setHasPermission] = useState<boolean | null>(
    rememberedPermissionGranted,
  );
  const [canAskAgain, setCanAskAgain] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const navigation = useNavigation<NavigationProp>();

  const cameraRef = useRef<CameraView | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);
  const isRecordingRef = useRef(false);
  /** Skips the first focus so the initial camera mount is not resumed twice. */
  const hasFocusedOnceRef = useRef(false);

  const recordButtonScale = useSharedValue(1);

  const animatedRecordButton = useAnimatedStyle(() => ({
    transform: [{ scale: recordButtonScale.value }],
  }));

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    // Effects can run twice in development (and a screen can be re-mounted):
    // always reset the flag before starting async work.
    isMountedRef.current = true;

    const resolvePermissions = async () => {
      try {
        const [cameraPermission, microphonePermission] = await Promise.all([
          Camera.getCameraPermissionsAsync(),
          Camera.getMicrophonePermissionsAsync(),
        ]);

        let cameraFinal = cameraPermission;
        let microphoneFinal = microphonePermission;

        // Only prompt when the OS has never been asked. `canAskAgain` stays
        // true on Android after one denial, so re-prompting on every mount was
        // what made the scanner look like it re-requested access each visit.
        if (cameraFinal.status === "undetermined") {
          cameraFinal = await Camera.requestCameraPermissionsAsync();
        }

        if (microphoneFinal.status === "undetermined") {
          microphoneFinal = await Camera.requestMicrophonePermissionsAsync();
        }

        const granted = cameraFinal.granted && microphoneFinal.granted;

        rememberedPermissionGranted = granted;

        if (isMountedRef.current) {
          setHasPermission(granted);
          setCanAskAgain(
            cameraFinal.canAskAgain || microphoneFinal.canAskAgain,
          );
        }
      } catch (error) {
        console.error("Permission request failed:", error);

        if (isMountedRef.current) setHasPermission(false);
      }
    };

    void resolvePermissions();

    return () => {
      isMountedRef.current = false;

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      // Leaving while recording must end the capture so the native camera
      // session is released with the screen.
      try {
        cameraRef.current?.stopRecording();
      } catch (error) {
        console.error("Failed to stop the recording on unmount:", error);
      }
    };
  }, []);

  /**
   * Explicit retry from the denied screen. Only a tap may prompt, so revisiting
   * the scanner never re-asks on its own.
   */
  const retryPermissions = useCallback(async () => {
    try {
      const [cameraPermission, microphonePermission] = await Promise.all([
        Camera.requestCameraPermissionsAsync(),
        Camera.requestMicrophonePermissionsAsync(),
      ]);

      const granted = cameraPermission.granted && microphonePermission.granted;

      rememberedPermissionGranted = granted;

      if (!isMountedRef.current) return;

      setHasPermission(granted);
      setCanAskAgain(
        cameraPermission.canAskAgain || microphonePermission.canAskAgain,
      );
    } catch (error) {
      console.error("Permission request failed:", error);

      if (isMountedRef.current) setHasPermission(false);
    }
  }, []);

  /**
   * The camera view stays mounted while the preview screen is on top (native
   * stacks keep inactive screens mounted). Pausing the preview on blur stops
   * the capture session from running behind other screens, and resuming on
   * focus brings the viewfinder back without a full re-initialization.
   */
  useFocusEffect(
    useCallback(() => {
      const camera = cameraRef.current;

      if (hasFocusedOnceRef.current && camera) {
        camera.resumePreview().catch(() => undefined);
      }

      hasFocusedOnceRef.current = true;

      return () => {
        const current = cameraRef.current;

        if (!current) return;

        if (isRecordingRef.current) {
          // A blur while capturing (hardware back, notification deep link) has
          // to end the capture; the recorder resolves and drops the clip.
          try {
            void current.stopRecording();
          } catch (error) {
            console.error("Failed to stop the recording on blur:", error);
          }
          return;
        }

        current.pausePreview().catch(() => undefined);
      };
    }, []),
  );

  const resetRecordingUi = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (!isMountedRef.current) return;

    setIsRecording(false);
    setRecordingTime(0);

    recordButtonScale.value = withTiming(1, {
      duration: 200,
    });
  };

  const startRecording = async () => {
    if (!cameraRef.current || isRecording || isProcessing) return;

    setIsRecording(true);
    setRecordingTime(0);

    recordButtonScale.value = withTiming(0.8, {
      duration: 200,
    });

    recordingTimerRef.current = setInterval(() => {
      setRecordingTime((previous) => {
        if (previous >= MAX_DURATION) {
          if (recordingTimerRef.current) {
            clearInterval(recordingTimerRef.current);
            recordingTimerRef.current = null;
          }

          return previous;
        }

        return previous + 1;
      });
    }, 1000);

    try {
      const video = await cameraRef.current.recordAsync({
        maxDuration: MAX_DURATION,
      });

      // The user left the scanner mid-capture: do not navigate (the screen is
      // gone) and do not leave the clip behind in the cache directory.
      if (!isMountedRef.current) {
        deleteAbandonedRecording(video?.uri);
        return;
      }

      resetRecordingUi();

      if (!video?.uri) {
        throw new Error("Recording did not produce a video URI");
      }

      // No upload, queue insertion, token, or location request here.
      // Just navigate to the local video preview.
      navigation.navigate("VideoPreview", {
        videoUri: video.uri,
        uploaded: false,
        uploadState: undefined,
        localVideoId: undefined,
        videoId: undefined,
      });
    } catch (error) {
      console.error("Recording error:", error);

      if (isMountedRef.current) {
        showToast("error", "", t("scan.recordFailed"));
      }
    } finally {
      resetRecordingUi();
    }
  };

  const stopRecording = async () => {
    if (!cameraRef.current || !isRecording) return;

    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.error("Stop recording error:", error);
    }
  };

  const toggleMute = () => {
    setIsMuted((current) => !current);
  };

  return {
    hasPermission,
    canAskAgain,
    isRecording,
    recordingTime,
    isProcessing,
    isMuted,
    navigation,
    cameraRef,
    animatedRecordButton,

    retryPermissions,
    startRecording,
    stopRecording,
    toggleMute,
  };
}
