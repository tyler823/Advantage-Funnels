// Minimal static server that understands clean URLs (/talk -> talk/index.html) and the 404 page.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(process.argv[2] || 'dist');
const port = Number(process.argv[3] || process.env.PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.mp4': 'video/mp4' };
export function serve(d = dir, p = port) {
  const s = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); let f = path.join(d, decodeURIComponent(u.pathname));
    if (!f.startsWith(d)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': types['.html'] }); const nf = path.join(d, '404.html'); return res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
  });
  return new Promise((r) => s.listen(p, () => r(s)));
}
if (import.meta.url === `file://${process.argv[1]}`) { await serve(); console.log(`Serving ${dir} at http://localhost:${port}`); }
