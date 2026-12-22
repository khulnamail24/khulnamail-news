import { NextResponse } from "next/server";
import { getImageKitAuthParams } from "@/lib/imagekit";

export async function GET() {
  try {
    const authParams = getImageKitAuthParams();
    return NextResponse.json(authParams);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate ImageKit authentication parameters",
      },
      { status: 500 }
    );
  }
}
