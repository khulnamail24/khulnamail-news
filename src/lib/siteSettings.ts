import { io } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteSetting } from "@/models/SiteSetting";

export const NEW_YEAR_2027_SETTING_KEY = "new_year_2027_celebration";

export async function getNewYear2027Enabled(): Promise<boolean> {
  try {
    await io();
    await connectToDatabase();

    const doc = await SiteSetting.findOne({ key: NEW_YEAR_2027_SETTING_KEY })
      .select("enabled")
      .lean();

    return Boolean(doc?.enabled);
  } catch {
    return false;
  }
}
