
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  CloudOff,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  RefreshCw,
  Sun,
  Wind,
} from "lucide-react-native";

import { colors, radii, spacing } from "../../../theme";
import { getWeatherConditionLabel, useTranslation } from "../../../i18n";
import type { WeatherState } from "../weather";
import type { CurrentLocation } from "../hooks/useCurrentLocation";

type Props = {
  location: CurrentLocation;
  weather: WeatherState;
  onPressWeatherRetry?: () => void;
  isOffline?: boolean;
  /** Attached to the card so the tour guide can highlight it. */
  tourRef?: React.Ref<View>;
};

const getConditionIcon = (condition: string) => {
  const value = condition.toLowerCase();

  if (value.includes("rain") || value.includes("shower")) {
    return CloudRain;
  }

  if (value.includes("cloud") || value.includes("overcast")) {
    return CloudSun;
  }

  return Sun;
};

const formatUpdatedAt = (value: string | undefined, t: ReturnType<typeof useTranslation>["t"]) => {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const diffMins = Math.floor(
    (Date.now() - date.getTime()) / 60000,
  );

  if (diffMins < 1) return t("common.updatedJustNow");
  if (diffMins < 60) return t("common.updatedMinutesAgo", { count: diffMins });

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return t("common.updatedHoursAgo", { count: diffHours });

  return t("common.updatedOn", { date: date.toLocaleDateString() });
};

export const HomeHeroSheet: React.FC<Props> = ({
  location,
  weather,
  onPressWeatherRetry,
  isOffline = false,
  tourRef,
}) => {
  const { t, language } = useTranslation();
  const isWeatherLoading = weather.status === "loading";
  const isWeatherUnavailable = weather.status === "unavailable";

  const locationLabel =
    location.status === "ready" && location.place
      ? location.place.label
      : location.status === "loading"
        ? t("weather.locating")
        : location.message ?? t("weather.locationDenied");

  const weatherData =
    !isWeatherLoading && !isWeatherUnavailable
      ? weather.data
      : null;

  const ConditionIcon = weatherData
    ? getConditionIcon(weatherData.condition)
    : Sun;

  const metrics = weatherData
    ? [
        weatherData.humidityPct !== undefined
          ? {
              label: t("weather.humidity"),
              value: `${Math.round(weatherData.humidityPct)}%`,
              Icon: Droplets,
            }
          : null,
        weatherData.precipitationPct !== undefined
          ? {
              label: t("weather.rainChance"),
              value: `${Math.round(weatherData.precipitationPct)}%`,
              Icon: CloudRain,
            }
          : null,
        weatherData.windKph !== undefined
          ? {
              label: t("weather.wind"),
              value: `${Math.round(weatherData.windKph)} km/h`,
              Icon: Wind,
            }
          : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  return (
    <View ref={tourRef} style={styles.cardWrap}>
      <LinearGradient
        colors={[colors.forest, colors.charcoal]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.topRow}>
          <View style={styles.locationContainer}>
            <MapPin
              size={16}
              color={colors.lime}
              strokeWidth={2}
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {locationLabel}
            </Text>
          </View>

          {!isOffline && onPressWeatherRetry ? (
            <Pressable
              onPress={onPressWeatherRetry}
              accessibilityRole="button"
              accessibilityLabel={t("weather.refresh")}
              hitSlop={8}
              style={({ pressed }) => [
                styles.refreshButton,
                pressed && styles.pressed,
              ]}
            >
              <RefreshCw
                size={16}
                color={colors.textOnDark}
                strokeWidth={1.8}
              />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.weatherContent}>
          {isOffline ? (
            <View style={styles.messageRow}>
              <CloudOff size={22} color={colors.lime} />
              <View style={styles.messageContent}>
                <Text style={styles.messageTitle}>
                  {t("common.offlineTitle")}
                </Text>
                <Text style={styles.messageDescription}>
                  {t("weather.offlineBody")}
                </Text>
              </View>
            </View>
          ) : isWeatherLoading ? (
            <View style={styles.messageRow}>
              <ActivityIndicator color={colors.lime} size="small" />
              <Text style={styles.messageDescription}>
                {t("weather.loadingLocal")}
              </Text>
            </View>
          ) : isWeatherUnavailable ? (
            <View style={styles.messageRow}>
              <CloudOff size={22} color={colors.lime} />
              <View style={styles.messageContent}>
                <Text style={styles.messageTitle}>
                  {t("weather.offlineTitle")}
                </Text>
                <Text style={styles.messageDescription}>
                  {weather.message ?? t("weather.cannotDisplay")}
                </Text>
              </View>
            </View>
          ) : weatherData ? (
            <>
              <View style={styles.mainWeather}>
                <View>
                  <Text style={styles.temperature}>
                    {Math.round(weatherData.temperatureC)}°
                  </Text>
                  <Text style={styles.condition}>
                    {getWeatherConditionLabel(language, weatherData.condition)}
                  </Text>
                </View>

                <View style={styles.weatherIcon}>
                  <ConditionIcon
                    size={42}
                    color={colors.lime}
                    strokeWidth={1.5}
                  />
                </View>
              </View>

              {metrics.length > 0 ? (
                <View style={styles.metrics}>
                  {metrics.map(({ label, value, Icon }) => (
                    <View key={label} style={styles.metric}>
                      <Icon
                        size={15}
                        color={colors.lime}
                        strokeWidth={1.8}
                      />
                      <View>
                        <Text style={styles.metricValue}>{value}</Text>
                        <Text style={styles.metricLabel}>{label}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}

              {formatUpdatedAt(weatherData.observedAt, t) ? (
                <Text style={styles.updated}>
                  {formatUpdatedAt(weatherData.observedAt, t)}
                </Text>
              ) : null}
            </>
          ) : null}
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrap: {
    marginHorizontal: spacing.sm,
    marginTop: spacing.sm,
    borderRadius: radii.xl,
    overflow: "hidden",
  },
  card: {
    padding: spacing.xl,
    borderRadius: radii.xl,
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  locationText: {
    flex: 1,
    color: colors.textOnDark,
    fontSize: 13,
    fontWeight: "600",
  },
  refreshButton: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.capsuleOnDark,
    alignItems: "center",
    justifyContent: "center",
  },
  weatherContent: {
    marginTop: spacing.xl,
  },
  mainWeather: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  temperature: {
    fontSize: 42,
    lineHeight: 48,
    fontWeight: "600",
    color: colors.textOnDark,
    letterSpacing: -1.5,
  },
  condition: {
    marginTop: spacing.xs,
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  weatherIcon: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.capsuleOnDark,
    alignItems: "center",
    justifyContent: "center",
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.lg,
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineOnDark,
  },
  metric: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  metricValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textOnDark,
  },
  metricLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.65)",
    marginTop: 2,
  },
  updated: {
    marginTop: spacing.md,
    fontSize: 10,
    color: "rgba(255,255,255,0.55)",
    textAlign: "right",
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 52,
  },
  messageContent: {
    flex: 1,
  },
  messageTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textOnDark,
  },
  messageDescription: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "rgba(255,255,255,0.75)",
  },
  pressed: {
    opacity: 0.7,
  },
});
