import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // LiveKit Webhook Handler (to be implemented)
  return NextResponse.json({ status: "ok" });
}
