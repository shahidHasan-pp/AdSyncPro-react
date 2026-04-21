// =============================================================================
// Dashboard Hooks - Custom Hook Pattern
// TanStack Query hooks for campaign dashboard, video ops, and comparison
// =============================================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignApi, youtubeApi } from "../services/api";
import { createLogger } from "../utils/logger";
import { campaignKeys } from "./useCampaigns";
import type { AddVideoPayload, DashboardVideoItem, VideoComparisonItem } from "../types";
import toast from "react-hot-toast";

const logger = createLogger("useDashboard");

export function useDashboard(campaignId: string) {
  return useQuery({
    queryKey: campaignKeys.dashboard(campaignId),
    queryFn: async () => {
      logger.info("Fetching dashboard for", campaignId);
      return campaignApi.getDashboard(campaignId);
    },
    enabled: !!campaignId,
    staleTime: 15_000,
  });
}

export function useAddVideo(campaignId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddVideoPayload) => {
      logger.info("Adding video to campaign", campaignId);
      return campaignApi.addVideo(campaignId, payload);
    },
    onSuccess: () => {
      logger.info("Video added, invalidating caches");
      queryClient.invalidateQueries({
        queryKey: campaignKeys.dashboard(campaignId),
      });
      queryClient.invalidateQueries({
        queryKey: campaignKeys.all,
      });
    },
    onError: (error) => {
      logger.error("Failed to add video", error);
    },
  });
}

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

export function useSyncVideo(campaignId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { videoId: string; start_date?: string; end_date?: string }): Promise<DashboardVideoItem> => {
      logger.info("Syncing analytics for video", { campaignId, ...params });
      return campaignApi.syncVideo(campaignId, params.videoId, {
        start_date: params.start_date,
        end_date: params.end_date,
      });
    },
    onSuccess: (data) => {
      if (data && (data as any).message) {
        toast((data as any).message, { icon: "⚠️" });
      }
      queryClient.invalidateQueries({
        queryKey: campaignKeys.dashboard(campaignId),
      });
    },
    onError: (error) => {
      logger.error("Failed to sync video analytics", error);
      toast.error("Failed to sync analytics");
    },
  });
}

export function useCompareVideos(campaignId: string) {
  return useMutation({
    mutationFn: async (videoIds: string[]): Promise<VideoComparisonItem[]> => {
      logger.info("Comparing videos", { campaignId, videoIds });
      return campaignApi.compareVideos(campaignId, videoIds);
    },
    onError: (error) => {
      logger.error("Failed to compare videos", error);
      toast.error("Failed to compare videos");
    },
  });
}
