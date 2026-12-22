const gunu = (t = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(t);
const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python|java\/|go-http|facebookexternalhit|whatsapp|telegram|discord|slack|embed/i;
async function say(request, env) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua) || /prefetch|prerender/i.test(request.headers.get('sec-purpose') || '')) return;
  const gun = gunu(), ip = request.headers.get('cf-connecting-ip') || '';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + '|' + ua + '|' + gun));
  const h = [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
  await env.DB.prepare('INSERT OR IGNORE INTO ziyaret (gun, h) VALUES (?, ?)').bind(gun, h).run();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM ziyaret WHERE gun < ?').bind(gunu(new Date(Date.now() - 90 * 864e5))).run();
}
const BEACON = "<script>(function(){var s=0;function g(){if(s||document.visibilityState!=='visible')return;s=1;setTimeout(function(){navigator.sendBeacon('/s')},1500)}document.addEventListener('visibilitychange',g);addEventListener('load',g)})()</script>";
async function sayac(env) {
  const gunler = [];
  for (let i = 6; i >= 0; i--) gunler.push(gunu(new Date(Date.now() - i * 864e5)));
  const { results } = await env.DB.prepare('SELECT gun, COUNT(*) AS n FROM ziyaret WHERE gun >= ? GROUP BY gun').bind(gunler[0]).all();
  const m = Object.fromEntries(results.map(r => [r.gun, r.n]));
  const g = gunler.map(gun => ({ gun, n: m[gun] || 0 }));
  return new Response(JSON.stringify({ bugun: g[6].n, gunler: g, saat: Date.now() }), { headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=60' } });
}
// Sayfa ve sahne dosyaları KV'de: yeryuzu/<sürüm>/<ad>. Yeni sürümde yalnızca SURUM değişir.
const SURUM = '527c576a';
const TUR = { js: 'application/javascript; charset=utf-8', png: 'image/png', webp: 'image/webp', bin: 'application/octet-stream' };
const SITE = { '/logo.png': 'image/png', '/favicon.ico': 'image/x-icon', '/apple-touch-icon.png': 'image/png' };
let sayfa = null;
// Yaklaşık konum (1 dereceye yuvarlanır, kaydedilmez): gün doğumu ve batımı ziyaretçinin yerine göre hesaplansın diye.
function konum(cf) {
  const a = parseFloat(cf && cf.latitude), b = parseFloat(cf && cf.longitude);
  return isFinite(a) && isFinite(b) ? '<script>window.__konum=[' + Math.round(a) + ',' + Math.round(b) + ']</script>' : '';
}
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === 'www.gokhanatamer.com') { url.hostname = 'gokhanatamer.com'; return Response.redirect(url.toString(), 301); }
    const p = url.pathname.replace(/\/+$/, '') || '/';
    if (p === '/sayac.json') return sayac(env);
    if (p === '/s') { if (request.method === 'POST') ctx.waitUntil(say(request, env).catch(() => {})); return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } }); }
    const m = p.match(/^\/s\/([0-9a-f]{8})\/([\w-]+\.(js|png|webp|bin))$/);
    if (m) {
      const b = await env.DOSYA.get('yeryuzu/' + m[1] + '/' + m[2], { type: 'stream', cacheTtl: 86400 });
      return b ? new Response(b, { headers: { 'content-type': TUR[m[3]], 'cache-control': 'public, max-age=31536000, immutable' } }) : new Response('', { status: 404, headers: { 'cache-control': 'no-store' } });
    }
    if (SITE[p]) { const b = await env.DOSYA.get('site' + p, 'arrayBuffer'); if (b) return new Response(b, { headers: { 'content-type': SITE[p], 'cache-control': 'public, max-age=86400' } }); }
    if (p !== '/' && p !== '/index.html' && p !== '/index') return Response.redirect(url.origin + '/', 302);
    if (!sayfa) sayfa = await env.DOSYA.get('yeryuzu/' + SURUM + '/index.html', { type: 'text', cacheTtl: 86400 });
    if (!sayfa) return new Response('', { status: 503, headers: { 'retry-after': '30' } });
    return new Response(sayfa.replace('<!--KONUM-->', konum(request.cf)).replace('</body>', BEACON + '</body>'), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, max-age=300' } });
  }
};
