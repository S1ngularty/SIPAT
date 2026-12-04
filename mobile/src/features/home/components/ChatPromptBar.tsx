
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Mic, MicOff, Send } from "lucide-react-native";

import { colors, radii, spacing } from "../../../theme";
import chatQuestions from "../../../data/chat-questions.json";
import { useRotatingQuestions } from "../hooks/useRotatingQuestions";
import { useSpeechRecognition } from "../../../module/speech-recognition/hooks/useSpeechRecognition";
import { useTranslation } from "../../../i18n";

const MIN_TEXT_HEIGHT = 20;
const MAX_TEXT_HEIGHT = 100;

type Props = {
  onSend: (message: string) => void;
  label?: string;
  hint?: string;
  placeholder?: string;
  suggestions?: readonly string[];
  isSending?: boolean;
};

export const ChatPromptBar: React.FC<Props> = ({
  onSend,
  label,
  hint,
  placeholder,
  suggestions,
  isSending = false,
}) => {
  const { t, language } = useTranslation();
  const resolvedLabel = label ?? t("home.flora");
  const resolvedHint = hint ?? t("home.floraHint");
  const resolvedPlaceholder = placeholder ?? t("home.floraPlaceholder");

  const [value, setValue] = useState("");
  const [textHeight, setTextHeight] = useState(MIN_TEXT_HEIGHT);

  const {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript,
  } = useSpeechRecognition();

  const previousDraft = useRef("");
  const voiceSessionActive = useRef(false);

  const pool = suggestions ?? chatQuestions[language];

  const questions = useRotatingQuestions(pool, {
    enabled: suggestions === undefined,
    intervalMs: 15_000,
    minCount: 2,
    maxCount: 4,
  });

  // Synchronize speech recognition with the existing draft.
  useEffect(() => {
    if (!voiceSessionActive.current) return;

    const nextValue = [previousDraft.current, transcript]
      .filter(Boolean)
      .join(" ");

    setValue(nextValue);
  }, [transcript]);

  // Stop voice recognition when sending.
  useEffect(() => {
    if (isSending && isListening) {
      stopListening();
    }
  }, [isSending, isListening, stopListening]);

  const canSend = value.trim().length > 0 && !isSending;

  const handleContentSizeChange = (contentHeight: number) => {
    const next = Math.min(
      MAX_TEXT_HEIGHT,
      Math.max(MIN_TEXT_HEIGHT, Math.ceil(contentHeight)),
    );

    setTextHeight((current) =>
      current === next ? current : next
    );
  };

  const resetDraft = () => {
    setValue("");
    setTextHeight(MIN_TEXT_HEIGHT);
    clearTranscript();
    previousDraft.current = "";
    voiceSessionActive.current = false;
  };

  const handleSend = () => {
    if (!canSend) return;

    if (isListening) {
      stopListening();
    }

    const message = value.trim();

    resetDraft();
    onSend(message);
  };

  const handleMicPress = async () => {
    if (isSending) return;

    if (isListening) {
      stopListening();
      return;
    }

    previousDraft.current = value.trim();
    voiceSessionActive.current = true;
    clearTranscript();

    await startListening();
  };

  const handleSuggestionPress = (question: string) => {
    if (isSending) return;

    if (isListening) {
      stopListening();
    }

    resetDraft();
    onSend(question);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{resolvedLabel}</Text>
        <Text style={styles.hint} numberOfLines={1}>
          {resolvedHint}
        </Text>
      </View>

      {/* Main prompt input */}
      <View style={styles.bar}>
        <View style={styles.inputWrap}>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={
              isListening ? t("home.voiceListening") : resolvedPlaceholder
            }
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { height: textHeight }]}
            multiline
            submitBehavior="submit"
            returnKeyType="send"
            onSubmitEditing={handleSend}
            onContentSizeChange={(event) =>
              handleContentSizeChange(
                event.nativeEvent.contentSize.height
              )
            }
            editable={!isSending}
            autoCapitalize="sentences"
            accessibilityLabel={t("home.floraPlaceholder")}
          />
        </View>

        <Pressable
          onPress={handleMicPress}
          disabled={isSending}
          accessibilityRole="button"
          accessibilityLabel={
            isListening
              ? t("home.voiceStop")
              : t("home.voiceStart")
          }
          accessibilityState={{ disabled: isSending }}
          hitSlop={6}
          style={({ pressed }) => [
            styles.iconButton,
            isListening && styles.micActive,
            pressed && styles.pressed,
          ]}
        >
          {isListening ? (
            <MicOff
              size={19}
              color={colors.white}
              strokeWidth={2}
            />
          ) : (
            <Mic
              size={19}
              color={colors.textMuted}
              strokeWidth={1.9}
            />
          )}
        </Pressable>

        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel={t("chat.send")}
          accessibilityState={{ disabled: !canSend }}
          hitSlop={6}
          style={({ pressed }) => [
            styles.sendButton,
            !canSend && styles.sendButtonDisabled,
            pressed && canSend && styles.pressed,
          ]}
        >
          {isSending ? (
            <ActivityIndicator
              size="small"
              color={colors.forest}
            />
          ) : (
            <Send
              size={18}
              color={
                canSend ? colors.forest : colors.textMuted
              }
              strokeWidth={2.2}
            />
          )}
        </Pressable>
      </View>

      {isListening && (
        <Text style={styles.speechStatus}>
          {t("chat.listeningHint")}
        </Text>
      )}

      {error && (
        <Text style={styles.speechError}>
          {error}
        </Text>
      )}

      {/* Suggested questions */}
      {questions.length > 0 && (
        <View
          style={styles.suggestions}
          accessibilityLabel={t("chat.suggestionsLabel")}
        >
          {questions.map((question) => (
            <Pressable
              key={question}
              onPress={() => handleSuggestionPress(question)}
              disabled={isSending}
              accessibilityRole="button"
              accessibilityLabel={question}
              accessibilityState={{ disabled: isSending }}
              style={({ pressed }) => [
                styles.suggestion,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.suggestionText}>
                {question}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: spacing.xl,
    marginTop: spacing.lg,
  },

  labelRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.sm,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },

  label: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },

  hint: {
    flexShrink: 1,
    fontSize: 13,
    color: colors.textMuted,
  },

  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 58,
    paddingVertical: 7,
    paddingLeft: spacing.md,
    paddingRight: 7,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },

  inputWrap: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
    justifyContent: "center",
  },

  input: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlignVertical: "top",
  },

  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  micActive: {
    backgroundColor: colors.charcoal,
  },

  sendButton: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  sendButtonDisabled: {
    backgroundColor: colors.surfaceMuted,
  },

  speechStatus: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    fontSize: 12,
    color: colors.textMuted,
  },

  speechError: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    fontSize: 12,
    color: "#C0392B",
  },

  suggestions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },

  suggestion: {
    maxWidth: "100%",
    minHeight: 34,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    justifyContent: "center",
  },

  suggestionText: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },

  pressed: {
    opacity: 0.65,
  },
});
