// NHK番組表APIから番組表を取得して data/nhk/ に保存する(GitHub Actionsから実行)
import fs from 'node:fs/promises';
const KEY = process.env.NHK_API_KEY;
if (!KEY) { console.error('NHK_API_KEY がありません'); process.exit(1); }
const AREAS = ['130','110','120','140','100','090','080','010','040','230','270','340','400'];
const SERVICES = ['g1','e1'];
const jst = (d) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
const days = []; for (let i = -1; i <= 7; i++) days.push(jst(new Date(Date.now() + i * 86400e3)));
let ok = 0, ng = 0, firstErr = '';
for (const a of AREAS) for (const s of SERVICES) for (const d of days) {
  const url = `https://api.nhk.or.jp/v2/pg/list/${a}/${s}/${d}.json?key=${KEY}`;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const dir = `data/nhk/${a}/${s}`;
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(`${dir}/${d}.json`, JSON.stringify(j));
    ok++;
  } catch (e) { ng++; if (!firstErr) firstErr = `${a}/${s}/${d}: ${e.message}`; }
  await new Promise(r => setTimeout(r, 150));
}
await fs.writeFile('data/nhk/updated.json', JSON.stringify({ at: new Date().toISOString(), ok, ng, firstErr }));
console.log({ ok, ng, firstErr });
if (ok === 0) process.exit(1);
