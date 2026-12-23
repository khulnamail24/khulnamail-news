import { io } from "next/cache";
import type { AdSlotKey } from "@/lib/adSlots";
import { connectToDatabase } from "@/lib/mongodb";
import { Advertisement } from "@/models/Advertisement";

export interface LiveAdItem {
  id: string;
  title: string;
  slot: AdSlotKey;
  image: string;
  linkUrl?: string;
  altText: string;
}

export type LiveAdsBySlot = Partial<Record<AdSlotKey, LiveAdItem[]>>;

export async function getLiveActiveAds(): Promise<LiveAdsBySlot> {
  try {
    await io();
    await connectToDatabase();

    const docs = await Advertisement.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const grouped: LiveAdsBySlot = {};

    for (const doc of docs) {
      const slot = doc.slot;
      if (!grouped[slot]) {
        grouped[slot] = [];
      }
      grouped[slot]!.push({
        id: String(doc._id),
        title: doc.title,
        slot,
        image: doc.image,
        linkUrl: doc.linkUrl || undefined,
        altText: doc.altText || doc.title,
      });
    }

    return grouped;
  } catch {
    return {};
  }
}
