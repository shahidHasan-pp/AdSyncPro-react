// =============================================================================
// CreatorAuthorizedPage
// Public landing page after successful OAuth callback redirect.
// =============================================================================

import { Link, useSearchParams } from "react-router-dom";

export default function CreatorAuthorizedPage() {
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get("campaign_id");

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-[#0B1220]">
      <div className="w-full max-w-md bg-[#111827] border border-[#334155] rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold text-[#F1F5F9]">Authorization Complete</h1>
        <p className="text-sm text-[#94A3B8]">
          Thanks — YouTube authorization is complete. You can close this tab.
        </p>

        {campaignId && (
          <Link
            to={`/campaigns/${campaignId}`}
            className="inline-flex items-center justify-center w-full py-2.5 px-4
                       bg-[#0F172A] border border-[#334155] text-[#F1F5F9] text-sm font-medium
                       rounded-lg hover:border-[#475569] transition-colors"
          >
            Go to Campaign Dashboard
          </Link>
        )}
      </div>
    </div>
  );
}

