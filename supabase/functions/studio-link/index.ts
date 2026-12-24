// studio-link: swaps a one-time "Scan to Create" code for a sign-in on the parent's phone.
// The website makes the code with studio_link_create() (signed-in parent only). The code is
// good for 10 minutes and works once. This function answers with a sign-in token for the same
// family account (no email is sent) and the young author's id; Creator Studio v7 then calls
// /auth/v1/verify with that token to sign in. Nothing about the family is logged.
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out(200, { ok: true });
  if (req.method !== "POST") return out(405, { error: "Use POST." });
  let code = "";
  try { code = String((await req.json()).code || ""); } catch (_) { /* empty */ }
  if (!/^[0-9a-f]{36}$/.test(code)) return out(400, { error: "This code does not work. Please scan the new code on the computer." });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const hash = await sha256(code);
  // use the code once: mark it used only if it is still unused and not expired
  const { data: rows, error } = await db.from("studio_links")
    .update({ used_at: new Date().toISOString() })
    .eq("code_hash", hash).is("used_at", null).gt("expires_at", new Date().toISOString())
    .select("family_id, child_id");
  if (error) return out(500, { error: "Something went wrong. Please try again." });
  if (!rows || !rows.length) return out(410, { error: "This code has run out. Please scan the new code on the computer." });
  const { family_id, child_id } = rows[0];

  const { data: u, error: ue } = await db.auth.admin.getUserById(family_id);
  if (ue || !u?.user?.email) return out(500, { error: "Something went wrong. Please try again." });
  const { data: link, error: le } = await db.auth.admin.generateLink({ type: "magiclink", email: u.user.email });
  if (le || !link?.properties?.hashed_token) return out(500, { error: "Something went wrong. Please try again." });
  return out(200, { token_hash: link.properties.hashed_token, child_id });
});
