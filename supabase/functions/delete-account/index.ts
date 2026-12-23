// delete-account: a signed-in parent deletes the family account for good.
// Removes every file of the family in the private 'creations' bucket, then the login itself.
// The database removes the family, young authors, reading record, creations, consents and
// codes with it (on delete cascade). If Tiny Star has ever recorded earnings for one of the
// young authors, the account is kept and the parent is asked to contact Tiny Star, because
// those records must stay.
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
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  let body: { confirm?: string } = {};
  try { body = await req.json(); } catch (_) { /* empty */ }
  if (body.confirm !== "DELETE") return out(400, { error: "Please confirm first." });

  const url = Deno.env.get("SUPABASE_URL")!;
  const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: who, error: we } = await db.auth.getUser(token);
  if (we || !who?.user?.id) return out(401, { error: "Please sign in again." });
  const uid = who.user.id;

  const { data: kids } = await db.from("children").select("id").eq("family_id", uid);
  const ids = (kids || []).map((k: { id: string }) => k.id);
  if (ids.length) {
    const { count } = await db.from("royalty_entries").select("id", { count: "exact", head: true }).in("child_id", ids);
    if (count && count > 0) {
      return out(409, { error: "This account has book earnings on record. Please email joy@thetinystar.com and Tiny Star will help." });
    }
  }

  // remove every file under <uid>/ in the private bucket (folders are <uid>/<creation id>/)
  const bucket = db.storage.from("creations");
  const { data: dirs } = await bucket.list(uid, { limit: 1000 });
  for (const d of dirs || []) {
    const { data: files } = await bucket.list(`${uid}/${d.name}`, { limit: 1000 });
    const paths = (files || []).map((f: { name: string }) => `${uid}/${d.name}/${f.name}`);
    if (!files?.length && d.id) paths.push(`${uid}/${d.name}`);
    if (paths.length) await bucket.remove(paths);
  }

  const { error: de } = await db.auth.admin.deleteUser(uid);
  if (de) return out(500, { error: "We could not delete the account just now. Please try again." });
  return out(200, { deleted: true });
});
