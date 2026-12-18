// Minimal zero-dependency static file server for local preview.
// Usage: node scripts/serve.mjs [port]   (default port 3000, or $PORT)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.argv[2] || process.env.PORT || 3000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
};

const server = createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (pathname === "/" || pathname === "/terms") pathname = "/index.html";

    const file = normalize(join(root, pathname));
    if (!file.startsWith(root + sep)) throw Object.assign(new Error("Forbidden"), { code: "EACCES" });
    if (!(await stat(file)).isFile()) throw Object.assign(new Error("Not found"), { code: "ENOENT" });

    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch (err) {
    const status = err.code === "EACCES" ? 403 : 404;
    res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(status === 403 ? "Forbidden" : "Not found");
  }
});

server.listen(port, () => {
  console.log(`NSU Bus Notify Terms running at http://localhost:${port}`);
});
