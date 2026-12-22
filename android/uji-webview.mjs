// Mengawal WebView aplikasi melalui DevTools untuk memastikan permainan berjalan dalam Android
import { execSync } from 'node:child_process';
const K = process.argv[2], t = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(x => x.type === 'page');
const w = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => w.addEventListener('open', r));
let n = 0; const j = new Map(); w.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id) j.get(m.id)?.(m); });
const js = async x => { const id = ++n; const p = new Promise(r => j.set(id, r)); w.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); const m = await p; return m.result?.exceptionDetails ? 'RALAT ' + JSON.stringify(m.result.exceptionDetails).slice(0, 300) : m.result?.result?.value; };
const rehat = s => new Promise(r => setTimeout(r, s * 1000)), gambar = f => execSync(`adb exec-out screencap -p > "${K}/${f}.png"`);
console.log('url', await js('location.href'), 'versi', await js('navigator.userAgent'));
console.log('suara', await js('window.Suara.ada()'), 'gambar', await js('Object.keys(GAMBAR).length'), 'fon', await js("document.fonts.check('20px WakNan')"));
console.log('saiz', await js('JSON.stringify([innerWidth,innerHeight,document.documentElement.scrollWidth])'));
await js("document.getElementById('nama').value='Aina';document.getElementById('mula').click()"); await rehat(2); gambar('e2');
console.log('storan', await js("!!localStorage.getItem('sambung-suku-kata')"));
await js("document.getElementById('lawan').click();document.getElementById('lcipta').click()"); await rehat(5);
console.log('kod bilik', await js("[...document.querySelectorAll('.kodb b')].map(b=>b.textContent).join('')||document.getElementById('lr')?.textContent")); gambar('e3');
await js("document.getElementById('lwb').click();document.getElementById('lwb').click()"); await rehat(1);
await js("document.getElementById('xplay').click()"); await rehat(2);
console.log('tahap', await js("document.getElementById('xn').textContent")); w.close(); process.exit(0);
