// =============================================================================
// API Service Layer - Repository Pattern
// Thin wrapper over Axios calls, organized by business module
// =============================================================================

import apiClient from "../lib/axios";
import { createLogger } from "../utils/logger";
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  User,
  Campaign,
  CreateCampaignPayload,
  DashboardResponse,
  AddVideoPayload,
  VideoMetricRead,
  DashboardVideoItem,
  VideoDetailResponse,
  VideoComparisonItem,
  YouTubeOAuthResponse,
} from "../types";

const logger = createLogger("ApiService");

// --- Auth Service ---
export const authApi = {
  register: async (payload: RegisterPayload): Promise<User> => {
    logger.info("Attempting registration", payload.email);
    const { data } = await apiClient.post<User>("/auth/register", payload);
    return data;
  },

  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    logger.info("Attempting login", payload.email);
    const { data } = await apiClient.post<LoginResponse>("/auth/login", payload);
    return data;
  },
};

// --- Campaign Service ---
export const campaignApi = {
  list: async (): Promise<Campaign[]> => {
    logger.info("Fetching campaigns list");
    const { data } = await apiClient.get<Campaign[]>("/campaigns");
    return data;
  },

  create: async (payload: CreateCampaignPayload): Promise<Campaign> => {
    logger.info("Creating campaign", payload.title);
    const { data } = await apiClient.post<Campaign>("/campaigns", payload);
    return data;
  },

  getDashboard: async (campaignId: string): Promise<DashboardResponse> => {
    logger.info("Fetching dashboard for campaign", campaignId);
    const { data } = await apiClient.get<DashboardResponse>(
      `/campaigns/${campaignId}/dashboard`
    );
    return data;
  },

  addVideo: async (campaignId: string, payload: AddVideoPayload): Promise<VideoMetricRead> => {
    logger.info("Adding video to campaign", campaignId);
    const { data } = await apiClient.post<VideoMetricRead>(
      `/campaigns/${campaignId}/videos`,
      payload
    );
    return data;
  },

  syncVideo: async (campaignId: string, videoId: string, payload?: { start_date?: string; end_date?: string }): Promise<DashboardVideoItem> => {
    logger.info("Syncing video analytics", { campaignId, videoId, payload });
    const { data } = await apiClient.post<DashboardVideoItem>(
      `/campaigns/${campaignId}/videos/${videoId}/sync`,
      payload || undefined
    );
    return data;
  },

  getVideoDetail: async (campaignId: string, videoId: string): Promise<VideoDetailResponse> => {
    logger.info("Fetching video detail", { campaignId, videoId });
    const { data } = await apiClient.get<VideoDetailResponse>(
      `/campaigns/${campaignId}/videos/${videoId}/detail`
    );
    return data;
  },

  compareVideos: async (campaignId: string, videoIds: string[]): Promise<VideoComparisonItem[]> => {
    logger.info("Comparing videos", { campaignId, videoIds });
    const { data } = await apiClient.post<VideoComparisonItem[]>(
      `/campaigns/${campaignId}/compare`,
      { video_ids: videoIds }
    );
    return data;
  },
};

// --- Videos Service (standalone) ---
export const videoApi = {
  list: async (): Promise<DashboardVideoItem[]> => {
    logger.info("Fetching all videos");
    const { data } = await apiClient.get<DashboardVideoItem[]>("/videos");
    return data;
  },

  getDetail: async (videoId: string): Promise<VideoDetailResponse> => {
    logger.info("Fetching video detail (standalone)", videoId);
    const { data } = await apiClient.get<VideoDetailResponse>(`/videos/${videoId}`);
    return data;
  },

  sync: async (videoId: string, payload?: { start_date?: string; end_date?: string }): Promise<DashboardVideoItem> => {
    logger.info("Syncing video (standalone)", videoId);
    const { data } = await apiClient.post<DashboardVideoItem>(
      `/videos/${videoId}/sync`,
      payload || undefined
    );
    return data;
  },
};

// --- YouTube OAuth Service ---
export const youtubeApi = {
  getOAuthUrl: async (
    videoId: string,
    redirectUrl?: string
  ): Promise<YouTubeOAuthResponse> => {
    logger.info("Fetching YouTube OAuth URL for video", videoId);
    const { data } = await apiClient.get<YouTubeOAuthResponse>(
      `/auth/youtube/login/${videoId}`,
      {
        params: redirectUrl ? { redirect_url: redirectUrl } : undefined,
      }
    );
    return data;
  },
};
