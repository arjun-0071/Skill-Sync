import { AccessToken, AgentDispatchClient } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const roomName = searchParams.get("room");

    if (!roomName) {
      return NextResponse.json({ error: "Missing 'room' query parameter" }, { status: 400 });
    }

    const participantName = session.user.name || "Guest";

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      {
        identity: session.user.id,
        name: participantName,
      }
    );

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });

    try {
      const agentClient = new AgentDispatchClient(
        process.env.NEXT_PUBLIC_LIVEKIT_URL || process.env.LIVEKIT_URL!,
        process.env.LIVEKIT_API_KEY,
        process.env.LIVEKIT_API_SECRET
      );
      
      // Dispatch the agent with the meetingId as metadata so it can
      // look up the custom agent instructions from the database.
      await agentClient.createDispatch(roomName, "voice-assistant", {
        metadata: JSON.stringify({ meetingId: roomName }),
      });
      console.log(`Dispatched voice-assistant to room ${roomName}`);
    } catch (e) {
      // It might throw if the dispatch already exists or if the worker isn't connected.
      // We don't want to crash the token generation if the agent dispatch fails.
      console.log("Agent dispatch message:", e);
    }

    return NextResponse.json({ token: await at.toJwt() });
  } catch (error) {
    console.error("Error generating LiveKit token:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
