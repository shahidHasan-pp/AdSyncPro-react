// =============================================================================
// DataAccessConsentModal
// Shows data access documentation before redirecting to Google OAuth.
// Confirm button is locked for 5 seconds to ensure the user reads the content.
// =============================================================================

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, ShieldCheck } from "lucide-react";

interface DataAccessConsentModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DataAccessConsentModal({
  isOpen,
  onConfirm,
  onCancel,
}: DataAccessConsentModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(5);

  // Reset and start countdown each time the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSecondsLeft(5);
    const interval = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(interval);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const canConfirm = secondsLeft === 0;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Panel */}
      <div
        className="relative w-full max-w-lg bg-[#1E293B] border border-[#334155] rounded-xl shadow-2xl
                   animate-[slideUp_0.3s_ease-out] max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#334155] shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-[#EF4444]" />
            <h2 id="consent-modal-title" className="text-lg font-semibold text-[#F1F5F9]">
              Data Access Request
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-1 rounded-lg text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#334155] transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="px-6 py-5 overflow-y-auto overscroll-contain space-y-5 text-sm text-[#CBD5E1]">
          <p>
            <span className="font-semibold text-[#F1F5F9]">AdSync Pro</span> requires access to
            your YouTube data to provide integrated analytics and campaign management.
          </p>

          {/* Scope of Access */}
          <div>
            <h3 className="text-[#F1F5F9] font-semibold mb-2">Scope of Access</h3>
            <ul className="space-y-2">
              <li className="flex gap-2">
                <span className="text-[#EF4444] mt-0.5 shrink-0">•</span>
                <span>
                  <span className="font-medium text-[#F1F5F9]">Performance Metrics:</span> View
                  monetary and non-monetary YouTube Analytics (views, watch time, and earnings).
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#EF4444] mt-0.5 shrink-0">•</span>
                <span>
                  <span className="font-medium text-[#F1F5F9]">Content Library:</span> View your
                  videos, playlists, and account activity for easy selection within the app.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#EF4444] mt-0.5 shrink-0">•</span>
                <span>
                  <span className="font-medium text-[#F1F5F9]">Reporting:</span> Access
                  high-frequency reports to keep your dashboard updated.
                </span>
              </li>
            </ul>
          </div>

          {/* Privacy */}
          <div>
            <h3 className="text-[#F1F5F9] font-semibold mb-2">Your Privacy</h3>
            <ul className="space-y-2">
              <li className="flex gap-2">
                <span className="text-[#EF4444] mt-0.5 shrink-0">•</span>
                <span>
                  <span className="font-medium text-[#F1F5F9]">View-Only:</span> We cannot edit,
                  delete, or post content.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#EF4444] mt-0.5 shrink-0">•</span>
                <span>
                  <span className="font-medium text-[#F1F5F9]">Control:</span> You can revoke this
                  access at any time via your{" "}
                  <a
                    href="https://myaccount.google.com/permissions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#EF4444] hover:underline"
                  >
                    Google Account Settings
                  </a>
                  .
                </span>
              </li>
            </ul>
          </div>

          <p className="text-[#94A3B8] text-xs border-t border-[#334155] pt-4">
            By clicking <span className="font-semibold text-[#F1F5F9]">Confirm</span>, you agree to
            grant AdSync Pro access to these services.
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#334155] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canConfirm}
            className="px-5 py-2 text-sm font-medium text-white bg-[#EF4444] hover:bg-[#DC2626]
                       rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                       min-w-[120px] text-center"
            id="consent-confirm-btn"
          >
            {canConfirm ? "Confirm" : `Confirm (${secondsLeft}s)`}
          </button>
        </div>
      </div>
    </div>
  , document.body);
}
