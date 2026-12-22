// Suku Kata Ria: halaman permainan + bilik lawan dalam talian.
// Setiap kod bilik ialah satu Durable Object. Tiada data murid disimpan kekal; bilik dipadam selepas 2 jam atau apabila kosong.
import { DurableObject } from 'cloudflare:workers';
const MAKS = 6, HAIWAN = ['kucing', 'arnab', 'gajah', 'harimau', 'tapir', 'monyet'];

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/api\/bilik\/(\d{5})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Perlukan WebSocket', { status: 426 });
      return env.BILIK.get(env.BILIK.idFromName(m[1])).fetch(req);
    }
    if (u.pathname.startsWith('/api/')) return new Response('Tidak dijumpai', { status: 404 });
    return env.ASSETS.fetch(req);
  }
};

export class Bilik extends DurableObject {
  async fetch(req) {
    const u = new URL(req.url), kod = u.pathname.slice(-5), [klien, pel] = Object.values(new WebSocketPair());
    let b = await this.ctx.storage.get('b');
    const cipta = u.searchParams.has('cipta'), ada = this.ctx.getWebSockets();
    const tolak = r => { pel.accept(); pel.send(JSON.stringify({ ralat: r })); pel.close(1000, r); return new Response(null, { status: 101, webSocket: klien }); };
    if (cipta && b && ada.length) return tolak('wujud');
    if (!cipta && (!b || !ada.length)) return tolak('tiada');
    if (!cipta && ada.length >= MAKS) return tolak('penuh');
    if (!cipta && b.st === 'main' && Date.now() - b.t < 90000) return tolak('main');
    if (cipta) {
      const kem = Number(u.searchParams.get('kem'));
      b = { kem: Number.isInteger(kem) && kem >= 0 && kem < 40 ? kem : 0, kata: [], st: 'tunggu', pus: 0, t: Date.now(), kod };
      await this.ctx.storage.put('b', b);
      await this.ctx.storage.setAlarm(Date.now() + 7200000);
    }
    // Tiada nama diterima atau disimpan: setiap pemain diberi haiwan yang belum dipakai
    const guna = ada.map(w => w.deserializeAttachment()?.h), h = HAIWAN.find(x => !guna.includes(x)) || HAIWAN[0];
    this.ctx.acceptWebSocket(pel);
    pel.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), h, i: 0, d: 0, pus: 0, hos: cipta, t: Date.now() });
    this.siar(b);
    return new Response(null, { status: 101, webSocket: klien });
  }
  siar(b, tanpa) {
    const s = this.ctx.getWebSockets().filter(w => w !== tanpa && w.readyState === 1), p = s.map(w => w.deserializeAttachment()).sort((x, y) => x.t - y.t);
    for (const w of s) try { w.send(JSON.stringify({ kod: b.kod, b, p, aku: w.deserializeAttachment().id })); } catch {}
  }
  async webSocketMessage(w, teks) {
    if (typeof teks !== 'string' || teks.length > 600) return;
    let m; try { m = JSON.parse(teks); } catch { return; }
    const b = await this.ctx.storage.get('b'), p = w.deserializeAttachment();
    if (!b || !p) return;
    if (m.t === 'mula' && p.hos) {
      const kata = (Array.isArray(m.kata) ? m.kata : []).filter(x => typeof x === 'string' && /^[a-z]{2,14}$/.test(x)).slice(0, 8);
      if (!kata.length) return;
      Object.assign(b, { kata, st: 'main', pus: b.pus + 1, t: Date.now() });
      await this.ctx.storage.put('b', b);
      return this.siar(b);
    }
    // Kemajuan hanya boleh naik satu perkataan pada satu masa
    if (m.t === 'maju' && b.st === 'main' && m.pus === b.pus) {
      const kini = p.pus === b.pus ? p.i : 0;
      if (m.i !== kini + 1 || m.i > b.kata.length) return;
      p.i = m.i; p.pus = b.pus; p.d = m.i === b.kata.length ? Math.max(1000, Math.min(3600000, Number(m.d) || 3600000)) : 0;
      w.serializeAttachment(p);
      this.siar(b);
    }
  }
  async webSocketClose(w) {
    const b = await this.ctx.storage.get('b'), p = w.deserializeAttachment();
    try { w.close(); } catch {}
    if (!b) return;
    const baki = this.ctx.getWebSockets().filter(x => x !== w);
    if (p?.hos) { b.st = 'tutup'; this.siar(b, w); }
    if (p?.hos || !baki.length) { await this.ctx.storage.deleteAll(); return; }
    this.siar(b, w);
  }
  webSocketError(w) { return this.webSocketClose(w); }
  async alarm() { for (const w of this.ctx.getWebSockets()) try { w.close(1000, 'tamat'); } catch {} await this.ctx.storage.deleteAll(); }
}
