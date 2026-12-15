import { useState, useRef, useEffect, useCallback } from "react";
import {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
  withSequence,
} from "react-native-reanimated";
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { NavigationProp } from "../types/navigationTypes";
import { UserStackParamList } from "../../../navigations/UserNavigation";
import { useVideoPlayer } from "expo-video";
import showToast from "../../../helper/toast";
import { Alert } from "react-native";
import { getVideoLocation } from "../utils/videoLocation";
import { useAuth } from "@clerk/expo";
import * as VideoThumbnails from "expo-video-thumbnails";
import { useNetwork } from "../../../network/NetworkProvider";
import {
  discardQueuedVideo,
  handleVideoForUpload,
} from "../services/videoQueue";
import { deleteLocalMediaFile } from "../services/videoUpload";
import { useTranslation } from "../../../i18n";

type VideoScanningRouteProp = RouteProp<UserStackParamList, "VideoPreview">;

const THUMBNAIL_QUALITY = 0.7;

export default function usePreview() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<VideoScanningRouteProp>();
  const videoUri = route.params?.videoUri;
  const isUploaded = route.params.uploaded;
  const uploadState = route.params.uploadState;
  const localVideoId = route.params.localVideoId;

  const { getToken, userId } = useAuth();

  const { isConnected, isInternetReachable, isServerReachable } = useNetwork();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [hasEnded, setHasEnded] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [thumbnailUri, setThumbnailUri] = useState<string | null>(null);

  const [isOnline, setIsOnline] = useState(false);

  // Rendering a frame is only worth doing once per recording.
  const thumbnailRequestedRef = useRef(false);

  const buttonScale = useSharedValue(1);
  const playButtonScale = useSharedValue(1);

  // Use a ref to track if the player is still valid
  const isPlayerValid = useRef(true);
  // Use a ref to track if component is mounted
  const isMounted = useRef(true);
  // The "save draft" delay is cancelled on unmount so it cannot fire later.
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set once the queue/upload owns the clip. Until then the recording is still
  // an orphan in the cache directory and must be removed when the screen goes.
  const mediaHandedOffRef = useRef(false);
  const thumbnailUriRef = useRef<string | null>(null);

  useEffect(() => {
    thumbnailUriRef.current = thumbnailUri;
  }, [thumbnailUri]);

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const animatedPlayButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: playButtonScale.value }],
    };
  });

  const player = useVideoPlayer(videoUri, (player) => {
    player.loop = false;
    player.playbackRate = 1.0;
    player.timeUpdateEventInterval = 0.5;
  });

  useEffect(() => {
    (() => {
      const online =
        isConnected == true &&
        isInternetReachable == true &&
        isServerReachable == true;

      setIsOnline(online);
    })();
  }, [isConnected, isServerReachable, isInternetReachable]);

  // Listen to player status changes
  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener("statusChange", (event) => {
      if (!isMounted.current) return;

      if (event.status === "readyToPlay") {
        setIsLoading(false);
        setVideoDuration(player.duration);
      } else if (event.status === "error") {
        setIsLoading(false);
        showToast("error", "", t("preview.loadVideoFailed"));
      }
    });

    const timeUpdateSubscription = player.addListener("timeUpdate", (event) => {
      if (!isMounted.current) return;

      setCurrentPosition(event.currentTime);

      // Check if video has ended
      if (player.duration > 0 && event.currentTime >= player.duration - 0.1) {
        setIsPlaying(false);
        setHasEnded(true);
      }
    });

    return () => {
      subscription.remove();
      timeUpdateSubscription.remove();
    };
  }, [player]);

  // Render a single frame from the recording to serve as its preview image.
  // It doubles as the poster while the player loads and as the thumbnail that
  // gets stored alongside the upload.
  useEffect(() => {
    if (!videoUri || videoDuration <= 0 || thumbnailRequestedRef.current) {
      return;
    }

    thumbnailRequestedRef.current = true;

    // A quarter of the way in clears the first frames (often still focusing)
    // while staying safely inside the clip.
    const timeMs = Math.round(Math.min(videoDuration * 0.25, 1) * 1000);

    VideoThumbnails.getThumbnailAsync(videoUri, {
      time: timeMs,
      quality: THUMBNAIL_QUALITY,
    })
      .then(({ uri }) => {
        // The screen left (or the upload already took the clip) while the
        // native decoder was still rendering: the frame is unreachable, so
        // remove it instead of leaving it in the cache.
        if (!isMounted.current || mediaHandedOffRef.current) {
          deleteLocalMediaFile(uri);
          return;
        }

        setThumbnailUri(uri);
      })
      .catch((error) => {
        // A missing preview image must never block previewing or uploading.
        console.error("Failed to generate video thumbnail:", error);
      });
  }, [videoUri, videoDuration]);

  // Cleanup on unmount: stop playback so the native player/decoder is released
  // with the screen, cancel pending timers, and ignore late async callbacks.
  useEffect(() => {
    isMounted.current = true;
    isPlayerValid.current = true;

    return () => {
      isMounted.current = false;
      isPlayerValid.current = false;

      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }

      try {
        player?.pause();
      } catch (error) {
        console.error("Error pausing video during cleanup:", error);
      }

      // Discarded / un-analyzed recordings would otherwise stay in the cache
      // (one file per scan). `deleteLocalMediaFile` only touches app-owned
      // storage, so gallery picks outside the sandbox are left alone.
      if (!mediaHandedOffRef.current && !uploadState) {
        deleteLocalMediaFile(videoUri);
        deleteLocalMediaFile(thumbnailUriRef.current);
      }

      // expo-video releases the player itself when the component unmounts.
    };
  }, [player, uploadState, videoUri]);

  // A screen pushed on top of the preview must not leave the decoder running.
  useFocusEffect(
    useCallback(() => {
      return () => {
        try {
          player?.pause();
        } catch (error) {
          console.error("Error pausing video on blur:", error);
        }

        if (isMounted.current) setIsPlaying(false);
      };
    }, [player]),
  );

  const pausePlayback = () => {
    if (isPlaying && player && isPlayerValid.current) {
      try {
        player.pause();
        setIsPlaying(false);
      } catch (error) {
        console.error("Error pausing video:", error);
      }
    }
  };

  const handlePlayPause = async () => {
    if (!player || !isPlayerValid.current) return;

    try {
      if (isPlaying) {
        player.pause();
        setIsPlaying(false);
      } else {
        if (hasEnded) {
          player.currentTime = 0;
          setHasEnded(false);
        }
        player.play();
        setIsPlaying(true);
      }

      // Animate play button
      playButtonScale.value = withSequence(
        withTiming(0.8, { duration: 100 }),
        withTiming(1, { duration: 100 }),
      );
    } catch (error) {
      console.error("Error in play/pause:", error);
    }
  };

  const handleReplay = async () => {
    if (!player || !isPlayerValid.current) return;

    try {
      player.currentTime = 0;
      player.play();
      setIsPlaying(true);
      setHasEnded(false);
    } catch (error) {
      console.error("Error in replay:", error);
    }
  };

  /**
   * The scanner already uploaded (or queued) this clip. The button becomes a
   * shortcut back into the app instead of starting a second upload.
   */
  const handleAlreadyHandled = () => {
    if (uploadState === "uploaded") {
      // `popTo` (not `navigate`): React Navigation 7's navigate pushes a new
      // screen when the target isn't current, which would leave this preview —
      // and the scanner's camera behind it — mounted forever.
      navigation.popTo("HomeTabs", { screen: "Diagnoses" });
      showToast(
        "info",
        t("preview.alreadyUploaded"),
        t("preview.alreadyUploadedBody"),
      );
      return;
    }

    navigation.popTo("HomeTabs", { screen: "Home" });
    showToast(
      "info",
      t("preview.savedForUpload"),
      t("preview.savedForUploadToastBody"),
    );
  };

  const handleAnalyze = async () => {
    if (!isMounted.current || isAnalyzing) return;

    pausePlayback();

    // Already uploaded videos should not be uploaded again.
    if (isUploaded) {
      navigation.popTo("HomeTabs", {
        screen: "Diagnoses",
      });
      return;
    }

    // Support previously queued videos from older workflows.
    if (uploadState) {
      handleAlreadyHandled();
      return;
    }

    // console.log("handling the video");

    setIsAnalyzing(true);
    buttonScale.value = withTiming(0.95, { duration: 100 });

    try {
      if (!videoUri) {
        throw new Error("Missing video URI");
      }
      const [location, token] = await Promise.all([
        getVideoLocation(),
        getToken(),
      ]);

      // 3. Check whether the application can communicate
      // with the backend.
      const online =
        isConnected !== false &&
        isInternetReachable !== false &&
        isServerReachable === true;

      // From here the queue owns the recording — even if the user leaves while
      // the upload is still running. Deleting the source in this screen's
      // cleanup would otherwise break an in-flight upload.
      mediaHandedOffRef.current = true;

      // 4. Queue or upload the video.
      const outcome = await handleVideoForUpload({
        localUri: videoUri,
        ownerId: userId ?? null,
        token,
        online,
        location,
        thumbnailUri,
      });

      if (!isMounted.current) return;

      // 5. Handle the upload outcome.
      if (outcome.status === "uploaded") {
        showToast(
          "success",
          t("preview.uploadedSuccessTitle"),
          t("preview.uploadedSuccessBody"),
        );

        // Pops this preview *and* the scanner underneath (releasing the
        // camera); `navigate` would push a second tab navigator instead.
        navigation.popTo("HomeTabs", {
          screen: "Diagnoses",
        });
      } else {
        showToast(
          "info",
          t("preview.savedForUpload"),
          t("preview.savedForUploadToastBody"),
        );

        navigation.popTo("HomeTabs", {
          screen: "Home",
        });
      }
    } catch (error) {
      console.error("Video analysis failed:", error);

      if (isMounted.current) {
        showToast(
          "error",
          t("preview.uploadFailedTitle"),
          t("preview.uploadFailedToastBody"),
        );
      }
    } finally {
      if (isMounted.current) {
        setIsAnalyzing(false);
        buttonScale.value = withTiming(1, { duration: 100 });
      }
    }
  };

  const handleRecapture = () => {
    const message =
      uploadState === "uploaded"
        ? t("preview.recaptureUploadedBody")
        : t("preview.recaptureBody");

    Alert.alert(t("preview.recaptureVideoTitle"), message, [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("preview.recaptureConfirm"),
        style: "destructive",
        onPress: () => {
          // The scanner already auto-queued this clip. Recapturing means the
          // user does not want it, so drop the pending local copy before it
          // can be synced later.
          if (localVideoId) {
            void discardQueuedVideo(localVideoId);
          }

          if (player && isPlayerValid.current) {
            try {
              player.pause();
            } catch (error) {
              console.error("Error pausing video:", error);
            }
          }
          // Going back to the scanner must pop this preview: `navigate` would
          // push a second scanner and keep the player mounted underneath.
          navigation.popTo("VideoScanning");
        },
      },
    ]);
  };

  const handleSaveDraft = async () => {
    if (!isMounted.current) return;

    setIsSaving(true);
    buttonScale.value = withTiming(0.95, { duration: 100 });

    pausePlayback();

    // Simulate saving
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);

    draftTimerRef.current = setTimeout(() => {
      draftTimerRef.current = null;

      if (!isMounted.current) return;

      setIsSaving(false);
      buttonScale.value = withTiming(1, { duration: 100 });
      showToast(
        "success",
        t("preview.draftSavedTitle"),
        t("preview.draftSavedBody"),
      );
      navigation.popTo("HomeTabs", {
        screen: "Home",
      });
    }, 1500);
  };

  return {
    isPlaying,
    isLoading,
    videoDuration,
    currentPosition,
    hasEnded,
    isAnalyzing,
    isSaving,
    uploadState,
    buttonScale,
    playButtonScale,
    animatedPlayButtonStyle,
    animatedButtonStyle,
    player,
    videoUri,
    thumbnailUri,
    navigation,
    isOnline,

    handlePlayPause,
    handleRecapture,
    handleAnalyze,
    handleSaveDraft,
  };
}
