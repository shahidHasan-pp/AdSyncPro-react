// =============================================================================
// VideosPage
// Lists all videos across all campaigns for the user
// Route: /videos
// =============================================================================

import { useNavigate } from "react-router-dom";
import { useVideos } from "../hooks/useVideos";
import { getVideoThumbnail } from "../utils/youtube";
import { formatCompactNumber } from "../utils/format";
import { Loader2, Video, Eye, ThumbsUp, MessageCircle, Clock } from "lucide-react";

export default function VideosPage() {
  const { data: videos, isLoading, isError, error } = useVideos();
  const navigate = useNavigate();

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">All Videos</h1>
        <p className="text-[#94A3B8] text-sm mt-1">
          Browse all tracked videos across your campaigns
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <Loader2 size={32} className="animate-spin text-[#EF4444]" />
            <p className="text-[#94A3B8] text-sm">Loading videos...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-[#EF4444] font-medium">Failed to load videos</p>
            <p className="text-[#94A3B8] text-sm mt-1">
              {error instanceof Error ? error.message : "Please try again later"}
            </p>
          </div>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && videos && videos.length === 0 && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1E293B] border border-[#334155] rounded-2xl mb-4">
              <Video size={28} className="text-[#475569]" />
            </div>
            <h3 className="text-lg font-semibold text-[#F1F5F9]">No videos yet</h3>
            <p className="text-[#94A3B8] text-sm mt-1">
              Add videos to your campaigns to see them here
            </p>
          </div>
        </div>
      )}

      {/* Video Table */}
      {!isLoading && !isError && videos && videos.length > 0 && (
        <div className="bg-[#1E293B] border border-[#334155] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#334155]">
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Video</th>
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Views</th>
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Likes</th>
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Comments</th>
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Retention</th>
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Ad Segment</th>
                  <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((v) => {
                  const retPct =
                    v.private_metrics.retention_at_ad_start !== null
                      ? Math.round(v.private_metrics.retention_at_ad_start * 100)
                      : null;

                  return (
                    <tr
                      key={v.video_record_id}
                      onClick={() => navigate(`/videos/${v.video_id}`)}
                      className="border-b border-[#334155]/50 hover:bg-[#0F172A] cursor-pointer transition-colors"
                      id={`video-row-${v.video_id}`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={getVideoThumbnail(v.video_id)}
                            alt={v.title || v.video_id}
                            className="w-16 h-9 rounded object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#F1F5F9] truncate max-w-[200px]">
                              {v.title || v.video_id}
                            </p>
                            <p className="text-xs text-[#64748B] truncate">
                              {v.channel_title || "--"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-[#94A3B8]">
                          <Eye size={14} />
                          <span className="text-sm text-[#F1F5F9]">{formatCompactNumber(v.public_metrics.total_views)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-[#94A3B8]">
                          <ThumbsUp size={14} />
                          <span className="text-sm text-[#F1F5F9]">{formatCompactNumber(v.public_metrics.likes)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-[#94A3B8]">
                          <MessageCircle size={14} />
                          <span className="text-sm text-[#F1F5F9]">{formatCompactNumber(v.public_metrics.comments)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-sm font-medium ${retPct !== null && retPct > 50 ? "text-[#22C55E]" : "text-[#F1F5F9]"}`}>
                          {retPct !== null ? `${retPct}%` : "--"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs font-mono text-[#94A3B8] bg-[#0F172A] px-2 py-1 rounded">
                          {v.ad_start_seconds}s – {v.ad_end_seconds}s
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          v.is_authorized
                            ? "bg-[#22C55E]/10 text-[#22C55E]"
                            : "bg-[#F59E0B]/10 text-[#F59E0B]"
                        }`}>
                          {v.is_authorized ? "Connected" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
