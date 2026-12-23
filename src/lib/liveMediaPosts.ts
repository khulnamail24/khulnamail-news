import { io } from "next/cache";
import type { GalleryAlbum } from "@/data/photoGallery";
import type { ShortVideoItem } from "@/data/shortsNews";
import type { VideoNewsItem } from "@/data/videoNews";
import { connectToDatabase } from "@/lib/mongodb";
import { MediaPost } from "@/models/MediaPost";

export interface LiveMediaPostsResult {
  shorts: ShortVideoItem[];
  photos: GalleryAlbum[];
  videos: Array<VideoNewsItem & { isFeatured: boolean }>;
}

export async function getLiveMediaPosts(): Promise<LiveMediaPostsResult> {
  try {
    await io();
    await connectToDatabase();

    const docs = await MediaPost.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();

    const shorts: ShortVideoItem[] = [];
    const photos: GalleryAlbum[] = [];
    const videos: Array<VideoNewsItem & { isFeatured: boolean }> = [];

    for (const doc of docs) {
      const id = `live-${String(doc._id)}`;

      if (doc.type === "short") {
        shorts.push({
          id,
          title: doc.title,
          channelName: doc.channelName || "খুলনা মেইল",
          thumbnail: doc.thumbnail,
          thumbnailAlt: doc.title,
          caption: doc.caption || undefined,
          youtubeId: doc.youtubeId || undefined,
        });
      } else if (doc.type === "photo") {
        const albumPhotos = (doc.photos ?? []).map((p, idx) => ({
          id: `${id}-p-${idx}`,
          src: p.src,
          alt: p.alt || doc.title,
          caption: p.caption || `${doc.title} — ছবি: খুলনা মেইল`,
        }));
        if (albumPhotos.length > 0) {
          photos.push({
            id,
            title: doc.title,
            cover: doc.thumbnail || albumPhotos[0].src,
            coverAlt: doc.title,
            photos: albumPhotos,
          });
        }
      } else if (doc.type === "video") {
        videos.push({
          id,
          title: doc.title,
          thumbnail: doc.thumbnail,
          thumbnailAlt: doc.title,
          channelName: doc.channelName || "খুলনা মেইল",
          youtubeId: doc.youtubeId || undefined,
          youtubeUrl: doc.youtubeUrl || "#video",
          isFeatured: Boolean(doc.isFeatured),
        });
      }
    }

    return { shorts, photos, videos };
  } catch {
    return { shorts: [], photos: [], videos: [] };
  }
}
