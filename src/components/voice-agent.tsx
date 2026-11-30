"use client";

import Script from "next/script";
import { createElement } from "react";

const AGENT_ID = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;

/**
 * ElevenLabs voice agent widget.
 *
 * Renders nothing unless NEXT_PUBLIC_ELEVENLABS_AGENT_ID is set, so the site
 * builds and deploys normally while the agent is still being configured.
 *
 * The agent takes intake only: who the care is for, what is needed, commune,
 * frequency and schedule. It does not give clinical advice, does not suggest
 * medication and does not assess symptoms — that boundary lives in the agent's
 * system prompt in the ElevenLabs dashboard, not here.
 *
 * Restrict the widget to this domain in the agent's Security tab (Allowlist),
 * or anyone can embed it elsewhere and spend the credits.
 */
export function VoiceAgent() {
  if (!AGENT_ID) return null;

  return (
    <>
      {createElement("elevenlabs-convai", {
        "agent-id": AGENT_ID,
        "override-language": "es",
      })}
      <Script
        src="https://unpkg.com/@elevenlabs/convai-widget-embed"
        strategy="afterInteractive"
      />
    </>
  );
}
