// =============================================================================
// Video Hooks - Custom Hook Pattern
// TanStack Query hooks for standalone video operations
// =============================================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi, campaignApi } from "../services/api";
import { createLogger } from "../utils/logger";
import type { VideoDetailResponse } from "../types";

const logger = createLogger("useVideos");

export const videoKeys = {
  all: ["videos"] as const,
  detail: (videoId: string) => ["videos", videoId] as const,
  campaignDetail: (campaignId: string, videoId: string) =>
    ["campaigns", campaignId, "videos", videoId] as const,
};

export function useVideos() {
  return useQuery({
    queryKey: videoKeys.all,
    queryFn: async () => {
      logger.info("Fetching all videos");
      return videoApi.list();
    },
    staleTime: 30_000,
  });
}

export function useVideoDetail(campaignId: string, videoId: string) {
  return useQuery({
    queryKey: videoKeys.campaignDetail(campaignId, videoId),
    queryFn: async () => {
      logger.info("Fetching video detail", { campaignId, videoId });
      return campaignApi.getVideoDetail(campaignId, videoId);
    },
    enabled: !!campaignId && !!videoId,
    staleTime: 15_000,
  });
}

export function useVideoDetailStandalone(videoId: string) {
  return useQuery({
    queryKey: videoKeys.detail(videoId),
    queryFn: async () => {
      logger.info("Fetching video detail (standalone)", videoId);
      return videoApi.getDetail(videoId);
    },
    enabled: !!videoId,
    staleTime: 15_000,
  });
}
