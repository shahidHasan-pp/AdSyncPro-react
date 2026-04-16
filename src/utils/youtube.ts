// =============================================================================
// YouTube URL Parser Utility
// Extracts the 11-character video_id from various YouTube URL formats
// =============================================================================

/**
 * Extracts the YouTube video ID from a variety of URL formats.
 *
 * Supported formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/v/VIDEO_ID
 * - https://youtube.com/watch?v=VIDEO_ID&list=...
 *
 * @param url - The YouTube URL to parse
 * @returns The 11-character video ID, or null if invalid
 */
export function extractVideoId(url: string): string | null {
  if (!url || typeof url !== "string") {
    return null;
  }

  const trimmed = url.trim();

  // Direct 11-char ID (no URL)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    try {
      parsed = new URL(`https://${trimmed}`);
    } catch {
      return null;
    }
  }

  const hostname = parsed.hostname.toLowerCase();
  const isYouTube =
    hostname === "youtube.com" || hostname.endsWith(".youtube.com");
  const isShort =
    hostname === "youtu.be" || hostname.endsWith(".youtu.be");

  let candidate = "";
  if (isShort) {
    candidate = parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
  } else if (isYouTube) {
    if (parsed.pathname === "/watch") {
      candidate = parsed.searchParams.get("v") || "";
    } else if (
      parsed.pathname.startsWith("/shorts/") ||
      parsed.pathname.startsWith("/embed/") ||
      parsed.pathname.startsWith("/v/")
    ) {
      candidate = parsed.pathname.replace(/^\/+/, "").split("/")[1] || "";
    }
  }

  return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

/**
 * Returns the thumbnail URL for a YouTube video.
 */
export function getVideoThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}
