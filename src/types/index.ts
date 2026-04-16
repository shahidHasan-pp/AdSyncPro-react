// =============================================================================
// AdSyncPro - TypeScript Interfaces
// Aligned with backend Pydantic schemas (app/schemas/)
// =============================================================================

// --- Auth Module ---

// Matches app/schemas/user.py -> UserType
export type UserType = "content_creator" | "business_owner" | "visitor";

// Matches app/schemas/user.py -> UserRead
export interface User {
  id: string;
  email: string;
  name: string;
  business_name: string | null;
  user_type: UserType;
}

// Matches app/schemas/auth.py -> Token
export interface AuthToken {
  access_token: string;
  token_type: string;
}

// Matches app/schemas/user.py -> UserLogin
export interface LoginPayload {
  email: string;
  password: string;
}

// Matches app/schemas/user.py -> UserCreate
export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
  business_name?: string;
  user_type: UserType;
}

// Matches app/schemas/auth.py -> UserLoginResponse
export interface LoginResponse {
  user: User;
  token: AuthToken;
}

// Register returns app/schemas/user.py -> UserRead
export type RegisterResponse = User;

// --- Campaign Module ---

// Matches app/schemas/campaign.py -> CampaignRead
export interface Campaign {
  id: string;
  owner_id: string;
  title: string;
  created_at: string;
}

// Matches app/schemas/campaign.py -> CampaignCreate
export interface CreateCampaignPayload {
  title: string;
}

// --- Video Module ---

// Matches app/schemas/video_metric.py -> PublicMetrics
export interface PublicMetrics {
  total_views: number | null;
  likes: number | null;
  comments: number | null;
  favorites: number | null;
  upload_date: string | null;
  subscriber_count: number | null;
}

// Matches app/schemas/video_metric.py -> PrivateMetrics
export interface RetentionPoint {
  ratio: number;
  value: number;
}

export interface PrivateMetrics {
  retention_at_start: number | null;
  retention_at_ad_start: number | null;
  retention_data: RetentionPoint[];
}

// Matches app/schemas/video_metric.py -> DashboardVideoItem
export interface DashboardVideoItem {
  video_record_id: string;
  video_id: string;
  youtube_url: string;
  duration_seconds: number | null;
  ad_start_seconds: number;
  ad_end_seconds: number;
  is_authorized: boolean;
  public_metrics: PublicMetrics;
  private_metrics: PrivateMetrics;
}

// Matches app/schemas/video_metric.py -> VideoMetricCreate
export interface AddVideoPayload {
  youtube_url: string;
  ad_start_seconds: number;
  ad_end_seconds: number;
}

// Matches app/schemas/video_metric.py -> VideoMetricRead
export interface VideoMetricRead {
  id: string;
  campaign_id: string;
  youtube_url: string;
  video_id: string;
  ad_start_seconds: number;
  ad_end_seconds: number;
  is_authorized: boolean;
  oauth_login_url: string | null;
}

// --- Dashboard Module ---

// Matches app/schemas/campaign.py -> CampaignDashboardResponse
export interface DashboardResponse {
  campaign_id: string;
  title: string;
  videos: DashboardVideoItem[];
}

// --- YouTube OAuth Module ---

// Matches app/schemas/auth.py -> OAuthLoginResponse
export interface YouTubeOAuthResponse {
  auth_url: string;
  state: string;
}

// --- Common ---

export interface ApiError {
  detail: string;
  status_code?: number;
}
