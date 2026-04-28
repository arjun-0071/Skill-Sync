import { JobContext, WorkerOptions, cli, defineAgent, llm, voice } from "@livekit/agents";
import * as deepgram from "@livekit/agents-plugin-deepgram";
import * as openai from "@livekit/agents-plugin-openai";
import * as cartesia from "@livekit/agents-plugin-cartesia";
import * as silero from "@livekit/agents-plugin-silero";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

// The Next.js app URL to fetch agent instructions
// Try multiple ports in case the default is occupied
const APP_URLS = [
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
];

async function fetchAgentInstructions(meetingId: string): Promise<{ instructions: string; agentName: string }> {
  for (const baseUrl of APP_URLS) {
    try {
      const res = await fetch(`${baseUrl}/api/livekit/agent-instructions?meetingId=${meetingId}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const data = await res.json();
        console.log(`Fetched agent instructions from ${baseUrl} for "${data.agentName}":`, data.instructions.substring(0, 100) + "...");
        return data;
      }
    } catch (err) {
      // Try next URL
      console.log(`Could not reach ${baseUrl}, trying next...`);
    }
  }
  console.warn("Could not fetch agent instructions from any URL, using defaults");
  return { instructions: "You are a helpful AI assistant.", agentName: "AI Agent" };
}

export default defineAgent({
  name: "voice-assistant",
  entry: async (ctx: JobContext) => {
    await ctx.connect();
    
    const roomName = ctx.room.name;
    console.log("Room joined:", roomName);

    // Fetch the custom agent instructions from the database
    const { instructions, agentName } = await fetchAgentInstructions(roomName);
    console.log(`Using agent: ${agentName}`);

    const participant = await ctx.waitForParticipant();
    console.log("Participant joined:", participant.identity);
    
    console.log("Initializing STT, LLM, TTS...");

    // Groq for blazing fast free LLM inference
    const groqLLM = new openai.LLM({
      baseURL: "https://api.groq.com/openai/v1",
      apiKey: process.env.GROQ_API_KEY,
      model: "llama3-8b-8192",
    });

    // Deepgram free tier for STT
    const dgSTT = new deepgram.STT({
      apiKey: process.env.DEEPGRAM_API_KEY,
    });

    // Use OpenAI for TTS since Cartesia might be failing silently
    const openaiTTS = new openai.TTS({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Silero for Voice Activity Detection (runs locally, no API key needed)
    const vad = await silero.VAD.load();

    console.log("Creating Voice Agent with custom instructions...");

    // Create the Agent with the user's custom instructions from the database
    const agent = new voice.Agent({
      instructions,
      vad,
      stt: dgSTT,
      llm: groqLLM,
      tts: openaiTTS,
    });

    // Create AgentSession with the pipeline components
    const session = new voice.AgentSession({
      vad,
      stt: dgSTT,
      llm: groqLLM,
      tts: openaiTTS,
    });

    // Listen for errors
    session.on("error", (err: any) => {
      console.error("AgentSession error:", err);
    });

    console.log("Starting agent session...");
    await session.start({
      agent,
      room: ctx.room,
    });

    console.log("Agent session started. Saying initial greeting...");
    await session.say(`Hello! I am ${agentName}. How can I help you today?`);
    
    console.log("Agent is running and listening for conversation...");

    // Keep alive - the room disconnect will terminate the worker
    await new Promise(() => {});
  },
});

cli.runApp(new WorkerOptions({ 
  agent: __filename, 
  wsURL: process.env.NEXT_PUBLIC_LIVEKIT_URL || process.env.LIVEKIT_URL 
}));
