"use client";

import { LoaderIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { TranscriptOverlay } from "./transcript-overlay";

interface Props {
  meetingId: string;
  meetingName: string;
  userId: string;
  userName: string;
  userImage: string;
};

export const CallConnect = ({
  meetingId,
  meetingName,
  userId,
  userName,
  userImage,
}: Props) => {
  const router = useRouter();
  const trpc = useTRPC();
  const [token, setToken] = useState("");

  const updateMeeting = useMutation(
    trpc.meetings.update.mutationOptions({
      onSuccess: () => {
        router.push("/meetings");
      },
    })
  );

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetch(`/api/livekit/token?room=${meetingId}`);
        const data = await resp.json();
        setToken(data.token);
      } catch (e) {
        console.error("Failed to fetch LiveKit token", e);
      }
    })();
  }, [meetingId]);

  if (token === "") {
    return (
      <div className="flex h-screen items-center justify-center bg-radial from-sidebar-accent to-sidebar">
        <LoaderIcon className="size-6 animate-spin text-white" />
      </div>
    );
  }

  const handleDisconnect = () => {
    updateMeeting.mutate({
      id: meetingId,
      status: "completed",
      endedAt: new Date(),
    });
  };

  return (
    <LiveKitRoom
      video={false}
      audio={true} // Set audio to true so they can talk to the agent
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      data-lk-theme="default"
      style={{ height: '100dvh' }}
      onDisconnected={handleDisconnect}
    >
      <VideoConference />
      <TranscriptOverlay />
    </LiveKitRoom>
  );
};
