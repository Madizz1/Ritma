import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
import { SUPABASE_URL, SUPABASE_KEY, DEV_UID } from "./config.js";

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const bucket = () => sb.storage.from("songs");
const fail = (e, d = "error") => { throw { code: (e && (e.statusCode || e.code || e.name)) || d }; };

// Antarmuka yang sama dengan versi Firebase, supaya index.html tidak perlu berubah.
window.FB = {
  onUser: cb => sb.auth.onAuthStateChange((_ev, session) => setTimeout(() => cb(session ? session.user : null), 0)),
  async google() {
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.href.split("#")[0] } });
    if (error) fail(error);
  },
  async email(e, p) {
    const { error } = await sb.auth.signInWithPassword({ email: e, password: p });
    if (error) fail(error);
  },
  out: () => sb.auth.signOut(),
  dev: u => !!u && u.id === DEV_UID,
  watch(ok, err) {
    const load = async () => {
      const { data, error } = await sb.from("songs").select("*");
      if (error) return err && err(error);
      ok({ docs: data.map(r => ({ id: String(r.n), data: () => r })) });
    };
    load();
    const ch = sb.channel("songs-feed").on("postgres_changes", { event: "*", schema: "public", table: "songs" }, load).subscribe();
    return () => sb.removeChannel(ch);
  },
  async url(path) {
    const { data, error } = await bucket().createSignedUrl(path, 6 * 3600);
    if (error) fail(error);
    return data.signedUrl;
  },
  async add(file, meta) {
    const id = Date.now() + Math.floor(Math.random() * 999);
    const path = id + "/" + file.name.replace(/[^\w.\-]/g, "_");
    const up = await bucket().upload(path, file, { contentType: file.type || "audio/mpeg", upsert: false });
    if (up.error) fail(up.error);
    const ins = await sb.from("songs").insert({ ...meta, n: id, path, ts: Date.now() });
    if (ins.error) { await bucket().remove([path]); fail(ins.error); }
  },
  async remove(t) {
    const del = await sb.from("songs").delete().eq("n", Number(t.doc));
    if (del.error) fail(del.error);
    await bucket().remove([t.path]);
  }
};
window.dispatchEvent(new Event("fb-ready"));
