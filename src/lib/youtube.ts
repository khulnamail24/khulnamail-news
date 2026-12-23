const RAW_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

export function extractYouTubeId(input: string | undefined | null): string | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (RAW_ID_RE.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
      return RAW_ID_RE.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const vParam = parsed.searchParams.get("v");
      if (vParam && RAW_ID_RE.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      const markerIndex = parts.findIndex(
        (p) => p === "shorts" || p === "embed" || p === "live" || p === "v"
      );
      if (markerIndex !== -1 && parts[markerIndex + 1]) {
        const candidate = parts[markerIndex + 1];
        return RAW_ID_RE.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeThumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}
