import { timingSafeEqual } from "node:crypto";
import { createPublicClient } from "@/lib/supabase/public";

// Daily cron (vercel.json). One read; whether it counts as Supabase activity is unverified.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { error } = await createPublicClient().from("trainings").select("slug").limit(1);
  if (error) return new Response("Database error", { status: 500 });
  return Response.json({ ok: true });
}
