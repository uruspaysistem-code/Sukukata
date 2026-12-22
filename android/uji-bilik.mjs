// Dua pemain melawan melalui server sebenar
const H = 'wss://sukukata.ktlabs.my/api/bilik/', kod = String(10000 + Math.floor(Math.random() * 90000));
const buka = u => new Promise((ok, no) => { const w = new WebSocket(u), m = []; w.addEventListener('message', e => { m.push(JSON.parse(e.data)); if (m.length === 1) ok({ w, m }); }); w.addEventListener('error', () => no(new Error('gagal sambung'))); });
const tunggu = async f => { for (let i = 0; i < 100; i++) { if (f()) return; await new Promise(r => setTimeout(r, 100)); } throw new Error('lewat'); };
const a = await buka(H + kod + '?cipta=1&kem=0'), b = await buka(H + kod + '?masuk=1');
await tunggu(() => a.m.at(-1).p?.length === 2);
a.w.send(JSON.stringify({ t: 'mula', kata: ['bola', 'topi'] }));
await tunggu(() => b.m.at(-1).b?.st === 'main');
for (const i of [1, 2]) { b.w.send(JSON.stringify({ t: 'maju', i, d: 4000, pus: 1 })); await tunggu(() => a.m.at(-1).p.some(p => p.i === i)); }
console.log('LULUS', JSON.stringify(a.m.at(-1).p));
a.w.close(); await tunggu(() => b.m.at(-1).b.st === 'tutup'); console.log('LULUS bilik ditutup'); b.w.close(); process.exit(0);
