import { defineConfig } from "vite";
import { createReadStream, statSync } from "node:fs";
import { extname, isAbsolute, relative, resolve } from "node:path";
import uni from "@dcloudio/vite-plugin-uni";

const DEV_MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
};

function resolveSafeFile(baseDir: string, relPath: string): string | null {
  const file = resolve(baseDir, "." + relPath);
  const rel = relative(baseDir, file);
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) return null;
  try {
    return statSync(file).isFile() ? file : null;
  } catch {
    return null;
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [{ name: "h5-public-static", configureServer(server) {
    const publicRoot = resolve(__dirname, "public");
    const pdfRoot = resolve(__dirname, "node_modules", "pdfjs-dist");
    server.middlewares.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      let pathname = "";
      try {
        pathname = decodeURIComponent((req.url || "").split("?")[0]);
      } catch {
        return next();
      }
      if (!pathname || pathname === "/" || pathname === "/index.html") return next();
      let file: string | null = null;
      if (pathname.startsWith("/pdf-preview/")) {
        file = resolveSafeFile(pdfRoot, pathname.slice("/pdf-preview".length));
      } else {
        file = resolveSafeFile(publicRoot, pathname);
      }
      if (!file) return next();
      const size = statSync(file).size;
      const mime = DEV_MIME[extname(file).toLowerCase()] || "application/octet-stream";
      res.setHeader("Content-Type", mime);
      res.setHeader("Accept-Ranges", "bytes");
      const range = req.headers.range;
      if (range && range.startsWith("bytes=")) {
        const [startStr, endStr] = range.slice(6).split("-");
        const start = startStr ? Number(startStr) : 0;
        const end = endStr ? Math.min(Number(endStr), size - 1) : size - 1;
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= size) {
          res.statusCode = 416;
          res.setHeader("Content-Range", `bytes */${size}`);
          res.end();
          return;
        }
        res.statusCode = 206;
        res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
        res.setHeader("Content-Length", String(end - start + 1));
        if (req.method === "HEAD") { res.end(); return; }
        createReadStream(file, { start, end }).pipe(res);
        return;
      }
      res.setHeader("Content-Length", String(size));
      if (req.method === "HEAD") { res.end(); return; }
      createReadStream(file).pipe(res);
    });
  } }, uni()],
  build: {
    rollupOptions: {
      output: {
        // 生产静态站的 MIME 表识别 .js，模块 worker 也必须以 JavaScript 类型返回。
        assetFileNames: asset => asset.name === 'pdf.worker.min.mjs'
          ? 'assets/pdf.worker-[hash].js'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: {
    proxy: {
      "/personal-api": {
        target: `http://127.0.0.1:${process.env.PERSONAL_SPACE_PORT || 5001}`,
        rewrite: (path) => path.replace(/^\/personal-api/, "/api"),
      },
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
});
