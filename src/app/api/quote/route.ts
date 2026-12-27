import { NextResponse } from "next/server";
import { submitQuoteToHealthyHome } from "@/lib/hh-backend/client";
import { notifyScoutOfLead } from "@/lib/scout/client";
import { notifyDiscordOfLead } from "@/lib/notify/discord";
import { quoteDefaults, type QuoteRequest } from "@/lib/forms/quote";

export async function POST(request: Request) {
  const body = (await request.json()) as QuoteRequest;
  const payload = {
    ...quoteDefaults,
    ...body,
  };

  const [hhResult, scoutResult, discordResult] = await Promise.all([
    submitQuoteToHealthyHome(payload),
    notifyScoutOfLead(payload),
    notifyDiscordOfLead(payload),
  ]);

  // A lead counts as delivered when at least one configured destination accepted it.
  // If destinations are configured and every one of them failed, tell the form so the
  // visitor sees the error and can call, instead of a false "request received".
  const attempted = [hhResult.forwarded, scoutResult.notified, discordResult.notified].filter(Boolean).length;
  const delivered = [
    hhResult.forwarded && hhResult.ok,
    scoutResult.notified && scoutResult.ok,
    discordResult.notified && discordResult.ok,
  ].some(Boolean);
  const ok = attempted === 0 || delivered;

  if (!ok) {
    console.error("Lead not delivered to any destination", {
      source: payload.source,
      pagePath: payload.pagePath,
      hhStatus: "status" in hhResult ? hhResult.status : undefined,
      scoutStatus: "status" in scoutResult ? scoutResult.status : undefined,
      discordStatus: "status" in discordResult ? discordResult.status : undefined,
    });
  }

  return NextResponse.json(
    {
      ok,
      hhResult,
      scoutResult,
      discordResult,
    },
    { status: ok ? 200 : 502 },
  );
}
