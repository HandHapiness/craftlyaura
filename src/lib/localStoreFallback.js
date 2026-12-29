// src/lib/localStoreFallback.js
// Safe read/write helper for JSON stores on both writable local disks and read-only serverless runtimes (e.g. /var/task).
import fs from "fs";
import os from "os";
import path from "path";

const FALLBACK_DIR = path.join(os.tmpdir(), "craftlyaura-data");

function getMemoryStore() {
  if (!globalThis.__craftlyauraFileFallback) {
    globalThis.__craftlyauraFileFallback = new Map();
  }
  return globalThis.__craftlyauraFileFallback;
}

function getTmpPath(key) {
  const safeKey = String(key || "data.json").replace(/[^a-zA-Z0-9._-]/g, "_");
  return path.join(FALLBACK_DIR, safeKey);
}

export function readTextWithFallback(primaryPath, fallbackKey) {
  const mem = getMemoryStore();
  if (mem.has(fallbackKey)) {
    return { text: mem.get(fallbackKey).text, mtimeMs: mem.get(fallbackKey).mtimeMs, source: "memory" };
  }

  const tmpPath = getTmpPath(fallbackKey);
  if (fs.existsSync(tmpPath)) {
    try {
      const tmpStat = fs.statSync(tmpPath);
      const primaryMtime = fs.existsSync(primaryPath) ? fs.statSync(primaryPath).mtimeMs : 0;
      if (tmpStat.mtimeMs >= primaryMtime) {
        const text = fs.readFileSync(tmpPath, "utf8");
        mem.set(fallbackKey, { text, mtimeMs: tmpStat.mtimeMs });
        return { text, mtimeMs: tmpStat.mtimeMs, source: "tmp" };
      }
    } catch {
      // fall through to primaryPath
    }
  }

  if (fs.existsSync(primaryPath)) {
    const stat = fs.statSync(primaryPath);
    const text = fs.readFileSync(primaryPath, "utf8");
    return { text, mtimeMs: stat.mtimeMs, source: "primary" };
  }

  return null;
}

export function statWithFallback(primaryPath, fallbackKey) {
  const mem = getMemoryStore();
  if (mem.has(fallbackKey)) {
    return { mtimeMs: mem.get(fallbackKey).mtimeMs };
  }
  const tmpPath = getTmpPath(fallbackKey);
  if (fs.existsSync(tmpPath)) {
    try {
      const tmpStat = fs.statSync(tmpPath);
      const primaryMtime = fs.existsSync(primaryPath) ? fs.statSync(primaryPath).mtimeMs : 0;
      if (tmpStat.mtimeMs >= primaryMtime) {
        return { mtimeMs: tmpStat.mtimeMs };
      }
    } catch {}
  }
  if (fs.existsSync(primaryPath)) {
    return { mtimeMs: fs.statSync(primaryPath).mtimeMs };
  }
  return null;
}

export function writeTextWithFallback(primaryPath, fallbackKey, text, options = "utf8") {
  const mem = getMemoryStore();
  try {
    const dir = path.dirname(primaryPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(primaryPath, text, options);
    const stat = fs.existsSync(primaryPath) ? fs.statSync(primaryPath) : { mtimeMs: Date.now() };
    mem.delete(fallbackKey);
    const tmpPath = getTmpPath(fallbackKey);
    if (fs.existsSync(tmpPath)) {
      try {
        fs.unlinkSync(tmpPath);
      } catch {}
    }
    return { source: "primary", mtimeMs: stat.mtimeMs };
  } catch (err) {
    const code = err?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM" || code === "ENOENT") {
      const now = Date.now();
      mem.set(fallbackKey, { text, mtimeMs: now });
      try {
        if (!fs.existsSync(FALLBACK_DIR)) {
          fs.mkdirSync(FALLBACK_DIR, { recursive: true });
        }
        const tmpPath = getTmpPath(fallbackKey);
        fs.writeFileSync(tmpPath, text, options);
        const tmpStat = fs.statSync(tmpPath);
        mem.set(fallbackKey, { text, mtimeMs: tmpStat.mtimeMs });
        return { source: "tmp", mtimeMs: tmpStat.mtimeMs, readOnlyFallback: true };
      } catch {
        return { source: "memory", mtimeMs: now, readOnlyFallback: true };
      }
    }
    throw err;
  }
}
