// CAI share server លើ Cloudflare Workers៖ កូដ server ដដែល + Durable Object មួយសម្រាប់ទិន្នន័យ
import { DurableObject } from "cloudflare:workers";
import { handleAsNodeRequest } from "cloudflare:node";
import { makeServer } from "../src/share-server.mjs";

const PORT = 5181;
const PART = 400000; // ជួរ SQLite មួយមានកម្រិត 2 MB

export class Share extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec("CREATE TABLE IF NOT EXISTS db (i INTEGER PRIMARY KEY, t TEXT NOT NULL)");
    const store = {
      load: () => sql.exec("SELECT t FROM db ORDER BY i").toArray().map((r) => r.t).join(""),
      save: (text) => ctx.storage.transactionSync(() => {
        sql.exec("DELETE FROM db");
        for (let i = 0; i * PART < text.length; i++) sql.exec("INSERT INTO db (i, t) VALUES (?, ?)", i, text.slice(i * PART, (i + 1) * PART));
      }),
    };
    const app = makeServer({ store });
    app.server.listen(PORT);
    this.flush = app.flush;
    this.sweep = app.sweep;
    this.swept = 0;
  }

  async fetch(request) {
    if (Date.now() - this.swept > 10 * 60e3) { this.swept = Date.now(); this.sweep(); }
    const res = await handleAsNodeRequest(PORT, request);
    this.flush();
    return res;
  }
}

export default {
  fetch: (request, env) => env.SHARE.get(env.SHARE.idFromName("main")).fetch(request),
};
