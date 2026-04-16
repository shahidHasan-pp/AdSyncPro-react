// =============================================================================
// VideoCard Component
// Displays video thumbnail, metrics, ad performance, and OAuth action
// Aligned with backend DashboardVideoItem schema
// =============================================================================

import { Eye, ThumbsUp, PlayCircle } from "lucide-react";
import { getVideoThumbnail } from "../utils/youtube";
import { useYouTubeOAuth } from "../hooks/useDashboard";
import type { DashboardVideoItem } from "../types";

interface VideoCardProps {
  video: DashboardVideoItem;
}

/**
 * Formats a number with compact notation (e.g. 1.2K, 3.4M).
 */
function formatCount(value: number | null): string {
  if (value === null || value === undefined) return "--";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export default function VideoCard({ video }: VideoCardProps) {
  const oauthMutation = useYouTubeOAuth();

  const thumbnailUrl = getVideoThumbnail(video.video_id);

  // Nested metrics from backend
  const views = video.public_metrics.total_views;
  const likes = video.public_metrics.likes;
  const retentionRaw = video.private_metrics.retention_at_ad_start;
  const retentionPercent =
    retentionRaw !== null && retentionRaw !== undefined
      ? Math.round(retentionRaw * 100)
      : null;

  const handleConnectYouTube = () => {
    oauthMutation.mutate(video.video_id);
  };

  return (
    <div
      className="group bg-[#1E293B] border border-[#334155] rounded-xl overflow-hidden
                 hover:border-[#475569] hover:shadow-lg hover:shadow-black/20
                 transition-all duration-300 hover:-translate-y-1"
      id={`video-card-${video.video_record_id}`}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={thumbnailUrl}
          alt={`Thumbnail for video ${video.video_id}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Ad segment badge */}
        <div
          className="absolute bottom-2 right-2 bg-black/75 backdrop-blur-sm text-xs text-[#F1F5F9]
                     px-2 py-1 rounded-md font-mono"
        >
          Ad: {video.ad_start_seconds}s - {video.ad_end_seconds}s
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Metrics Row */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[#94A3B8]">
            <Eye size={16} />
            <span className="text-sm font-medium text-[#F1F5F9]">
              {formatCount(views)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#94A3B8]">
            <ThumbsUp size={16} />
            <span className="text-sm font-medium text-[#F1F5F9]">
              {formatCount(likes)}
            </span>
          </div>
        </div>

        {/* Ad Performance or Connect Button */}
        {video.is_authorized ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#94A3B8]">Retention at Ad Start</span>
              <span className="font-semibold text-[#F1F5F9]">
                {retentionPercent !== null ? `${retentionPercent}%` : "--"}
              </span>
            </div>
            <div className="w-full h-2 bg-[#0F172A] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${retentionPercent ?? 0}%`,
                  background:
                    retentionPercent !== null && retentionPercent >= 70
                      ? "linear-gradient(90deg, #22C55E, #16A34A)"
                      : retentionPercent !== null && retentionPercent >= 40
                        ? "linear-gradient(90deg, #EAB308, #CA8A04)"
                        : "linear-gradient(90deg, #EF4444, #DC2626)",
                }}
              />
            </div>
          </div>
        ) : (
          <button
            onClick={handleConnectYouTube}
            disabled={oauthMutation.isPending}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4
                       bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-medium
                       rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            id={`connect-youtube-${video.video_record_id}`}
          >
            <PlayCircle size={16} />
            {oauthMutation.isPending ? "Connecting..." : "Connect YouTube"}
          </button>
        )}
      </div>
    </div>
  );
}
