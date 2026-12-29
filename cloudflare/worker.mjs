// CAI share server លើ Cloudflare Workers៖ កូដ server ដដែល + Durable Object មួយ
import { DurableObject } from "cloudflare:workers";
import { handleAsNodeRequest } from "cloudflare:node";
import { timingSafeEqual, createHash } from "node:crypto";
import { makeServer } from "../src/share-server.mjs";
import { rowStore } from "./store.mjs";

const PORT = 5181;
const EVERY = 10 * 60e3;
const hash = (s) => createHash("sha256").update(String(s)).digest();
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export class Share extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = rowStore(ctx.storage.sql, (fn) => ctx.storage.transactionSync(fn));
    this.app = null;
    this.ready = null;
  }

  start() {
    if (!this.app) {
      const store = this.store, app = makeServer({ store });
      // រង់ចាំ server ចុះឈ្មោះរួច មុនបញ្ជូនសំណើទី១ (មិនឱ្យរង់ចាំលើស ១ វិនាទី)
      this.ready = new Promise((ok) => { app.server.listen(PORT, ok); setTimeout(ok, 1000); });
      this.app = app;
    }
    return this.app;
  }

  // ផ្ទេរទិន្នន័យចាស់៖ ត្រូវមាន IMPORT_KEY; បើ database មិនទទេ ត្រូវស្នើជំនួសដោយច្បាស់
  async importData(request) {
    const want = this.env.IMPORT_KEY;
    if (!want || !timingSafeEqual(hash(request.headers.get("x-import-key") || ""), hash(want))) return json({ error: "not_found" }, 404);
    const used = Object.keys(this.store.counts()).length; // អានជួរចាស់ ដើម្បីឱ្យ save() លុបបានត្រឹមត្រូវ
    if (used && request.headers.get("x-import-replace") !== "yes") return json({ error: "not_empty" }, 409);
    let data;
    try { data = await request.json(); } catch { return json({ error: "bad_body" }, 400); }
    if (!data || typeof data !== "object" || Array.isArray(data) || Object.values(data).some((v) => !v || typeof v !== "object" || Array.isArray(v))) return json({ error: "bad_body" }, 400);
    this.store.save(JSON.stringify(data));
    if (this.app) { this.app.server.close(); this.app = null; } // ផ្ទុកទិន្នន័យថ្មីនៅសំណើបន្ទាប់
    return json({ counts: this.store.counts() });
  }

  async fetch(request) {
    try {
      if (request.method === "POST" && new URL(request.url).pathname === "/admin/import") return await this.importData(request);
      const app = this.start();
      await this.ready;
      if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + EVERY);
      const spare = request.clone();
      let res;
      try { res = await handleAsNodeRequest(PORT, request); }
      catch (e) { console.error("[CAI] retrying:", e?.message || e); await new Promise((ok) => setTimeout(ok, 200)); res = await handleAsNodeRequest(PORT, spare); }
      app.flush();
      return res;
    } catch (e) {
      console.error("[CAI] request failed:", e?.message || e);
      const res = json({ error: "unavailable" }, 503), o = request.headers.get("origin");
      // ដាក់ CORS ដើម្បីឱ្យទំព័រអានកំហុសបាន មិនមែនឃើញត្រឹម "Failed to fetch"
      if (o && String(this.env.CAI_CORS_ORIGINS || "").split(/[\s,]+/).includes(o)) { res.headers.set("Access-Control-Allow-Origin", o); res.headers.set("Vary", "Origin"); }
      return res;
    }
  }

  // ការងារផ្ទៃខាងក្រោយ៖ បញ្ចប់ការចែករំលែកដែលផុតកំណត់
  async alarm() {
    try { const app = this.start(); app.sweep(); app.flush(); }
    catch (e) { console.error("[CAI] sweep failed:", e?.message || e); }
    finally { await this.ctx.storage.setAlarm(Date.now() + EVERY); }
  }
}

export default {
  fetch: (request, env) => env.SHARE.get(env.SHARE.idFromName("main")).fetch(request),
};
