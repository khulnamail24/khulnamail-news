import { io } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { BreakingHeadline } from "@/models/BreakingHeadline";

export interface LiveBreakingHeadlineItem {
  id: string;
  title: string;
  href?: string;
}

export async function getLiveBreakingHeadlines(
  limit = 25
): Promise<LiveBreakingHeadlineItem[]> {
  try {
    await io();
    await connectToDatabase();

    const docs = await BreakingHeadline.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .limit(limit)
      .lean();

    return docs.map((doc) => ({
      id: String(doc._id),
      title: doc.title,
      href: doc.href || undefined,
    }));
  } catch {
    return [];
  }
}
