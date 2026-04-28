// =============================================================================
// VideoCard Component
// Displays video thumbnail, metrics, ad performance, and OAuth action
// With compare checkbox and view details button
// =============================================================================

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, ThumbsUp, PlayCircle, MessageCircle, Link as LinkIcon, ExternalLink } from "lucide-react";
import { getVideoThumbnail } from "../utils/youtube";
import { useSyncVideo, useYouTubeOAuth } from "../hooks/useDashboard";
import RetentionChart from "./RetentionChart";
import DataAccessConsentModal from "./DataAccessConsentModal";
import type { DashboardVideoItem } from "../types";
import { formatCompactNumber } from "../utils/format";
import toast from "react-hot-toast";

interface VideoCardProps {
  video: DashboardVideoItem;
  campaignId: string;
  compareMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (videoId: string) => void;
}

export default function VideoCard({ video, campaignId, compareMode, isSelected, onToggleSelect }: VideoCardProps) {
  const navigate = useNavigate();
  const oauthMutation = useYouTubeOAuth();
  const syncMutation = useSyncVideo(campaignId);
  const [syncPhase, setSyncPhase] = useState<"public" | "retention" | null>(null);
  const phaseTimerRef = useRef<number | null>(null);

  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [consentOpen, setConsentOpen] = useState(false);

  const thumbnailUrl = getVideoThumbnail(video.video_id);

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
    setConsentOpen(true);
  };

  const handleConsentConfirm = () => {
    setConsentOpen(false);
    const redirectUrl = `${window.location.origin}/campaigns/${campaignId}`;
    oauthMutation.mutate({ videoId: video.video_id, redirectUrl });
  };

  const handleCopyShareLink = async () => {
    const url = `${window.location.origin}/creator/authorize/${video.video_id}`;
    const fullUrl = new URL(url);
    fullUrl.searchParams.set("campaign_id", campaignId);
    const text = fullUrl.toString();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        toast.success("Share link copied");
        return;
      } catch {
        // fall through
      }
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.top = "0";
      textarea.style.left = "0";
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (successful) {
        toast.success("Share link copied");
      } else {
        throw new Error("execCommand failed");
      }
    } catch {
      try {
        window.open(text, "_blank");
      } catch {}
      toast.error("Failed to copy link. Opened link for manual copy.");
    }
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

    syncMutation.mutate({ videoId: video.video_id, start_date: startDate || undefined, end_date: endDate || undefined }, {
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
      className={`group bg-[#1E293B] border rounded-xl overflow-hidden
                 hover:shadow-lg hover:shadow-black/20 transition-all duration-300 hover:-translate-y-1
                 ${isSelected ? "border-[#EF4444] ring-1 ring-[#EF4444]" : "border-[#334155] hover:border-[#475569]"}`}
      id={`video-card-${video.video_record_id}`}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        {compareMode && (
          <div className="absolute top-2 left-2 z-10">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect?.(video.video_id)}
              className="w-5 h-5 rounded border-[#334155] bg-[#0F172A] accent-[#EF4444] cursor-pointer"
            />
          </div>
        )}
        <img
          src={thumbnailUrl}
          alt={video.title || `Thumbnail for video ${video.video_id}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div
          className="absolute bottom-2 right-2 bg-black/75 backdrop-blur-sm text-xs text-[#F1F5F9]
                     px-2 py-1 rounded-md font-mono"
        >
          Ad: {video.ad_start_seconds}s - {video.ad_end_seconds}s
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title + Channel */}
        <div>
          <h3 className="text-sm font-semibold text-[#F1F5F9] truncate">
            {video.title || video.video_id}
          </h3>
          {video.channel_title && (
            <p className="text-xs text-[#64748B] truncate">{video.channel_title}</p>
          )}
        </div>

        {/* Top Row: retention score + sync */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-[#94A3B8]">Retention Score</span>
            <span className="text-lg font-bold text-[#F1F5F9]">
              {retentionPercent !== null ? `${retentionPercent}%` : "--"}
            </span>
          </div>
          {video.is_authorized && (
            <div className="flex items-center gap-2">
              <div className="flex flex-col gap-1">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-[#0F172A] border border-[#334155] text-xs text-[#F1F5F9] px-2 py-1 rounded-md w-32"
                  title="Start date"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-[#0F172A] border border-[#334155] text-xs text-[#F1F5F9] px-2 py-1 rounded-md w-32"
                  title="End date"
                />
              </div>

              <button
                type="button"
                onClick={handleSyncNow}
                disabled={syncMutation.isPending}
                className="px-3 py-1.5 text-xs font-medium rounded-md flex items-center justify-center min-w-[80px] whitespace-nowrap
                           bg-[#0F172A] border border-[#334155] text-[#F1F5F9]
                           hover:border-[#475569] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                id={`sync-now-${video.video_record_id}`}
              >
                {syncMutation.isPending ? (
                  <>
                    <svg className="animate-spin h-4 w-4 mr-1" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    {syncPhase === "retention" ? "Retention..." : "Stats..."}
                  </>
                ) : (
                  "Sync"
                )}
              </button>
            </div>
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
            {/* View Details button */}
            <button
              onClick={() => navigate(`/campaigns/${campaignId}/videos/${video.video_id}`)}
              className="w-full flex items-center justify-center gap-2 py-2 px-4
                         bg-[#0F172A] border border-[#334155] text-[#94A3B8] text-xs font-medium
                         rounded-lg hover:border-[#475569] hover:text-[#F1F5F9] transition-colors"
              id={`view-detail-${video.video_record_id}`}
            >
              <ExternalLink size={14} />
              View Full Analytics
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleConnectYouTube}
              disabled={oauthMutation.isPending}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4
                         bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-medium
                         rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              id={`connect-youtube-${video.video_record_id}`}
            >
              <PlayCircle size={16} />
              {oauthMutation.isPending ? "Connecting..." : "Connect"}
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4
                         bg-[#0F172A] border border-[#334155] text-[#F1F5F9] text-sm font-medium
                         rounded-lg hover:border-[#475569] transition-colors"
              id={`share-link-${video.video_record_id}`}
            >
              <LinkIcon size={16} />
              Share Link
            </button>
          </div>
        )}
      </div>

      <DataAccessConsentModal
        isOpen={consentOpen}
        onConfirm={handleConsentConfirm}
        onCancel={() => setConsentOpen(false)}
      />
    </div>
  );
}
