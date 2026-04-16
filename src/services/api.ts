// =============================================================================
// API Service Layer - Repository Pattern
// Thin wrapper over Axios calls, organized by business module
// Aligned with backend route handlers (app/api/routes/)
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
  YouTubeOAuthResponse,
} from "../types";

const logger = createLogger("ApiService");

// --- Auth Service ---
// Routes: app/api/routes/user.py (prefix="/auth")
export const authApi = {
  // POST /auth/register -> UserRead
  register: async (payload: RegisterPayload): Promise<User> => {
    logger.info("Attempting registration", payload.email);
    const { data } = await apiClient.post<User>("/auth/register", payload);
    return data;
  },

  // POST /auth/login -> UserLoginResponse
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    logger.info("Attempting login", payload.email);
    const { data } = await apiClient.post<LoginResponse>("/auth/login", payload);
    return data;
  },
};

// --- Campaign Service ---
// Routes: app/api/routes/campaigns.py (prefix="/campaigns")
export const campaignApi = {
  // GET /campaigns -> list[CampaignRead]
  list: async (): Promise<Campaign[]> => {
    logger.info("Fetching campaigns list");
    const { data } = await apiClient.get<Campaign[]>("/campaigns");
    return data;
  },

  // POST /campaigns -> CampaignRead
  create: async (payload: CreateCampaignPayload): Promise<Campaign> => {
    logger.info("Creating campaign", payload.title);
    const { data } = await apiClient.post<Campaign>("/campaigns", payload);
    return data;
  },

  // GET /campaigns/:campaign_id/dashboard -> CampaignDashboardResponse
  getDashboard: async (campaignId: string): Promise<DashboardResponse> => {
    logger.info("Fetching dashboard for campaign", campaignId);
    const { data } = await apiClient.get<DashboardResponse>(
      `/campaigns/${campaignId}/dashboard`
    );
    return data;
  },

  // POST /campaigns/:campaign_id/videos -> VideoMetricRead
  addVideo: async (campaignId: string, payload: AddVideoPayload): Promise<VideoMetricRead> => {
    logger.info("Adding video to campaign", campaignId);
    const { data } = await apiClient.post<VideoMetricRead>(
      `/campaigns/${campaignId}/videos`,
      payload
    );
    return data;
  },

  // POST /campaigns/:campaign_id/videos/:video_id/sync -> DashboardVideoItem
  syncVideo: async (campaignId: string, videoId: string, payload?: { start_date?: string; end_date?: string }): Promise<DashboardVideoItem> => {
    logger.info("Syncing video analytics", { campaignId, videoId, payload });
    const { data } = await apiClient.post<DashboardVideoItem>(
      `/campaigns/${campaignId}/videos/${videoId}/sync`,
      payload || undefined
    );
    return data;
  },
};

// --- YouTube OAuth Service ---
// Routes: app/api/routes/auth.py (prefix="/auth/youtube")
export const youtubeApi = {
  // GET /auth/youtube/login/:video_id -> OAuthLoginResponse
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
