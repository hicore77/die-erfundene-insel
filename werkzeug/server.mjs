// Kleiner Webserver zum Ausprobieren: npm start, dann http://localhost:8080
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typ = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
export function starte(port = 8080) {
  return new Promise((ok) => { const s = http.createServer((a, r) => {
    let p; try { p = path.join(wurzel, decodeURIComponent(new URL(a.url, 'http://x').pathname)); } catch { r.writeHead(400); return r.end(); }
    if (p.endsWith(path.sep)) p += 'index.html';
    if (p !== wurzel && !p.startsWith(wurzel + path.sep)) { r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end('nicht gefunden'); } r.writeHead(200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
  }); s.listen(port, '127.0.0.1', () => ok(s)); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await starte(+process.env.PORT || 8080); console.log('http://localhost:' + s.address().port); }
