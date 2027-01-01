// book-submitted: called by Creator Studio after a book is published. Starts Joy's Claude scheduled task at once.
// Secrets (Supabase > Edge Functions > Secrets; never in GitHub): CLAUDE_FIRE_URL and CLAUDE_FIRE_TOKEN,
// both from the task's API trigger. Without them this answers 503 and the hourly check still finds the book.
// Only the book's number is sent to Claude: no names, emails or pictures.
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out(200, { ok: true });
  if (req.method !== "POST") return out(405, { error: "Use POST." });
  const url = Deno.env.get("CLAUDE_FIRE_URL"), token = Deno.env.get("CLAUDE_FIRE_TOKEN");
  if (!url || !token) return out(503, { error: "Not set up yet." });

  let source = "";
  try { source = String((await req.json()).source_id || ""); } catch (_) { /* empty */ }
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(source)) return out(400, { error: "Which book?" });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  const { data: who } = await db.auth.getUser(jwt);
  if (!who?.user) return out(401, { error: "Please sign in." });

  // only this family's own submitted book, and at most once in 10 minutes
  const before = new Date(Date.now() - 600000).toISOString();
  const { data: rows, error } = await db.from("creations").update({ notified_at: new Date().toISOString() })
    .eq("family_id", who.user.id).eq("source_id", source).eq("kind", "book").eq("status", "submitted")
    .or(`notified_at.is.null,notified_at.lt.${before}`).select("id");
  if (error) return out(500, { error: "Something went wrong." });
  if (!rows?.length) return out(200, { ok: true, already: true });

  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`, "Content-Type": "application/json",
      "anthropic-version": "2023-06-01", "anthropic-beta": "experimental-cc-routine-2026-04-01",
    },
    body: JSON.stringify({ text: `New book submitted. Book ID: ${source}` }),
  }).catch(() => null);
  if (!r?.ok) {
    await db.from("creations").update({ notified_at: null }).eq("id", rows[0].id);
    return out(502, { error: "Claude did not answer." });
  }
  return out(200, { ok: true });
});
