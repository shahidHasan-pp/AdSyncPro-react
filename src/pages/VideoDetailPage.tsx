// =============================================================================
// VideoDetailPage
// Full single-video analytics view with sectioned metric cards
// Route: /campaigns/:id/videos/:videoId
// =============================================================================

import { useParams, Link } from "react-router-dom";
import { useVideoDetail } from "../hooks/useVideos";
import RetentionChart from "../components/RetentionChart";
import { formatCompactNumber } from "../utils/format";
import { getVideoThumbnail } from "../utils/youtube";
import {
  ArrowLeft,
  Loader2,
  Eye,
  Users,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Share2,
  Clock,
  DollarSign,
  TrendingUp,
  MousePointer,
  UserPlus,
  UserMinus,
  Play,
  Calendar,
  Shield,
} from "lucide-react";

export default function VideoDetailPage() {
  const { id: campaignId, videoId } = useParams<{ id: string; videoId: string }>();
  const { data, isLoading, isError, error } = useVideoDetail(campaignId ?? "", videoId ?? "");

  if (!campaignId || !videoId) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-[#EF4444]">Invalid URL parameters</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={32} className="animate-spin text-[#EF4444]" />
          <p className="text-[#94A3B8] text-sm">Loading video analytics...</p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-[#EF4444] font-medium">Failed to load video details</p>
          <p className="text-[#94A3B8] text-sm mt-1">
            {error instanceof Error ? error.message : "Please try again later"}
          </p>
        </div>
      </div>
    );
  }

  const meta = data.metadata;
  const vr = data.views_reach;
  const wt = data.watch_time;
  const mon = data.monetization;
  const eng = data.engagement;
  const inter = data.interactive;
  const ret = data.retention;
  const thumbnailUrl = getVideoThumbnail(data.video_id);

  const retentionPercent = ret.retention_at_ad_start !== null
    ? Math.round(ret.retention_at_ad_start * 100)
    : null;

  const hasMonetization = mon.estimated_revenue !== null || mon.ad_impressions !== null || mon.cpm !== null;

  return (
    <div>
      {/* Back nav */}
      <Link
        to={`/campaigns/${campaignId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[#94A3B8] hover:text-[#F1F5F9] transition-colors mb-6"
        id="back-to-dashboard"
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      {/* Hero: Thumbnail + Metadata */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-xl overflow-hidden mb-6">
        <div className="md:flex">
          <div className="md:w-96 flex-shrink-0">
            <img
              src={thumbnailUrl}
              alt={meta.title || data.video_id}
              className="w-full aspect-video object-cover"
            />
          </div>
          <div className="p-5 flex-1">
            <h1 className="text-xl font-bold text-[#F1F5F9] mb-2">
              {meta.title || data.video_id}
            </h1>
            <p className="text-sm text-[#94A3B8] mb-3">{meta.channel_title || "--"}</p>
            <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
              {meta.duration_seconds && (
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {Math.floor(meta.duration_seconds / 60)}m {meta.duration_seconds % 60}s
                </span>
              )}
              {meta.published_at && (
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(meta.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              )}
              {meta.privacy_status && (
                <span className="flex items-center gap-1">
                  <Shield size={14} />
                  {meta.privacy_status}
                </span>
              )}
              <span className="bg-[#EF4444]/10 text-[#EF4444] px-2 py-0.5 rounded font-mono">
                Ad: {data.ad_start_seconds}s – {data.ad_end_seconds}s
              </span>
            </div>
            {meta.description && (
              <p className="text-xs text-[#64748B] mt-3 line-clamp-2">{meta.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Metric Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Views & Reach */}
        <MetricCard title="Views & Reach" icon={<Eye size={18} />} accent="#3B82F6">
          <MetricRow icon={<Eye size={14} />} label="Total Views" value={formatCompactNumber(vr.total_views)} />
          <MetricRow icon={<Users size={14} />} label="Unique Viewers" value={formatCompactNumber(vr.uniques)} />
          <MetricRow icon={<Play size={14} />} label="Engaged Views" value={formatCompactNumber(vr.engaged_views)} />
          <MetricRow icon={<MousePointer size={14} />} label="Thumbnail Impressions" value={formatCompactNumber(vr.thumbnail_impressions)} />
          <MetricRow icon={<TrendingUp size={14} />} label="Thumbnail CTR" value={vr.thumbnail_ctr !== null ? `${(vr.thumbnail_ctr).toFixed(2)}%` : "--"} />
        </MetricCard>

        {/* Watch Time */}
        <MetricCard title="Watch Time" icon={<Clock size={18} />} accent="#8B5CF6">
          <MetricRow icon={<Clock size={14} />} label="Total Minutes Watched" value={wt.estimated_minutes_watched !== null ? Math.round(wt.estimated_minutes_watched).toLocaleString() : "--"} />
          <MetricRow icon={<Clock size={14} />} label="Avg View Duration" value={wt.average_view_duration !== null ? `${Math.round(wt.average_view_duration)}s` : "--"} />
          <MetricRow icon={<TrendingUp size={14} />} label="Avg % Watched" value={wt.average_view_percentage !== null ? `${wt.average_view_percentage.toFixed(1)}%` : "--"} />
        </MetricCard>

        {/* Engagement */}
        <MetricCard title="Engagement" icon={<ThumbsUp size={18} />} accent="#22C55E">
          <MetricRow icon={<ThumbsUp size={14} />} label="Likes" value={formatCompactNumber(eng.likes)} />
          <MetricRow icon={<ThumbsDown size={14} />} label="Dislikes" value={formatCompactNumber(eng.dislikes)} />
          <MetricRow icon={<MessageCircle size={14} />} label="Comments" value={formatCompactNumber(eng.comments)} />
          <MetricRow icon={<Share2 size={14} />} label="Shares" value={formatCompactNumber(eng.shares)} />
          <MetricRow icon={<UserPlus size={14} />} label="Subs Gained" value={eng.subscribers_gained !== null ? `+${eng.subscribers_gained.toLocaleString()}` : "--"} />
          <MetricRow icon={<UserMinus size={14} />} label="Subs Lost" value={eng.subscribers_lost !== null ? `-${eng.subscribers_lost.toLocaleString()}` : "--"} />
        </MetricCard>

        {/* Monetization */}
        {hasMonetization && (
          <MetricCard title="Monetization" icon={<DollarSign size={18} />} accent="#F59E0B">
            <MetricRow icon={<DollarSign size={14} />} label="Revenue" value={mon.estimated_revenue !== null ? `$${mon.estimated_revenue.toFixed(2)}` : "--"} />
            <MetricRow icon={<DollarSign size={14} />} label="Ad Revenue" value={mon.estimated_ad_revenue !== null ? `$${mon.estimated_ad_revenue.toFixed(2)}` : "--"} />
            <MetricRow icon={<Eye size={14} />} label="Ad Impressions" value={formatCompactNumber(mon.ad_impressions)} />
            <MetricRow icon={<Play size={14} />} label="Monetized Playbacks" value={formatCompactNumber(mon.monetized_playbacks)} />
            <MetricRow icon={<TrendingUp size={14} />} label="CPM" value={mon.cpm !== null ? `$${mon.cpm.toFixed(2)}` : "--"} />
          </MetricCard>
        )}

        {/* Interactive */}
        <MetricCard title="Interactive" icon={<MousePointer size={18} />} accent="#EC4899">
          <MetricRow icon={<MousePointer size={14} />} label="Cards Impressions" value={formatCompactNumber(inter.cards_impressions)} />
          <MetricRow icon={<TrendingUp size={14} />} label="Cards CTR" value={inter.cards_click_rate !== null ? `${inter.cards_click_rate.toFixed(2)}%` : "--"} />
          <MetricRow icon={<TrendingUp size={14} />} label="End Screen CTR" value={inter.end_screen_click_rate !== null ? `${inter.end_screen_click_rate.toFixed(2)}%` : "--"} />
        </MetricCard>

        {/* Ad Segment Analysis */}
        <MetricCard title="Ad Segment Analysis" icon={<TrendingUp size={18} />} accent="#EF4444">
          <div className="text-center py-3">
            <p className="text-3xl font-bold text-[#F1F5F9]">
              {retentionPercent !== null ? `${retentionPercent}%` : "--"}
            </p>
            <p className="text-xs text-[#94A3B8] mt-1">Viewers at ad segment</p>
            {retentionPercent !== null && (
              <p className={`text-xs mt-2 font-medium ${retentionPercent > 50 ? "text-[#22C55E]" : "text-[#F59E0B]"}`}>
                {retentionPercent > 50 ? "✅ Good retention through ad" : "⚠️ Low retention — consider optimizing placement"}
              </p>
            )}
          </div>
        </MetricCard>
      </div>

      {/* Retention Chart (full width) */}
      <div className="mt-6 bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <h3 className="text-sm font-semibold text-[#F1F5F9] mb-3">Audience Retention Curve</h3>
        <div className="h-[200px]">
          <RetentionChart
            points={ret.retention_data}
            durationSeconds={meta.duration_seconds}
            adStartSeconds={data.ad_start_seconds}
            adEndSeconds={data.ad_end_seconds}
          />
        </div>
      </div>

      {data.last_updated && (
        <p className="text-xs text-[#475569] mt-4 text-right">
          Last synced: {new Date(data.last_updated).toLocaleString()}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function MetricCard({
  title,
  icon,
  accent,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span style={{ color: accent }}>{icon}</span>
        <h3 className="text-sm font-semibold text-[#F1F5F9]">{title}</h3>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

function MetricRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[#94A3B8]">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <span className="text-sm font-medium text-[#F1F5F9]">{value}</span>
    </div>
  );
}
