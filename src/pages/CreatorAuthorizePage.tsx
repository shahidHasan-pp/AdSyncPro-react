// =============================================================================
// CreatorAuthorizePage
// Public page: used via share link for creators to authorize a specific video.
// Shows DataAccessConsentModal first; redirects to Google OAuth only on confirm.
// =============================================================================

import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { youtubeApi } from "../services/api";
import { createLogger } from "../utils/logger";
import DataAccessConsentModal from "../components/DataAccessConsentModal";

const logger = createLogger("CreatorAuthorizePage");

export default function CreatorAuthorizePage() {
  const { videoId } = useParams<{ videoId: string }>();
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get("campaign_id");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentOpen, setConsentOpen] = useState(true);

  const redirectUrl = useMemo(() => {
    const base = `${window.location.origin}/creator/authorized`;
    const params = new URLSearchParams();
    if (campaignId) params.set("campaign_id", campaignId);
    if (videoId) params.set("video_id", videoId);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }, [campaignId, videoId]);

  const handleAuthorize = async () => {
    if (!videoId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await youtubeApi.getOAuthUrl(videoId, redirectUrl);
      window.location.href = res.auth_url;
    } catch (e) {
      logger.error("Failed to start creator OAuth", e);
      setError("Failed to start authorization. Please try again.");
      setIsLoading(false);
    }
  };

  const handleConsentConfirm = () => {
    setConsentOpen(false);
    void handleAuthorize();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-[#0B1220]">
      <div className="w-full max-w-md bg-[#111827] border border-[#334155] rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold text-[#F1F5F9]">Authorize YouTube Video</h1>
        <p className="text-sm text-[#94A3B8]">
          This link was shared with you to authorize access for analytics. You'll be redirected to
          Google to grant permission.
        </p>

        {error && <p className="text-sm text-[#EF4444]">{error}</p>}

        <button
          type="button"
          onClick={() => setConsentOpen(true)}
          disabled={isLoading || !videoId}
          className="w-full py-2.5 px-4 bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-medium
                     rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Redirecting to Google..." : "Authorize with Google"}
        </button>

        <div className="text-xs text-[#64748B] flex justify-between">
          <span>Video ID: {videoId ?? "--"}</span>
          <Link to="/login" className="hover:text-[#F1F5F9] transition-colors">
            Back to login
          </Link>
        </div>
      </div>

      <DataAccessConsentModal
        isOpen={consentOpen}
        onConfirm={handleConsentConfirm}
        onCancel={() => setConsentOpen(false)}
      />
    </div>
  );
}
