// =============================================================================
// CreateCampaignModal
// Modal form to create a new campaign via POST /campaigns
// =============================================================================

import { useState, type FormEvent } from "react";
import { useCreateCampaign } from "../hooks/useCampaigns";
import toast from "react-hot-toast";
import Modal from "./Modal";

interface CreateCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateCampaignModal({
  isOpen,
  onClose,
}: CreateCampaignModalProps) {
  const [title, setTitle] = useState("");
  const createMutation = useCreateCampaign();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) {
      toast.error("Campaign title is required");
      return;
    }

    try {
      await createMutation.mutateAsync({ title: trimmed });
      toast.success("Campaign created successfully");
      setTitle("");
      onClose();
    } catch {
      toast.error("Failed to create campaign");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Campaign">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="campaign-title"
            className="block text-sm font-medium text-[#94A3B8] mb-2"
          >
            Campaign Title
          </label>
          <input
            id="campaign-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Summer Sale 2026"
            className="w-full px-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                       text-[#F1F5F9] placeholder-[#475569]
                       focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                       transition-colors"
            autoFocus
          />
        </div>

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
            disabled={createMutation.isPending}
            className="px-5 py-2 text-sm font-medium text-white bg-[#EF4444] hover:bg-[#DC2626]
                       rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            id="create-campaign-submit"
          >
            {createMutation.isPending ? "Creating..." : "Create Campaign"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
