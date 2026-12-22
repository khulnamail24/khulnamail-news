import { NextResponse } from "next/server";
import { getImageKitClient, getImageKitConfig } from "@/lib/imagekit";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET() {
  const mongodbStatus: { connected: boolean; dbName?: string; error?: string } = {
    connected: false,
  };
  const imagekitStatus: { configured: boolean; reachable: boolean; urlEndpoint?: string; error?: string } = {
    configured: false,
    reachable: false,
  };

  try {
    const conn = await connectToDatabase();
    if (conn.connection.db) {
      await conn.connection.db.admin().ping();
      mongodbStatus.connected = true;
      mongodbStatus.dbName = conn.connection.db.databaseName;
    }
  } catch (error) {
    mongodbStatus.error =
      error instanceof Error ? error.message : "MongoDB connection failed";
  }

  const { publicKey, privateKey, urlEndpoint } = getImageKitConfig();
  imagekitStatus.configured = Boolean(publicKey && privateKey && urlEndpoint);
  if (urlEndpoint) {
    imagekitStatus.urlEndpoint = urlEndpoint;
  }

  if (imagekitStatus.configured) {
    try {
      const client = getImageKitClient();
      await client.listFiles({ limit: 1 });
      imagekitStatus.reachable = true;
    } catch (error) {
      imagekitStatus.error =
        error instanceof Error ? error.message : "ImageKit check failed";
    }
  }

  const ok = mongodbStatus.connected && imagekitStatus.reachable;

  return NextResponse.json(
    {
      ok,
      mongodb: mongodbStatus,
      imagekit: imagekitStatus,
    },
    { status: ok ? 200 : 503 }
  );
}
