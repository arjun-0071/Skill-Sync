import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { agents, meetings } from "@/db/schema";

/**
 * Internal API used by the LiveKit agent worker to fetch
 * the custom instructions for a meeting's agent.
 * 
 * GET /api/livekit/agent-instructions?meetingId=xxx
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const meetingId = searchParams.get("meetingId");

  if (!meetingId) {
    return NextResponse.json({ error: "Missing meetingId" }, { status: 400 });
  }

  try {
    const [meeting] = await db
      .select({
        agentName: agents.name,
        agentInstructions: agents.instructions,
      })
      .from(meetings)
      .innerJoin(agents, eq(meetings.agentId, agents.id))
      .where(eq(meetings.id, meetingId));

    if (!meeting) {
      return NextResponse.json(
        { instructions: "You are a helpful AI assistant.", agentName: "AI Agent" },
      );
    }

    return NextResponse.json({
      instructions: meeting.agentInstructions,
      agentName: meeting.agentName,
    });
  } catch (error) {
    console.error("Error fetching agent instructions:", error);
    return NextResponse.json(
      { instructions: "You are a helpful AI assistant.", agentName: "AI Agent" },
    );
  }
}
