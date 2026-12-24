export interface UploadedMediaResult {
  url: string;
  fileId: string;
  width: number;
  height: number;
  thumbnailUrl: string;
  size: number;
  name: string;
}

export type SmartUploadResponse =
  | { ok: true; data: UploadedMediaResult }
  | { ok: false; unauthorized?: boolean; error: string };

const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024; // 15 MB raw input
const MAX_VERCEL_FALLBACK_BYTES = 4.2 * 1024 * 1024; // Stay under Vercel's 4.5 MB body limit
const COMPRESS_THRESHOLD_BYTES = 900 * 1024; // 900 KB
const MAX_IMAGE_DIMENSION = 1600;
const JPEG_QUALITY = 0.84;

export async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image decode failed"));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function optimizeImageForUpload(file: File): Promise<File> {
  if (typeof window === "undefined") return file;

  const compressibleTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);
  if (!compressibleTypes.has(file.type)) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;
    const needsResize =
      naturalW > MAX_IMAGE_DIMENSION || naturalH > MAX_IMAGE_DIMENSION;
    const needsCompress = file.size > COMPRESS_THRESHOLD_BYTES;

    if (!needsResize && !needsCompress) {
      return file;
    }

    const scale = needsResize
      ? Math.min(MAX_IMAGE_DIMENSION / naturalW, MAX_IMAGE_DIMENSION / naturalH)
      : 1;
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    // Fill white background before JPEG conversion so transparent PNGs stay clean
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await canvasToBlob(canvas, "image/jpeg", JPEG_QUALITY);
    if (!blob || blob.size === 0) return file;

    // Keep the smaller of the original or re-encoded file
    if (!needsResize && blob.size >= file.size) {
      return file;
    }
    if (blob.size >= file.size && file.size <= MAX_VERCEL_FALLBACK_BYTES) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || `news-${Date.now()}`;
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function sanitizeUploadFileName(rawName: string): string {
  const cleaned = rawName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned || `news-${Date.now()}.jpg`;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

export async function uploadImageSmart(
  file: File,
  folder = "/khulnamail/news"
): Promise<SmartUploadResponse> {
  if (!file.type.startsWith("image/")) {
    return {
      ok: false,
      error: "শুধুমাত্র ইমেজ ফাইল (JPG, PNG, WebP, GIF) আপলোড করা যাবে।",
    };
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    return {
      ok: false,
      error: "ছবির সাইজ ১৫ মেগাবাইটের কম হতে হবে।",
    };
  }

  const optimized = await optimizeImageForUpload(file);
  const safeFileName = sanitizeUploadFileName(optimized.name);

  // 1. Preferred path: direct browser-to-ImageKit upload (bypasses Vercel 4.5 MB limit & double hop)
  try {
    const authRes = await fetchWithTimeout(
      "/api/imagekit/auth",
      { method: "GET", cache: "no-store" },
      12000
    );

    if (authRes.status === 401) {
      return {
        ok: false,
        unauthorized: true,
        error: "আপনার লগইন সেশন শেষ হয়ে গেছে। অনুগ্রহ করে আবার লগইন করুন।",
      };
    }

    const authData = await parseJsonSafe<{
      token?: string;
      signature?: string;
      expire?: number;
      publicKey?: string;
    }>(authRes);

    if (
      authRes.ok &&
      authData?.token &&
      authData?.signature &&
      authData?.expire &&
      authData?.publicKey
    ) {
      const directFd = new FormData();
      directFd.append("file", optimized);
      directFd.append("fileName", safeFileName);
      directFd.append("folder", folder);
      directFd.append("useUniqueFileName", "true");
      directFd.append("publicKey", authData.publicKey);
      directFd.append("signature", authData.signature);
      directFd.append("expire", String(authData.expire));
      directFd.append("token", authData.token);

      const directRes = await fetchWithTimeout(
        "https://upload.imagekit.io/api/v1/files/upload",
        { method: "POST", body: directFd },
        35000
      );

      const directData = await parseJsonSafe<{
        url?: string;
        fileId?: string;
        width?: number;
        height?: number;
        thumbnailUrl?: string;
        message?: string;
      }>(directRes);

      if (directRes.ok && directData?.url && directData?.fileId) {
        return {
          ok: true,
          data: {
            url: directData.url,
            fileId: directData.fileId,
            width: directData.width ?? 0,
            height: directData.height ?? 0,
            thumbnailUrl: directData.thumbnailUrl || directData.url,
            size: optimized.size,
            name: optimized.name,
          },
        };
      }
    }
  } catch {
    // Fall through to /api/upload fallback if direct upload fails
  }

  // 2. Fallback path: upload via Next.js /api/upload (only if within Vercel 4.5 MB limit)
  if (optimized.size > MAX_VERCEL_FALLBACK_BYTES) {
    return {
      ok: false,
      error:
        "ছবির সাইজ অনেক বড় (৪.২ MB-এর বেশি)। সরাসরি ImageKit আপলোড ব্যর্থ হয়েছে, অনুগ্রহ করে একটু ছোট ছবি দিয়ে আবার চেষ্টা করুন।",
    };
  }

  try {
    const fd = new FormData();
    fd.append("file", optimized);
    fd.append("folder", folder);

    const res = await fetchWithTimeout(
      "/api/upload",
      { method: "POST", body: fd },
      35000
    );

    if (res.status === 401) {
      return {
        ok: false,
        unauthorized: true,
        error: "আপনার লগইন সেশন শেষ হয়ে গেছে। অনুগ্রহ করে আবার লগইন করুন।",
      };
    }

    if (res.status === 413) {
      return {
        ok: false,
        error: "ছবির সাইজ সার্ভার সীমার (৪.৫ MB) চেয়ে বেশি। অনুগ্রহ করে ছোট ছবি আপলোড করুন।",
      };
    }

    const data = await parseJsonSafe<{
      url?: string;
      fileId?: string;
      width?: number;
      height?: number;
      thumbnailUrl?: string;
      error?: string;
    }>(res);

    if (!res.ok || !data?.url || !data?.fileId) {
      return {
        ok: false,
        error:
          data?.error ||
          (res.status === 504
            ? "ছবি আপলোডের সময় বেশি লেগেছে (Timeout)। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "ছবি আপলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"),
      };
    }

    return {
      ok: true,
      data: {
        url: data.url,
        fileId: data.fileId,
        width: data.width ?? 0,
        height: data.height ?? 0,
        thumbnailUrl: data.thumbnailUrl || data.url,
        size: optimized.size,
        name: optimized.name,
      },
    };
  } catch (error) {
    return {
      ok: false,
      error: isAbortError(error)
        ? "ছবি আপলোডের সময় বেশি লেগেছে (Timeout)। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"
        : "ছবি আপলোডের সময় নেটওয়ার্ক ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
    };
  }
}
