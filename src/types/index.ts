// =============================================================================
// AdSyncPro - TypeScript Interfaces
// Aligned with backend Pydantic schemas (app/schemas/)
// =============================================================================

// --- Auth Module ---

export type UserType = "content_creator" | "business_owner" | "visitor";

export interface User {
  id: string;
  email: string;
  name: string;
  business_name: string | null;
  user_type: UserType;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
  business_name?: string;
  user_type: UserType;
}

export interface LoginResponse {
  user: User;
  token: AuthToken;
}

export type RegisterResponse = User;

// --- Campaign Module ---

export interface Campaign {
  id: string;
  owner_id: string;
  title: string;
  video_quantity: number;
  created_at: string;
}

export interface CreateCampaignPayload {
  title: string;
}

// --- Metric Sub-Schemas (aligned with backend) ---

export interface VideoMetadata {
  title: string | null;
  description: string | null;
  channel_id: string | null;
  channel_title: string | null;
  duration_seconds: number | null;
  published_at: string | null;
  privacy_status: string | null;
}

export interface ViewsReachMetrics {
  total_views: number | null;
  uniques: number | null;
  engaged_views: number | null;
  thumbnail_impressions: number | null;
  thumbnail_ctr: number | null;
}

export interface WatchTimeMetrics {
  estimated_minutes_watched: number | null;
  average_view_duration: number | null;
  average_view_percentage: number | null;
}

export interface MonetizationMetrics {
  estimated_revenue: number | null;
  estimated_ad_revenue: number | null;
  ad_impressions: number | null;
  monetized_playbacks: number | null;
  playback_based_cpm: number | null;
  cpm: number | null;
}

export interface EngagementMetrics {
  likes: number | null;
  dislikes: number | null;
  comments: number | null;
  shares: number | null;
  subscribers_gained: number | null;
  subscribers_lost: number | null;
}

export interface InteractiveMetrics {
  cards_impressions: number | null;
  cards_click_rate: number | null;
  end_screen_click_rate: number | null;
}

// --- Video Module ---

export interface PublicMetrics {
  total_views: number | null;
  likes: number | null;
  comments: number | null;
  favorites: number | null;
  upload_date: string | null;
  subscriber_count: number | null;
}

export interface RetentionPoint {
  ratio: number;
  value: number;
}

export interface PrivateMetrics {
  retention_at_start: number | null;
  retention_at_ad_start: number | null;
  retention_data: RetentionPoint[];
}

export interface DashboardVideoItem {
  video_record_id: string;
  video_id: string;
  youtube_url: string;
  title: string | null;
  channel_title: string | null;
  duration_seconds: number | null;
  ad_start_seconds: number;
  ad_end_seconds: number;
  is_authorized: boolean;
  public_metrics: PublicMetrics;
  private_metrics: PrivateMetrics;
}

export interface AddVideoPayload {
  youtube_url: string;
  ad_start_seconds: number;
  ad_end_seconds: number;
}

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

// --- Video Detail (full metrics) ---

export interface VideoDetailResponse {
  video_record_id: string;
  video_id: string;
  youtube_url: string;
  campaign_id: string;
  ad_start_seconds: number;
  ad_end_seconds: number;
  is_authorized: boolean;
  last_updated: string | null;
  metadata: VideoMetadata;
  views_reach: ViewsReachMetrics;
  watch_time: WatchTimeMetrics;
  monetization: MonetizationMetrics;
  engagement: EngagementMetrics;
  interactive: InteractiveMetrics;
  retention: PrivateMetrics;
}

// --- Video Comparison ---

export interface VideoComparisonItem {
  video_id: string;
  title: string | null;
  channel_title: string | null;
  duration_seconds: number | null;
  total_views: number | null;
  uniques: number | null;
  likes: number | null;
  dislikes: number | null;
  comments: number | null;
  shares: number | null;
  subscriber_count: number | null;
  estimated_minutes_watched: number | null;
  average_view_duration: number | null;
  average_view_percentage: number | null;
  estimated_revenue: number | null;
  ad_impressions: number | null;
  cpm: number | null;
  retention_at_ad_start: number | null;
  subscribers_gained: number | null;
  subscribers_lost: number | null;
}

// --- Dashboard Module ---

export interface DashboardResponse {
  campaign_id: string;
  title: string;
  videos: DashboardVideoItem[];
}

// --- YouTube OAuth Module ---

export interface YouTubeOAuthResponse {
  auth_url: string;
  state: string;
}

// --- Common ---

export interface ApiError {
  detail: string;
  status_code?: number;
}
