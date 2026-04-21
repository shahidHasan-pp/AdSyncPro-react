// =============================================================================
// ComparisonModal
// Full-screen modal with comparison table for selected videos
// =============================================================================

import { useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { useCompareVideos } from "../hooks/useDashboard";
import { formatCompactNumber } from "../utils/format";
import type { VideoComparisonItem } from "../types";

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
  videoIds: string[];
}

const METRIC_ROWS: { key: keyof VideoComparisonItem; label: string; format: (v: any) => string; higherIsBetter?: boolean }[] = [
  { key: "total_views", label: "Total Views", format: formatCompactNumber, higherIsBetter: true },
  { key: "uniques", label: "Unique Viewers", format: formatCompactNumber, higherIsBetter: true },
  { key: "likes", label: "Likes", format: formatCompactNumber, higherIsBetter: true },
  { key: "dislikes", label: "Dislikes", format: formatCompactNumber, higherIsBetter: false },
  { key: "comments", label: "Comments", format: formatCompactNumber, higherIsBetter: true },
  { key: "shares", label: "Shares", format: formatCompactNumber, higherIsBetter: true },
  { key: "subscriber_count", label: "Subscribers", format: formatCompactNumber, higherIsBetter: true },
  { key: "subscribers_gained", label: "Subs Gained", format: (v) => v !== null ? `+${v}` : "--", higherIsBetter: true },
  { key: "subscribers_lost", label: "Subs Lost", format: (v) => v !== null ? `-${v}` : "--", higherIsBetter: false },
  { key: "estimated_minutes_watched", label: "Minutes Watched", format: (v) => v !== null ? Math.round(v).toLocaleString() : "--", higherIsBetter: true },
  { key: "average_view_duration", label: "Avg Duration (s)", format: (v) => v !== null ? `${Math.round(v)}s` : "--", higherIsBetter: true },
  { key: "average_view_percentage", label: "Avg % Watched", format: (v) => v !== null ? `${v.toFixed(1)}%` : "--", higherIsBetter: true },
  { key: "estimated_revenue", label: "Revenue", format: (v) => v !== null ? `$${v.toFixed(2)}` : "--", higherIsBetter: true },
  { key: "ad_impressions", label: "Ad Impressions", format: formatCompactNumber, higherIsBetter: true },
  { key: "cpm", label: "CPM", format: (v) => v !== null ? `$${v.toFixed(2)}` : "--", higherIsBetter: true },
  { key: "retention_at_ad_start", label: "Retention at Ad", format: (v) => v !== null ? `${Math.round(v * 100)}%` : "--", higherIsBetter: true },
];

export default function ComparisonModal({ isOpen, onClose, campaignId, videoIds }: ComparisonModalProps) {
  const compareMutation = useCompareVideos(campaignId);

  useEffect(() => {
    if (isOpen && videoIds.length >= 2) {
      compareMutation.mutate(videoIds);
    }
  }, [isOpen, videoIds.join(",")]);

  if (!isOpen) return null;

  const items = compareMutation.data || [];

  // Find best value for each metric
  const getBestIdx = (key: keyof VideoComparisonItem, higherIsBetter: boolean): number => {
    let bestIdx = -1;
    let bestVal: number | null = null;
    items.forEach((item, idx) => {
      const val = item[key] as number | null;
      if (val === null) return;
      if (bestVal === null || (higherIsBetter ? val > bestVal : val < bestVal)) {
        bestVal = val;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#1E293B] border border-[#334155] rounded-2xl w-full max-w-5xl max-h-[85vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "slideUp 0.3s ease-out" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#334155]">
          <h2 className="text-lg font-bold text-[#F1F5F9]">Video Comparison</h2>
          <button onClick={onClose} className="p-1 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-auto max-h-[calc(85vh-60px)]">
          {compareMutation.isPending && (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={28} className="animate-spin text-[#EF4444]" />
              <span className="ml-3 text-[#94A3B8] text-sm">Comparing videos...</span>
            </div>
          )}

          {!compareMutation.isPending && items.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#334155]">
                    <th className="text-left text-xs font-medium text-[#64748B] uppercase tracking-wider px-4 py-2 sticky left-0 bg-[#1E293B] z-10 min-w-[150px]">
                      Metric
                    </th>
                    {items.map((item) => (
                      <th key={item.video_id} className="text-center text-xs font-medium text-[#94A3B8] px-4 py-2 min-w-[130px]">
                        <div className="truncate max-w-[130px]">{item.title || item.video_id}</div>
                        <div className="text-[10px] text-[#475569] truncate">{item.channel_title || ""}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {METRIC_ROWS.map((row) => {
                    const bestIdx = getBestIdx(row.key, row.higherIsBetter !== false);
                    return (
                      <tr key={row.key} className="border-b border-[#334155]/30 hover:bg-[#0F172A]/50">
                        <td className="text-xs text-[#94A3B8] px-4 py-2.5 sticky left-0 bg-[#1E293B] z-10">
                          {row.label}
                        </td>
                        {items.map((item, idx) => (
                          <td
                            key={item.video_id}
                            className={`text-center text-sm px-4 py-2.5 ${
                              idx === bestIdx && items.length > 1
                                ? "text-[#22C55E] font-semibold"
                                : "text-[#F1F5F9]"
                            }`}
                          >
                            {row.format(item[row.key])}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!compareMutation.isPending && items.length === 0 && (
            <p className="text-center text-[#94A3B8] text-sm py-8">No comparison data available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
