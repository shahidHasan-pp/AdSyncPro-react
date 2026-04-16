// =============================================================================
// DashboardPage
// Campaign dashboard with video grid and add video modal
// Fetches from GET /campaigns/:id/dashboard
// Response shape: { campaign_id, title, videos: DashboardVideoItem[] }
// =============================================================================

import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDashboard } from "../hooks/useDashboard";
import VideoCard from "../components/VideoCard";
import AddVideoModal from "../components/AddVideoModal";
import { Plus, ArrowLeft, Loader2, VideoOff } from "lucide-react";

export default function DashboardPage() {
  const { id: campaignId } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useDashboard(campaignId ?? "");
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!campaignId) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-[#EF4444]">Invalid campaign ID</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        {/* Back nav */}
        <Link
          to="/campaigns"
          className="inline-flex items-center gap-1.5 text-sm text-[#94A3B8] hover:text-[#F1F5F9]
                     transition-colors mb-4"
          id="back-to-campaigns"
        >
          <ArrowLeft size={16} />
          Back to Campaigns
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">
              {data?.title ?? "Campaign Dashboard"}
            </h1>
            {data && (
              <p className="text-[#94A3B8] text-sm mt-1">
                {data.videos?.length ?? 0}{" "}
                {(data.videos?.length ?? 0) === 1 ? "video" : "videos"} in this
                campaign
              </p>
            )}
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#EF4444] hover:bg-[#DC2626]
                       text-white text-sm font-medium rounded-lg transition-colors
                       shadow-lg shadow-[#EF4444]/20 hover:shadow-[#EF4444]/30"
            id="add-video-btn"
          >
            <Plus size={18} />
            Add Video
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <Loader2 size={32} className="animate-spin text-[#EF4444]" />
            <p className="text-[#94A3B8] text-sm">Loading dashboard...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-[#EF4444] font-medium">Failed to load dashboard</p>
            <p className="text-[#94A3B8] text-sm mt-1">
              {error instanceof Error ? error.message : "Please try again later"}
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && data && (!data.videos || data.videos.length === 0) && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1E293B] border border-[#334155] rounded-2xl mb-4">
              <VideoOff size={28} className="text-[#475569]" />
            </div>
            <h3 className="text-lg font-semibold text-[#F1F5F9]">
              No videos in this campaign
            </h3>
            <p className="text-[#94A3B8] text-sm mt-1 mb-6">
              Add your first YouTube video to start tracking ad performance
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#EF4444] hover:bg-[#DC2626]
                         text-white text-sm font-medium rounded-lg transition-colors"
              id="empty-add-video-btn"
            >
              <Plus size={18} />
              Add Video
            </button>
          </div>
        </div>
      )}

      {/* Video Grid - 1 col mobile, 2 col tablet, 3 col desktop */}
      {!isLoading && !isError && data?.videos && data.videos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {data.videos.map((video) => (
            <VideoCard key={video.video_record_id} video={video} campaignId={campaignId} />
          ))}
        </div>
      )}

      {/* Add Video Modal */}
      <AddVideoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        campaignId={campaignId}
      />
    </div>
  );
}
