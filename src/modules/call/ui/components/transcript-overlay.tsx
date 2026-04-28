"use client";

import { useTranscriptions } from "@livekit/components-react";
import { useEffect, useRef } from "react";

export const TranscriptOverlay = () => {
  const segments = useTranscriptions();
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom when new segments arrive
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [segments]);

  if (!segments || segments.length === 0) {
    return null;
  }

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 pointer-events-none z-50">
      <div 
        ref={containerRef}
        className="max-h-[30vh] overflow-y-auto flex flex-col gap-2 rounded-xl p-4 hide-scrollbar"
        style={{
          maskImage: "linear-gradient(to bottom, transparent, black 20%, black 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 20%, black 100%)"
        }}
      >
        {segments.map((segment) => {
          const isAgent = segment.participant?.identity.startsWith("agent-");
          
          return (
            <div 
              key={segment.id} 
              className={`flex flex-col ${isAgent ? "items-start" : "items-end"}`}
            >
              <div 
                className={`px-4 py-2 rounded-2xl max-w-[85%] ${
                  isAgent 
                    ? "bg-black/60 text-white backdrop-blur-md border border-white/10" 
                    : "bg-blue-600/80 text-white backdrop-blur-md"
                }`}
              >
                <div className="text-xs opacity-70 mb-1">
                  {segment.participant?.name || (isAgent ? "AI Agent" : "You")}
                </div>
                <div className="text-sm md:text-base leading-relaxed">
                  {segment.text}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
