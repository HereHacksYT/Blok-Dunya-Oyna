const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX = 4;
const AB = 'ABCDEFGHJKMNPRSTUVWXYZ23456789';
const PUBLIC = path.join(__dirname, 'public');
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };

// --- YOUTUBE AYARLARI (Render'dan Çekilir) ---
const KEY = process.env.YT_KEY;       // API Anahtarın
const VIDEO = process.env.YT_VIDEO;   // Canlı Yayın ID'n
const GAME_PASS = process.env.GAME_PASS || 'bedrock2026'; // Oyunun Şifresi

// --- İSTEMCİLER: /events (SSE) ve /live (WebSocket + SSE) ---
const sseClients = new Set();
const liveWss = new WebSocketServer({ noServer: true });
const liveSseClients = new Set();
let lastStatus = { type: 'status', ok: false, text: 'Sohbet kaynağı hazırlanıyor...', say: false };
const sayOpen = () => process.env.SAY === 'on' || (process.env.SAY !== 'off' && !(KEY && VIDEO));

function sseSend(data) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach(c => c.write(payload));

  let liveData = data;
  if (data.type === 'status') {
    liveData = lastStatus = { ...data, say: sayOpen() };
  }
  const liveJson = JSON.stringify(liveData);
  liveSseClients.forEach(c => c.write(`data: ${liveJson}\n\n`));
  liveWss.clients.forEach(w => w.readyState === 1 && w.send(liveJson));
}

// --- YOUTUBE API DÖNGÜSÜ ---
const api = 'https://www.googleapis.com/youtube/v3/';
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data;
}

async function chatLoop() {
  if (!KEY || !VIDEO) {
    console.log('YT_KEY / YT_VIDEO eksik. YouTube bağlantısı yapılmadı.');
    startDemo();
    return;
  }

  console.log('YouTube sohbetine bağlanılıyor...');
  try {
    const v = await getJson(`${api}videos?part=liveStreamingDetails&id=${VIDEO}&key=${KEY}`);
    const chatId = v.items?.[0]?.liveStreamingDetails?.activeLiveChatId;
    if (!chatId) throw new Error('Canlı sohbet yok. Yayın açık mı?');

    console.log('Sohbet bağlandı ✔');
    sseSend({ type: 'status', ok: true, text: 'Sohbet bağlı ✔' });

    let token = '', first = true;
    for (;;) {
      try {
        const j = await getJson(`${api}liveChat/messages?liveChatId=${chatId}&part=snippet,authorDetails&key=${KEY}${token ? '&pageToken=' + token : ''}`);
        token = j.nextPageToken;

        if (!first) {
          for (const m of j.items) {
            const t = m.snippet.displayMessage;
            if (t) sseSend({ user: m.authorDetails.displayName, text: t });
          }
        }
        first = false;
        await wait(Math.max(j.pollingIntervalMillis || 5000, 5000));
      } catch (e) {
        console.log('YT API Hatası:', e.message);
        sseSend({ type: 'status', ok: false, text: 'Sohbet koptu, tekrar deneniyor...' });
        await wait(10000);
      }
    }
  } catch (e) {
    console.log('YT Başlatma Hatası:', e.message);
    sseSend({ type: 'status', ok: false, text: e.message });
    setTimeout(chatLoop, 15000); // 15 sn sonra tekrar dene
  }
}

// Sunucu başlarken YouTube döngüsünü başlat
setTimeout(chatLoop, 2000);

// --- SAHTE İZLEYİCİLER (YouTube yokken oyunu denemek için) ---
const DEMO_USERS = ['Zeynep', 'mert_tv', 'Elif', 'kaan', 'Deniz', 'Ece', 'baran', 'Selin', 'Oğuz', 'Yusuf'];
const DEMO_TEXTS = [
  'griff', 'griff gelsin', 'pierce', 'pierce lütfen', 'colt', 'colt!', 'spike', 'spike atın şuna', 'edgar', 'edgar hadi',
  'duvar', 'duvar!', 'alkış', 'korna', 'davul', 'şimşek', 'konfeti', 'toz',
  'griff colt', 'selam', 'gg', 'çok zor bu 😂', 'kaçamıyor artık',
];
const pick = (list) => list[Math.random() * list.length | 0];

function startDemo() {
  if (process.env.DEMO_CHAT === 'off') {
    console.log('Sahte izleyiciler kapalı. Mesajlar oyundaki kutudan ya da /say ile gelir.');
    sseSend({ type: 'status', ok: true, text: 'YouTube yok. Mesajı oyundaki kutuya yaz.' });
    return;
  }
  console.log('Deneme sohbeti açık: sahte izleyiciler yazıyor.');
  sseSend({ type: 'status', ok: true, text: 'Deneme sohbeti: sahte izleyiciler yazıyor' });
  const next = () => setTimeout(() => { sseSend({ user: pick(DEMO_USERS), text: pick(DEMO_TEXTS) }); next(); }, 3000 + Math.random() * 5000);
  setTimeout(next, 5000);
}

// --- ELLE MESAJ: YouTube olmadan sohbet yazmak ---
const lastSay = new Map();
setInterval(() => { const old = Date.now() - 60000; lastSay.forEach((t, ip) => t < old && lastSay.delete(ip)); }, 60000).unref();

function say(user, text, ip) {
  if (!sayOpen()) return { code: 403, text: 'Elle mesaj kapalı (SAY=on ile açılır)' };
  text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  user = String(user || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 24) || 'Oyuncu';
  if (!text) return { code: 400, text: 'Mesaj boş' };
  if (Date.now() - (lastSay.get(ip) || 0) < 700) return { code: 429, text: 'Çok hızlı yazıyorsun, biraz bekle' };
  lastSay.set(ip, Date.now());
  sseSend({ user, text });
  return null;
}

// --- HELLO NEIGHBOR: 3D MODELLER (GitHub Releases -> aynı adres) ---
const HN_GLB_BASE = process.env.HN_GLB_BASE || 'https://github.com/HereHacksYT/Blok-Dunya-Oyna/releases/download/Update4/';
const HN_GLB_NAMES = new Set(['house_hello_neighbor_act1.glb', 'hello_neighbor_mr._peterson_hn_release.glb']);

// --- RETROPOLIS 3D MODELLER (GitHub Releases -> aynı adres) ---
const GLB_BASE = process.env.GLB_BASE || 'https://github.com/HereHacksYT/Blok-Dunya-Oyna/releases/download/Update5/';
const GLB_NAMES = {
  'retropolis_brawl_stars.glb': 'retropolis_brawl_stars.glb',
  'griff.glb': 'griff_brawl_stars.glb',
  'pierce.glb': 'pierce_brawl_stars_3d_model.glb',
  'colt.glb': 'old_coltgunslinger_geo_brawl_stars.glb',
  'spike.glb': 'spike_t-pose_brawl_stars.glb',
  'edgar.glb': 'edgar.glb',
};

const glbCache = new Map(), glbBusy = new Map();
function glbLoad(name, remoteUrl) {
  if (glbCache.has(name)) return Promise.resolve(glbCache.get(name));
  if (!glbBusy.has(name)) {
    glbBusy.set(name, fetch(remoteUrl, { redirect: 'follow', signal: AbortSignal.timeout(120000) })
      .then(r => { if (!r.ok) throw new Error('GitHub ' + r.status); return r.arrayBuffer(); })
      .then(ab => {
        const b = Buffer.from(ab);
        if (b.length < 1024 || b.readUInt32LE(0) !== 0x46546C67) throw new Error('GLB değil');
        glbCache.set(name, b); console.log('GLB hazır:', name, (b.length / 1048576).toFixed(1) + ' MB'); return b;
      })
      .finally(() => glbBusy.delete(name)));
  }
  return glbBusy.get(name);
}

setTimeout(() => {
  HN_GLB_NAMES.forEach(n => glbLoad(n, HN_GLB_BASE + n).catch(e => console.log('GLB ön yükleme hatası:', n, e.message)));
  Object.keys(GLB_NAMES).forEach(n => !fs.existsSync(path.join(PUBLIC, 'models', n)) && glbLoad(n, GLB_BASE + GLB_NAMES[n]).catch(e => console.log('GLB ön yükleme hatası:', n, e.message)));
}, 3000);

// --- BLOK DÜNYA ONLINE (WebSocket) ---
const wss = new WebSocketServer({ noServer: true }), rooms = new Map();
let nid = 1;
const newCode = () => { let c; do c = Array.from({ length: 4 }, () => AB[Math.random() * AB.length | 0]).join(''); while (rooms.has(c)); return c; };
const send = (w, o) => w.readyState === 1 && w.send(JSON.stringify(o));
const list = r => [...r.p.values()].map(p => ({ id: p.id, n: p.n, s: p.s, h: p.id === r.host }));
const all = (r, o, except) => r.p.forEach(p => p.w !== except && send(p.w, o));
const skin = s => (s === 'steve' ? 'steve' : 'bear');

wss.on('connection', w => {
  let me = null, room = null;
  w.alive = true; w.on('pong', () => (w.alive = true));
  const leave = () => { if (!room) return; const r = room; room = null; r.p.delete(me.id); if (!r.p.size) return rooms.delete(r.c); if (r.host === me.id) r.host = r.p.keys().next().value; all(r, { t: 'left', id: me.id }); all(r, { t: 'players', l: list(r) }); };
  w.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; }
    if (m.t === 'create' || m.t === 'join') {
      if (room) return; let r;
      if (m.t === 'create') { r = { c: newCode(), host: 0, p: new Map(), go: false }; rooms.set(r.c, r); }
      else { r = rooms.get(String(m.c || '').toUpperCase().trim()); if (!r) return send(w, { t: 'err', m: 'Böyle bir oda yok' }); if (r.go) return send(w, { t: 'err', m: 'Oyun zaten başladı' }); if (r.p.size >= MAX) return send(w, { t: 'err', m: 'Oda dolu' }); }
      const n = String(m.n || '').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 12) || 'Oyuncu';
      me = { id: nid++, n, s: skin(m.s), w }; if (!r.host) r.host = me.id; r.p.set(me.id, me); room = r; send(w, { t: 'joined', id: me.id, c: r.c, l: list(r) }); all(r, { t: 'players', l: list(r) }, w); return;
    }
    if (!room) return;
    if (m.t === 'skin') { me.s = skin(m.s); all(room, { t: 'players', l: list(room) }); }
    else if (m.t === 'start') { if (room.host === me.id && !room.go) { room.go = true; all(room, { t: 'start', l: list(room) }); } }
    else if (m.t === 'pos') all(room, { t: 'pos', id: me.id, x: +m.x || 0, y: +m.y || 0, z: +m.z || 0, a: +m.a || 0 }, w);
    else if (m.t === 'blk' && Array.isArray(m.l)) all(room, { t: 'blk', l: m.l.slice(0, 3000) }, w);
  });
  w.on('close', leave); w.on('error', leave);
});

// --- RETROPOLIS CANLI SOHBET WEBSOCKET: /live ---
liveWss.on('connection', (ws, req) => {
  const ip = clientIp(req);
  ws.alive = true; ws.on('pong', () => (ws.alive = true));
  ws.send(JSON.stringify(lastStatus));
  ws.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; }
    if (m && m.type === 'say') { const err = say(m.user, m.text, ip); if (err) ws.send(JSON.stringify({ type: 'error', text: err.text })); }
  });
  ws.on('error', () => {});
});

// --- WEB SUNUCUSU (Statik Dosyalar, Şifre Koruması ve Canlı Akış) ---
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };
const text = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...CORS }); res.end(body); };
const clientIp = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;

function sendFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return text(res, 404, '404');
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': type === 'model/gltf-binary' ? 'public, max-age=3600' : 'no-cache', ...CORS });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
}

const srv = http.createServer((req, res) => {
  let u;
  try { u = new URL(req.url, 'http://localhost'); } catch { return text(res, 400, 'Hatalı adres'); }
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

  // 1. Sağlık kontrolü
  if (u.pathname === '/saglik' || u.pathname === '/health') return text(res, 200, 'ok');

  // 2. Bedrock Kutu Şifre Koruması
  if (u.pathname === '/bedrock-kutu.html') {
    const cookies = req.headers.cookie || '';
    if (!cookies.includes('auth=ok')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`
        <body style="background:#0b1220;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
          <div style="text-align:center;">
            <h2>🔒 Bu oyun özeldir.</h2>
            <p>Lütfen yayıncı şifresini girin:</p>
            <input type="password" id="p" style="padding:10px;border-radius:5px;border:none;">
            <button onclick="fetch('/auth', {method:'POST', body:document.getElementById('p').value}).then(r=>{if(r.ok)location.reload();else alert('Hatalı Şifre!')})" style="padding:10px;border-radius:5px;border:none;cursor:pointer;">Giriş</button>
          </div>
        </body>
      `);
    }
  }

  // 3. Şifre Kontrol Rotası
  if (req.method === 'POST' && u.pathname === '/auth') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      if (body === GAME_PASS) {
        res.writeHead(200, { 'Set-Cookie': 'auth=ok; HttpOnly; Path=/' });
        res.end('OK');
      } else {
        res.writeHead(401); res.end('Hatalı');
      }
    });
    return;
  }

  // 4. SSE (Sunucudan Oyuna Veri Akışı)
  if (u.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(': ok\n\n'); sseClients.add(res); req.on('close', () => sseClients.delete(res)); return;
  }

  // 5. Retropolis /live (SSE ve durum özeti)
  if (u.pathname === '/live') {
    if (!String(req.headers.accept).includes('text/event-stream') && !u.searchParams.has('sse')) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', ...CORS });
      return res.end(JSON.stringify({ ok: true, istemci: wss.clients.size + liveWss.clients.size + sseClients.size + liveSseClients.size, durum: lastStatus }));
    }
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no', ...CORS });
    res.write(`retry: 3000\ndata: ${JSON.stringify(lastStatus)}\n\n`);
    liveSseClients.add(res); req.on('close', () => liveSseClients.delete(res)); return;
  }

  // 6. Elle mesaj (/say)
  if (u.pathname === '/say') {
    const done = (m) => { const err = say(m.user, m.text, clientIp(req)); err ? text(res, err.code, err.text) : text(res, 200, 'Gönderildi'); };
    if (req.method !== 'POST') return done({ user: u.searchParams.get('user'), text: u.searchParams.get('text') });
    let body = '';
    req.on('data', c => { body += c; if (body.length > 2048) req.destroy(); });
    req.on('end', () => { try { done(JSON.parse(body)); } catch { text(res, 400, 'JSON bekleniyor: {"user":"Ali","text":"griff"}'); } });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return text(res, 405, '405');
  let rel;
  try { rel = decodeURIComponent(u.pathname); } catch { return text(res, 400, 'Hatalı adres'); }
  if (rel.includes('\0') || rel.split('/').some(p => p.startsWith('.'))) return text(res, 403, '403');

  // 7. /public altındaki dosyalar ve Retropolis modelleri
  const publicFile = path.join(PUBLIC, rel === '/' ? 'index.html' : rel);
  if (publicFile.startsWith(PUBLIC + path.sep) && fs.existsSync(publicFile)) {
    return sendFile(req, res, publicFile);
  }

  const glb = path.basename(rel);
  if (rel === '/models/' + glb && Object.hasOwn(GLB_NAMES, glb)) {
    return glbLoad(glb, GLB_BASE + GLB_NAMES[glb]).then(buf => {
      res.writeHead(200, { 'Content-Type': 'model/gltf-binary', 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=3600', ...CORS });
      res.end(req.method === 'HEAD' ? undefined : buf);
    }).catch(e => { console.log('GLB hatası:', glb, e.message); text(res, 502, "Model GitHub'dan alınamadı"); });
  }

  // 8. Proje kök dizinindeki statik dosyalar ve Hello Neighbor modelleri
  const rootFile = path.join(__dirname, rel === '/' ? 'index.html' : rel);
  if (rootFile !== __dirname && !rootFile.startsWith(__dirname + path.sep)) return text(res, 403, '403');

  if (HN_GLB_NAMES.has(glb) && (rel === '/' + glb || rel === '/models/' + glb) && !fs.existsSync(rootFile)) {
    return glbLoad(glb, HN_GLB_BASE + glb).then(buf => {
      res.writeHead(200, { 'Content-Type': 'model/gltf-binary', 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=86400', ...CORS });
      res.end(req.method === 'HEAD' ? undefined : buf);
    }).catch(e => { console.log('GLB hatası:', glb, e.message); text(res, 502, "Model GitHub'dan alınamadı"); });
  }

  sendFile(req, res, rootFile);
});

// WebSocket yükseltme: /live -> Retropolis canlı sohbet, diğerleri -> Blok Dünya Online
srv.on('upgrade', (req, socket, head) => {
  let pathname = '/';
  try { pathname = new URL(req.url, 'http://localhost').pathname; } catch { return socket.destroy(); }
  if (pathname === '/live') {
    liveWss.handleUpgrade(req, socket, head, ws => liveWss.emit('connection', ws, req));
  } else {
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
  }
});

setInterval(() => {
  wss.clients.forEach(w => { if (!w.alive) return w.terminate(); w.alive = false; w.ping(); });
  liveWss.clients.forEach(w => { if (!w.alive) return w.terminate(); w.alive = false; w.ping(); });
  liveSseClients.forEach(c => c.write(': ping\n\n'));
}, 15000);

process.on('unhandledRejection', e => console.log('Beklenmeyen hata:', (e && e.message) || e));
process.on('SIGTERM', () => {
  console.log('Kapanıyor...');
  srv.close();
  wss.clients.forEach(w => w.close());
  liveWss.clients.forEach(w => w.close());
  sseClients.forEach(c => c.end());
  liveSseClients.forEach(c => c.end());
  setTimeout(() => process.exit(0), 2000).unref();
});

srv.listen(PORT, () => {
  console.log('Sunucu Hazır → Port: ' + PORT);
  const lan = Object.values(os.networkInterfaces()).flat().filter(i => i && (i.family === 'IPv4' || i.family === 4) && !i.internal).map(i => `http://${i.address}:${PORT}`);
  if (lan.length) console.log('Tablet/telefon için: ' + lan.join('  '));
});
