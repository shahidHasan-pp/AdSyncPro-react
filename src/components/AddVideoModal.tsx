// =============================================================================
// AddVideoModal
// Modal form to add a video to a campaign via POST /campaigns/:id/videos
// Includes YouTube URL parsing with live thumbnail preview
// =============================================================================

import { useState, type FormEvent } from "react";
import { useAddVideo } from "../hooks/useDashboard";
import { extractVideoId, getVideoThumbnail } from "../utils/youtube";
import toast from "react-hot-toast";
import Modal from "./Modal";

interface AddVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
}

export default function AddVideoModal({
  isOpen,
  onClose,
  campaignId,
}: AddVideoModalProps) {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [adStart, setAdStart] = useState("");
  const [adEnd, setAdEnd] = useState("");
  const addVideoMutation = useAddVideo(campaignId);

  const parsedVideoId = extractVideoId(youtubeUrl);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!youtubeUrl.trim()) {
      toast.error("YouTube URL is required");
      return;
    }

    if (!parsedVideoId) {
      toast.error("Invalid YouTube URL format");
      return;
    }

    const startSeconds = Number(adStart);
    const endSeconds = Number(adEnd);

    if (isNaN(startSeconds) || isNaN(endSeconds)) {
      toast.error("Ad start and end must be valid numbers");
      return;
    }

    if (startSeconds < 0 || endSeconds <= startSeconds) {
      toast.error("Ad end time must be greater than start time");
      return;
    }

    try {
      await addVideoMutation.mutateAsync({
        youtube_url: youtubeUrl.trim(),
        ad_start_seconds: startSeconds,
        ad_end_seconds: endSeconds,
      });
      toast.success("Video added successfully");
      setYoutubeUrl("");
      setAdStart("");
      setAdEnd("");
      onClose();
    } catch {
      toast.error("Failed to add video");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Video">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* YouTube URL */}
        <div>
          <label
            htmlFor="youtube-url"
            className="block text-sm font-medium text-[#94A3B8] mb-2"
          >
            YouTube URL
          </label>
          <input
            id="youtube-url"
            type="text"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full px-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                       text-[#F1F5F9] placeholder-[#475569]
                       focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                       transition-colors"
            autoFocus
          />
        </div>

        {/* Live Thumbnail Preview */}
        {parsedVideoId && (
          <div className="rounded-lg overflow-hidden border border-[#334155]">
            <img
              src={getVideoThumbnail(parsedVideoId)}
              alt="Video thumbnail preview"
              className="w-full aspect-video object-cover"
            />
            <div className="px-3 py-2 bg-[#0F172A] text-xs text-[#94A3B8] font-mono">
              Video ID: {parsedVideoId}
            </div>
          </div>
        )}

        {/* Ad Timestamps */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ad-start"
              className="block text-sm font-medium text-[#94A3B8] mb-2"
            >
              Ad Start (seconds)
            </label>
            <input
              id="ad-start"
              type="number"
              min="0"
              value={adStart}
              onChange={(e) => setAdStart(e.target.value)}
              placeholder="30"
              className="w-full px-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                         text-[#F1F5F9] placeholder-[#475569]
                         focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                         transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="ad-end"
              className="block text-sm font-medium text-[#94A3B8] mb-2"
            >
              Ad End (seconds)
            </label>
            <input
              id="ad-end"
              type="number"
              min="0"
              value={adEnd}
              onChange={(e) => setAdEnd(e.target.value)}
              placeholder="60"
              className="w-full px-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                         text-[#F1F5F9] placeholder-[#475569]
                         focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                         transition-colors"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9]
                       rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={addVideoMutation.isPending}
            className="px-5 py-2 text-sm font-medium text-white bg-[#EF4444] hover:bg-[#DC2626]
                       rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            id="add-video-submit"
          >
            {addVideoMutation.isPending ? "Adding..." : "Add Video"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
