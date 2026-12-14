import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/expo";
import { diagnosisApi } from "../diagnosisApi";
import type { GroqTerm, VideoAnalysis } from "../diagnosisTypes";
import { normalizeTerms } from "../utils/termHighlight";
import { useTranslation } from "../../../i18n";

interface UseDiagnosisDetailResult {
  analysis: VideoAnalysis | null;
  /** Glossary terms from the LLM analysis, safe to render (never undefined). */
  terms: GroqTerm[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  /** True when the diagnosis (and its video) no longer exists. */
  notFound: boolean;
  refresh: () => Promise<void>;
}

const isNotFoundError = (error: unknown): boolean =>
  (error as { status?: number } | null)?.status === 404;

export const useDiagnosisDetail = (
  diagnosisId: string,
  fallbackVideoId?: string,
): UseDiagnosisDetailResult => {
  const { t } = useTranslation();
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const { getToken } = useAuth();

  // Keep the callback stable: Clerk's `getToken` changes identity between
  // renders, which would re-fire the load effect on every render.
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  const load = useCallback(
    async (refreshing = false) => {
      try {
        if (refreshing) setIsRefreshing(true);
        else setIsLoading(true);

        setError(null);

        const token = await getTokenRef.current();

        let data: VideoAnalysis;

        try {
          data = await diagnosisApi.diagnosisDetail(diagnosisId, token);
        } catch (primaryError) {
          // A notification can outlive its diagnosis. If the video still
          // exists, resolve the current diagnosis from it before failing.
          if (!fallbackVideoId) {
            throw primaryError;
          }

          const current = await diagnosisApi.diagnosisByVideoId(
            fallbackVideoId,
            token,
          );

          // The video route returns the bare diagnosis, so re-fetch it by id
          // to get the signed media URLs the detail screen needs.
          data = current?._id
            ? await diagnosisApi.diagnosisDetail(current._id, token)
            : current;
        }

        setAnalysis(data);
        setNotFound(false);
      } catch (err: any) {
        const missing = isNotFoundError(err);
        setNotFound(missing);
        setError(
          missing
            ? t("diag.detail.notFound")
            : err?.message ?? t("diag.detail.loadError"),
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [diagnosisId, fallbackVideoId, t],
  );

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  const terms = useMemo(
    () => normalizeTerms(analysis?.analysis?.terms),
    [analysis?.analysis?.terms],
  );

  return { analysis, terms, isLoading, isRefreshing, error, notFound, refresh };
};