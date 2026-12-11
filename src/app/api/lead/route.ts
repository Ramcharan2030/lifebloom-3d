// Lead stub: leads.enabled is false in project.config.json, so this only logs the payload.
import { NextResponse } from "next/server";
import config from "../../../../project.config.json";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  console.log("[lead]", JSON.stringify(body));
  return NextResponse.json({ ok: true, stored: (config as { leads: { enabled: boolean } }).leads.enabled });
}
