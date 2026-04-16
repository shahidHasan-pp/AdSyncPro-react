// =============================================================================
// VideoCard Component
// Displays video thumbnail, metrics, ad performance, and OAuth action
// Aligned with backend DashboardVideoItem schema
// =============================================================================

import { useEffect, useRef, useState } from "react";
import { Eye, ThumbsUp, PlayCircle, MessageCircle } from "lucide-react";
import { getVideoThumbnail } from "../utils/youtube";
import { useSyncVideo, useYouTubeOAuth } from "../hooks/useDashboard";
import RetentionChart from "./RetentionChart";
import type { DashboardVideoItem } from "../types";
import { formatCompactNumber } from "../utils/format";

interface VideoCardProps {
  video: DashboardVideoItem;
  campaignId: string;
}

export default function VideoCard({ video, campaignId }: VideoCardProps) {
  const oauthMutation = useYouTubeOAuth();
  const syncMutation = useSyncVideo(campaignId);
  const [syncPhase, setSyncPhase] = useState<"public" | "retention" | null>(null);
  const phaseTimerRef = useRef<number | null>(null);

  const thumbnailUrl = getVideoThumbnail(video.video_id);

  // Nested metrics from backend
  const views = video.public_metrics.total_views;
  const likes = video.public_metrics.likes;
  const comments = video.public_metrics.comments;
  const retentionRaw =
    video.private_metrics.retention_at_start ?? video.private_metrics.retention_at_ad_start;
  const retentionPercent =
    retentionRaw !== null && retentionRaw !== undefined
      ? Math.round(retentionRaw * 100)
      : null;

  const handleConnectYouTube = () => {
    const redirectUrl = `${window.location.origin}/campaigns/${campaignId}`;
    oauthMutation.mutate({ videoId: video.video_id, redirectUrl });
  };

  const handleSyncNow = () => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }

    setSyncPhase("public");
    phaseTimerRef.current = window.setTimeout(() => {
      setSyncPhase("retention");
    }, 1200);

    syncMutation.mutate(video.video_id, {
      onSettled: () => {
        if (phaseTimerRef.current !== null) {
          window.clearTimeout(phaseTimerRef.current);
          phaseTimerRef.current = null;
        }
        setSyncPhase(null);
      },
    });
  };

  useEffect(() => {
    return () => {
      if (phaseTimerRef.current !== null) {
        window.clearTimeout(phaseTimerRef.current);
      }
    };
  }, []);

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
        {/* Top Row: retention score + sync */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-[#94A3B8]">Retention Score</span>
            <span className="text-lg font-bold text-[#F1F5F9]">
              {retentionPercent !== null ? `${retentionPercent}%` : "--"}
            </span>
          </div>
          {video.is_authorized && (
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={syncMutation.isPending}
              className="px-3 py-1.5 text-xs font-medium rounded-md
                         bg-[#0F172A] border border-[#334155] text-[#F1F5F9]
                         hover:border-[#475569] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              id={`sync-now-${video.video_record_id}`}
            >
              {syncMutation.isPending
                ? syncPhase === "retention"
                  ? "Fetching Retention..."
                  : "Fetching Public Stats..."
                : "Sync Now"}
            </button>
          )}
        </div>

        {/* Metrics Row */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[#94A3B8]">
            <Eye size={16} />
            <span className="text-sm font-medium text-[#F1F5F9]">
              {formatCompactNumber(views)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#94A3B8]">
            <ThumbsUp size={16} />
            <span className="text-sm font-medium text-[#F1F5F9]">
              {formatCompactNumber(likes)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#94A3B8]">
            <MessageCircle size={16} />
            <span className="text-sm font-medium text-[#F1F5F9]">
              {formatCompactNumber(comments)}
            </span>
          </div>
        </div>

        {/* Ad Performance or Connect Button */}
        {video.is_authorized ? (
          <div className="space-y-2">
            <RetentionChart
              points={video.private_metrics.retention_data}
              durationSeconds={video.duration_seconds}
              adStartSeconds={video.ad_start_seconds}
              adEndSeconds={video.ad_end_seconds}
            />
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
