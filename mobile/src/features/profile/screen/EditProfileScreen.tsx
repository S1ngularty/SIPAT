
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Check,
  ChevronLeft,
  MapPin,
  Phone,
  Sprout,
} from "lucide-react-native";

import { useEditProfile } from "../hooks/useEditProfile";
import { PREFERRED_CROPS, formatCropLabel } from "../profileTypes";
import { colors, radii, spacing } from "../../../theme";
import { useTranslation } from "../../../i18n";

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  maxLength?: number;
}

const Field: React.FC<FieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  autoCapitalize = "sentences",
  maxLength,
}) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>

    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      maxLength={maxLength}
      style={styles.input}
      selectionColor={colors.forest}
    />
  </View>
);

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.card}>{children}</View>
  </View>
);

const CropChip: React.FC<{
  label: string;
  selected: boolean;
  onPress: () => void;
}> = ({ label, selected, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="checkbox"
    accessibilityState={{ checked: selected }}
    accessibilityLabel={label}
    style={({ pressed }) => [
      styles.cropChip,
      selected && styles.cropChipSelected,
      pressed && styles.cropChipPressed,
    ]}
  >
    {selected && (
      <Check
        size={14}
        color={colors.forest}
        strokeWidth={2.5}
      />
    )}

    <Text
      style={[
        styles.cropChipLabel,
        selected && styles.cropChipLabelSelected,
      ]}
    >
      {label}
    </Text>
  </Pressable>
);

const EditProfileScreen: React.FC = () => {
  const { t, language } = useTranslation();
  const {
    form,
    setField,
    toggleCrop,
    submit,
    isSaving,
    isLoading,
    error,
    refresh,
    navigation,
  } = useEditProfile();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("profile.goBack")}
          hitSlop={8}
        >
          <ChevronLeft
            size={22}
            color={colors.text}
            strokeWidth={2}
          />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>{t("profile.editTitle")}</Text>
          <Text style={styles.headerSubtitle}>
            {t("profile.editSubtitle")}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.forest} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            onPress={refresh}
            style={styles.retryButton}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>{t("common.tryAgain")}</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Personal Information */}
          <Section title={t("profile.personalInfo")}>
            <Field
              label={t("profile.fullName")}
              value={form.name}
              onChangeText={(value) => setField("name", value)}
              placeholder={t("profile.fullNamePlaceholder")}
              autoCapitalize="words"
              maxLength={100}
            />

            <View style={styles.divider} />

            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
                <Phone
                  size={17}
                  color={colors.forest}
                  strokeWidth={1.8}
                />
              </View>

              <View style={styles.fieldRowBody}>
                <Field
                  label={t("profile.phoneNumber")}
                  value={form.phoneNumber}
                  onChangeText={(value) =>
                    setField("phoneNumber", value)
                  }
                  placeholder={t("profile.phonePlaceholder")}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  maxLength={20}
                />
              </View>
            </View>
          </Section>

          {/* Farm Location */}
          <Section title={t("profile.farmLocation")}>
            <View style={styles.sectionHintRow}>
              <MapPin
                size={15}
                color={colors.forest}
                strokeWidth={1.8}
              />
              <Text style={styles.sectionHint}>
                {t("profile.farmHint")}
              </Text>
            </View>

            <Field
              label={t("profile.province")}
              value={form.province}
              onChangeText={(value) => setField("province", value)}
              placeholder={t("profile.provincePlaceholder")}
              autoCapitalize="words"
              maxLength={100}
            />

            <Field
              label={t("profile.municipality")}
              value={form.municipality}
              onChangeText={(value) =>
                setField("municipality", value)
              }
              placeholder={t("profile.municipalityPlaceholder")}
              autoCapitalize="words"
              maxLength={100}
            />

            <Field
              label={t("profile.barangay")}
              value={form.barangay}
              onChangeText={(value) => setField("barangay", value)}
              placeholder={t("profile.barangayPlaceholder")}
              autoCapitalize="words"
              maxLength={100}
            />
          </Section>

          {/* Preferred Crops */}
          <Section title={t("profile.preferredCrops")}>
            <View style={styles.sectionHintRow}>
              <Sprout
                size={15}
                color={colors.forest}
                strokeWidth={1.8}
              />
              <Text style={styles.sectionHint}>
                {t("profile.preferredCropsHint")}
              </Text>
            </View>

            <View style={styles.cropChipContainer}>
              {PREFERRED_CROPS.map((crop) => {
                const selected = form.preferredCrops.includes(
                  crop.value,
                );

                return (
                  <CropChip
                    key={crop.value}
                    label={formatCropLabel(crop.value, language)}
                    selected={selected}
                    onPress={() => toggleCrop(crop.value)}
                  />
                );
              })}
            </View>
          </Section>

          {/* Save */}
          <Pressable
            onPress={submit}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel={t("profile.saveA11y")}
            style={({ pressed }) => [
              styles.saveButton,
              isSaving && styles.saveButtonDisabled,
              pressed && !isSaving && styles.saveButtonPressed,
            ]}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>
                {t("profile.saveChanges")}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },

  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  retryText: {
    color: colors.forest,
    fontSize: 14,
    fontWeight: "600",
  },

  // Sections
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
    marginBottom: spacing.sm,
    marginLeft: 2,
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.md,
  },

  // Form fields
  field: {
    gap: spacing.xs,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.white,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderStrong,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.md,
  },
  fieldIcon: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  fieldRowBody: {
    flex: 1,
  },
  sectionHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  sectionHint: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },

  // Preferred crop chips
  cropChipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  cropChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  cropChipSelected: {
    borderColor: colors.forest,
    backgroundColor: "#F5F9F3",
  },
  cropChipPressed: {
    opacity: 0.65,
  },
  cropChipLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textMuted,
  },
  cropChipLabelSelected: {
    color: colors.forest,
    fontWeight: "600",
  },

  // Save
  saveButton: {
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonPressed: {
    opacity: 0.8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.white,
  },

  pressed: {
    opacity: 0.7,
  },
});

export default EditProfileScreen;
