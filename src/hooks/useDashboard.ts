// =============================================================================
// Dashboard Hooks - Custom Hook Pattern
// TanStack Query hooks for campaign dashboard and video operations
// =============================================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignApi, youtubeApi } from "../services/api";
import { createLogger } from "../utils/logger";
import { campaignKeys } from "./useCampaigns";
import type { AddVideoPayload, DashboardVideoItem } from "../types";

const logger = createLogger("useDashboard");

/**
 * Fetches the campaign dashboard (campaign details + videos with analytics).
 */
export function useDashboard(campaignId: string) {
  return useQuery({
    queryKey: campaignKeys.dashboard(campaignId),
    queryFn: async () => {
      logger.info("Fetching dashboard for", campaignId);
      return campaignApi.getDashboard(campaignId);
    },
    enabled: !!campaignId,
    staleTime: 15_000, // 15 seconds - analytics should refresh more often
  });
}

/**
 * Mutation to add a video to a campaign.
 * Invalidates the dashboard cache on success.
 */
export function useAddVideo(campaignId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddVideoPayload) => {
      logger.info("Adding video to campaign", campaignId);
      return campaignApi.addVideo(campaignId, payload);
    },
    onSuccess: () => {
      logger.info("Video added, invalidating dashboard cache");
      queryClient.invalidateQueries({
        queryKey: campaignKeys.dashboard(campaignId),
      });
    },
    onError: (error) => {
      logger.error("Failed to add video", error);
    },
  });
}

/**
 * Triggers the YouTube OAuth flow for a specific video.
 * Redirects the user to Google's consent screen.
 */
export function useYouTubeOAuth() {
  return useMutation({
    mutationFn: async (params: { videoId: string; redirectUrl?: string }) => {
      logger.info("Initiating YouTube OAuth for video", params.videoId);
      const response = await youtubeApi.getOAuthUrl(params.videoId, params.redirectUrl);
      return response.auth_url;
    },
    onSuccess: (authUrl: string) => {
      logger.info("Redirecting to YouTube OAuth");
      window.location.href = authUrl;
    },
    onError: (error) => {
      logger.error("Failed to get YouTube OAuth URL", error);
    },
  });
}

/**
 * Forces a backend refresh of analytics for a specific video.
 */
export function useSyncVideo(campaignId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (videoId: string): Promise<DashboardVideoItem> => {
      logger.info("Syncing analytics for video", { campaignId, videoId });
      return campaignApi.syncVideo(campaignId, videoId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: campaignKeys.dashboard(campaignId),
      });
    },
    onError: (error) => {
      logger.error("Failed to sync video analytics", error);
    },
  });
}
