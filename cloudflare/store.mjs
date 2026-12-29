// មួយកំណត់ត្រា = មួយជួរ៖ សរសេរតែកំណត់ត្រាដែលប្ដូរ មិនសរសេរ database ទាំងមូលឡើងវិញ
const PART = 400000; // ជួរ SQLite មួយមានកម្រិត 2 MB

export function rowStore(sql, transaction) {
  sql.exec("CREATE TABLE IF NOT EXISTS rec (c TEXT, k TEXT, p INTEGER, t TEXT NOT NULL, PRIMARY KEY (c, k, p))");
  const id = (c, k) => JSON.stringify([c, k]);
  let saved = new Map();
  const read = () => {
    saved = new Map();
    for (const r of sql.exec("SELECT c, k, t FROM rec ORDER BY c, k, p").toArray()) saved.set(id(r.c, r.k), (saved.get(id(r.c, r.k)) || "") + r.t);
    return saved;
  };
  return {
    load() {
      const db = {};
      for (const [key, t] of read()) { const [c, k] = JSON.parse(key); (db[c] ||= {})[k] = JSON.parse(t); }
      return saved.size ? JSON.stringify(db) : "";
    },
    save(text) {
      const next = new Map();
      for (const [c, rows] of Object.entries(JSON.parse(text))) for (const [k, v] of Object.entries(rows)) next.set(id(c, k), JSON.stringify(v));
      transaction(() => {
        for (const key of saved.keys()) if (!next.has(key)) sql.exec("DELETE FROM rec WHERE c = ? AND k = ?", ...JSON.parse(key));
        for (const [key, t] of next) {
          if (saved.get(key) === t) continue;
          const [c, k] = JSON.parse(key);
          sql.exec("DELETE FROM rec WHERE c = ? AND k = ?", c, k);
          for (let i = 0; i * PART < t.length; i++) sql.exec("INSERT INTO rec (c, k, p, t) VALUES (?, ?, ?, ?)", c, k, i, t.slice(i * PART, (i + 1) * PART));
        }
      });
      saved = next; // ប្ដូរតែពេល transaction ជោគជ័យ
    },
    counts() {
      const out = {};
      for (const key of read().keys()) { const [c] = JSON.parse(key); out[c] = (out[c] || 0) + 1; }
      return out;
    },
  };
}
