import { NextResponse } from "next/server";
import { submitQuoteToHealthyHome } from "@/lib/hh-backend/client";
import { notifyScoutOfLead } from "@/lib/scout/client";
import { notifyDiscordOfLead } from "@/lib/notify/discord";
import { submitQuoteToSwell } from "@/lib/swell/client";
import { quoteDefaults, type QuoteRequest } from "@/lib/forms/quote";

export async function POST(request: Request) {
  const body = (await request.json()) as QuoteRequest;
  const payload = {
    ...quoteDefaults,
    ...body,
  };

  const visitor = {
    ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip"),
    origin: request.headers.get("origin"),
  };

  const [swellResult, hhResult, scoutResult, discordResult] = await Promise.all([
    submitQuoteToSwell(payload, visitor),
    submitQuoteToHealthyHome(payload),
    notifyScoutOfLead(payload),
    notifyDiscordOfLead(payload),
  ]);

  // When Swell is configured it is the system of record: the visitor sees success only
  // if Swell saved the lead. The other destinations are extra copies and never decide.
  // Without Swell, a lead counts as delivered when at least one configured destination
  // accepted it; if every configured one failed, the form shows its error and phone number.
  let ok: boolean;
  if (swellResult.configured) {
    ok = swellResult.ok;
  } else {
    const attempted = [hhResult.forwarded, scoutResult.notified, discordResult.notified].filter(Boolean).length;
    const delivered = [
      hhResult.forwarded && hhResult.ok,
      scoutResult.notified && scoutResult.ok,
      discordResult.notified && discordResult.ok,
    ].some(Boolean);
    ok = attempted === 0 || delivered;
  }

  if (!ok) {
    console.error("Lead not saved", {
      source: payload.source,
      pagePath: payload.pagePath,
      swellStatus: swellResult.configured ? swellResult.status ?? swellResult.error : "not configured",
      hhStatus: "status" in hhResult ? hhResult.status : undefined,
      scoutStatus: "status" in scoutResult ? scoutResult.status : undefined,
      discordStatus: "status" in discordResult ? discordResult.status : undefined,
    });
  }

  return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
}
