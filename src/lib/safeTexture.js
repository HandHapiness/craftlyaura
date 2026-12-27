// src/lib/safeTexture.js
import { useEffect, useState } from "react";
import * as THREE from "three";

const IMAGEKIT_PREFIX = "https://ik.imagekit.io/76nq6a6sq";

function isProdHost() {
  if (typeof window === "undefined") return false;
  const host = String(window.location.hostname || "").toLowerCase();
  return (
    host === "www.craftlyaura.com" ||
    host === "craftlyaura.com"
  );
}

/**
 * Resolves product/asset image URLs safely for both preview hosts and production:
 * - On craftlyaura.com, uses ImageKit WebP optimization for local paths.
 * - On preview/localhost hosts, serves local /images/... & /bags/... files directly
 *   from Next.js /public so newly renamed or uploaded images always load locally.
 */
export function resolveProductTextureUrl(url) {
  if (!url) return "";
  const clean = String(url).trim();
  if (!clean) return "";

  if (clean.startsWith(IMAGEKIT_PREFIX)) {
    if (!isProdHost()) {
      const stripped = clean.slice(IMAGEKIT_PREFIX.length).split("?")[0];
      if (stripped.startsWith("/images/") || stripped.startsWith("/bags/") || stripped.startsWith("/backgrounds/")) {
        return stripped;
      }
    }
    return clean;
  }

  const isBrandHost =
    clean.includes("craftlyaura.com") || clean.includes("handmadebestseller.com");

  if (
    clean.startsWith("/api/") ||
    clean.includes("ik.imagekit.io") ||
    clean.includes("cdn.faire.com") ||
    (clean.startsWith("http") && !isBrandHost)
  ) {
    return clean;
  }

  const cleanPath = clean
    .replace(/^https?:\/\/(?:www\.)?craftlyaura\.com/i, "")
    .replace(/^https?:\/\/(?:www\.)?handmadebestseller\.com/i, "");
  const formattedPath = cleanPath.startsWith("/") ? cleanPath : "/" + cleanPath;

  if (!isProdHost()) {
    return formattedPath;
  }
  return `${IMAGEKIT_PREFIX}${formattedPath}?tr=w-800,f-webp,q-80`;
}

export function getFallbackOriginPath(url) {
  if (!url) return "";
  const clean = String(url).trim();
  if (clean.startsWith(IMAGEKIT_PREFIX)) {
    const stripped = clean.slice(IMAGEKIT_PREFIX.length).split("?")[0];
    return stripped.startsWith("/") ? stripped : "/" + stripped;
  }
  if (clean.includes("craftlyaura.com/") || clean.includes("handmadebestseller.com/")) {
    const stripped = clean
      .replace(/^https?:\/\/(?:www\.)?craftlyaura\.com/i, "")
      .replace(/^https?:\/\/(?:www\.)?handmadebestseller\.com/i, "");
    return stripped.startsWith("/") ? stripped : "/" + stripped;
  }
  return "";
}

let sharedPlaceholderTexture = null;
export function getPlaceholderTexture() {
  if (!sharedPlaceholderTexture) {
    // 2x2 subtle neutral paper-stone placeholder so meshes render cleanly without crashing WebGL
    const data = new Uint8Array([
      230, 226, 220, 255,
      224, 220, 214, 255,
      224, 220, 214, 255,
      230, 226, 220, 255,
    ]);
    const tex = new THREE.DataTexture(data, 2, 2, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { isPlaceholder: true };
    tex.needsUpdate = true;
    sharedPlaceholderTexture = tex;
  }
  return sharedPlaceholderTexture;
}

const textureCache = new Map();

function notifyEntry(entry) {
  const listeners = Array.from(entry.listeners);
  entry.listeners.clear();
  for (const fn of listeners) {
    try {
      fn(entry.texture);
    } catch {}
  }
}

function loadIntoCache(url, listener = null) {
  if (!url || typeof window === "undefined") return;
  let entry = textureCache.get(url);
  if (entry) {
    if (entry.status === "loaded" || entry.status === "error") {
      if (listener) listener(entry.texture);
    } else if (listener) {
      entry.listeners.add(listener);
    }
    return;
  }

  entry = {
    status: "loading",
    texture: getPlaceholderTexture(),
    listeners: new Set(listener ? [listener] : []),
  };
  textureCache.set(url, entry);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");

  const handleSuccess = (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    entry.status = "loaded";
    entry.texture = tex;
    notifyEntry(entry);
  };

  const handleFinalFailure = () => {
    entry.status = "error";
    entry.texture = getPlaceholderTexture();
    notifyEntry(entry);
  };

  loader.load(
    url,
    handleSuccess,
    undefined,
    () => {
      const fallbackUrl = getFallbackOriginPath(url);
      if (fallbackUrl && fallbackUrl !== url) {
        loader.load(fallbackUrl, handleSuccess, undefined, handleFinalFailure);
      } else {
        handleFinalFailure();
      }
    }
  );
}

export function preloadSafeTexture(rawUrl) {
  const url = resolveProductTextureUrl(rawUrl);
  if (!url || typeof window === "undefined") return;
  loadIntoCache(url);
}

export function useSafeTexture(rawUrl) {
  const url = resolveProductTextureUrl(rawUrl);
  const [loaded, setLoaded] = useState(() => {
    if (!url || typeof window === "undefined") return null;
    const entry = textureCache.get(url);
    return entry && entry.status === "loaded" ? { url, texture: entry.texture } : null;
  });

  useEffect(() => {
    if (!url || typeof window === "undefined") return undefined;
    let active = true;
    const listener = (tex) => {
      if (active) setLoaded({ url, texture: tex });
    };
    loadIntoCache(url, listener);
    return () => {
      active = false;
      const entry = textureCache.get(url);
      if (entry) entry.listeners.delete(listener);
    };
  }, [url]);

  if (loaded && loaded.url === url && loaded.texture) {
    return loaded.texture;
  }
  const cached = url && typeof window !== "undefined" ? textureCache.get(url) : null;
  if (cached && cached.status === "loaded" && cached.texture) {
    return cached.texture;
  }
  return getPlaceholderTexture();
}
