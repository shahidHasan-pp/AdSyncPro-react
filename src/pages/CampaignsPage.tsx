// =============================================================================
// CampaignsPage
// Grid display of campaigns with create modal - shows video_quantity
// =============================================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCampaigns } from "../hooks/useCampaigns";
import CreateCampaignModal from "../components/CreateCampaignModal";
import { Plus, FolderOpen, Loader2, Video } from "lucide-react";

export default function CampaignsPage() {
  const { data: campaigns, isLoading, isError, error } = useCampaigns();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">
            Campaigns
          </h1>
          <p className="text-[#94A3B8] text-sm mt-1">
            Manage your ad campaigns and track video performance
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#EF4444] hover:bg-[#DC2626]
                     text-white text-sm font-medium rounded-lg transition-colors
                     shadow-lg shadow-[#EF4444]/20 hover:shadow-[#EF4444]/30"
          id="new-campaign-btn"
        >
          <Plus size={18} />
          New Campaign
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <Loader2 size={32} className="animate-spin text-[#EF4444]" />
            <p className="text-[#94A3B8] text-sm">Loading campaigns...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-[#EF4444] font-medium">Failed to load campaigns</p>
            <p className="text-[#94A3B8] text-sm mt-1">
              {error instanceof Error ? error.message : "Please try again later"}
            </p>
          </div>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && campaigns && campaigns.length === 0 && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1E293B] border border-[#334155] rounded-2xl mb-4">
              <FolderOpen size={28} className="text-[#475569]" />
            </div>
            <h3 className="text-lg font-semibold text-[#F1F5F9]">No campaigns yet</h3>
            <p className="text-[#94A3B8] text-sm mt-1 mb-6">
              Create your first campaign to start tracking ad performance
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#EF4444] hover:bg-[#DC2626]
                         text-white text-sm font-medium rounded-lg transition-colors"
              id="empty-new-campaign-btn"
            >
              <Plus size={18} />
              Create Campaign
            </button>
          </div>
        </div>
      )}

      {/* Campaign Grid */}
      {!isLoading && !isError && campaigns && campaigns.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {campaigns.map((campaign) => (
            <button
              key={campaign.id}
              onClick={() => navigate(`/campaigns/${campaign.id}`)}
              className="group text-left bg-[#1E293B] border border-[#334155] rounded-xl p-5
                         hover:border-[#475569] hover:shadow-lg hover:shadow-black/20
                         transition-all duration-300 hover:-translate-y-0.5"
              id={`campaign-card-${campaign.id}`}
            >
              {/* Title */}
              <h3 className="text-lg font-semibold text-[#F1F5F9] group-hover:text-[#EF4444] transition-colors">
                {campaign.title}
              </h3>

              {/* Meta */}
              <div className="flex items-center gap-3 mt-3 text-sm text-[#94A3B8]">
                <span className="flex items-center gap-1">
                  <Video size={14} className="text-[#64748B]" />
                  {campaign.video_quantity} {campaign.video_quantity === 1 ? "video" : "videos"}
                </span>
                <span className="text-[#334155]">•</span>
                <span>
                  {new Date(campaign.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              {/* Accent bar */}
              <div className="mt-4 h-0.5 bg-gradient-to-r from-[#EF4444] to-transparent rounded-full
                              opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      <CreateCampaignModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
