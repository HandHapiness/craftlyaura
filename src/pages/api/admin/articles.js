// src/pages/api/admin/articles.js
import { authenticateRequest } from "@/lib/adminAuth";
import {
  getArticlesLive,
  saveArticlesLive,
  slugifyArticle,
} from "@/lib/articlesStore";

function ensureUniqueSlug(desiredSlug, articles, excludeId = null) {
  const base = slugifyArticle(desiredSlug);
  let candidate = base;
  let n = 2;
  while (
    articles.some(
      (a) => a.id !== excludeId && String(a.slug || "").toLowerCase() === candidate.toLowerCase()
    )
  ) {
    candidate = `${base}-${n++}`;
  }
  return candidate;
}

export default async function handler(req, res) {
  const decoded = authenticateRequest(req);
  if (!decoded) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { method } = req;

  try {
    const { allArticles, sha } = await getArticlesLive({ includeNonPublished: true });
    res.setHeader("Cache-Control", "no-store, max-age=0");

    switch (method) {
      case "GET":
        return res.status(200).json({ articles: allArticles });

      case "POST": {
        const input = req.body?.article || req.body || {};
        if (!input.title || !String(input.title).trim()) {
          return res.status(400).json({ error: "Article title is required" });
        }

        const now = new Date().toISOString();
        const id = String(input.id || `art-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`);
        const slug = ensureUniqueSlug(input.slug || input.title, allArticles);

        const created = {
          ...input,
          id,
          slug,
          status: ["published", "draft", "archived"].includes(input.status) ? input.status : "published",
          order: Number.isFinite(Number(input.order)) ? Number(input.order) : allArticles.length + 1,
          publishedAt: input.publishedAt || now,
          updatedAt: now,
        };

        const saved = await saveArticlesLive([created, ...allArticles], `Add journal article: ${created.title} [skip ci]`, sha);
        const savedItem = saved.find((a) => a.id === id) || created;
        return res.status(201).json({ success: true, article: savedItem });
      }

      case "PUT": {
        const input = req.body?.article || req.body || {};
        const targetId = String(input.id || req.body?.id || "").trim();
        const idx = allArticles.findIndex(
          (a) => a.id === targetId || (input.originalSlug && a.slug === input.originalSlug)
        );
        if (idx === -1) {
          return res.status(404).json({ error: "Article not found" });
        }
        if (!input.title || !String(input.title).trim()) {
          return res.status(400).json({ error: "Article title is required" });
        }

        const prev = allArticles[idx];
        const slug = ensureUniqueSlug(input.slug || input.title, allArticles, prev.id);
        const updated = {
          ...prev,
          ...input,
          id: prev.id,
          slug,
          updatedAt: new Date().toISOString(),
        };
        delete updated.originalSlug;

        const nextList = [...allArticles];
        nextList[idx] = updated;
        const saved = await saveArticlesLive(nextList, `Update journal article: ${updated.title} [skip ci]`, sha);
        return res.status(200).json({ success: true, article: saved[idx] || updated });
      }

      case "PATCH": {
        const { action, id, ids } = req.body || {};
        const targetIds = Array.isArray(ids) ? ids : id ? [id] : [];
        if (!action || targetIds.length === 0) {
          return res.status(400).json({ error: "Action and article id(s) are required" });
        }

        const now = new Date().toISOString();
        const idSet = new Set(targetIds.map((x) => String(x).trim()));
        let nextList = [...allArticles];

        if (action === "delete") {
          nextList = nextList.filter((a) => !idSet.has(a.id));
        } else if (action === "publish" || action === "draft" || action === "archive") {
          const nextStatus = action === "publish" ? "published" : action === "archive" ? "archived" : "draft";
          nextList = nextList.map((a) =>
            idSet.has(a.id) ? { ...a, status: nextStatus, updatedAt: now } : a
          );
        } else if (action === "toggle_featured") {
          nextList = nextList.map((a) =>
            idSet.has(a.id) ? { ...a, featured: !a.featured, updatedAt: now } : a
          );
        } else {
          return res.status(400).json({ error: "Unsupported patch action" });
        }

        await saveArticlesLive(nextList, `Bulk ${action} journal articles [skip ci]`, sha);
        return res.status(200).json({ success: true, action });
      }

      case "DELETE": {
        const targetId = String(req.query?.id || req.query?.slug || "").trim();
        const match = allArticles.find((a) => a.id === targetId || a.slug === targetId);
        if (!match) {
          return res.status(404).json({ error: "Article not found" });
        }

        const nextList = allArticles.filter((a) => a.id !== match.id);
        await saveArticlesLive(nextList, `Delete journal article: ${match.title} [skip ci]`, sha);
        return res.status(200).json({ success: true, deleted: match });
      }

      default:
        res.setHeader("Allow", ["GET", "POST", "PUT", "PATCH", "DELETE"]);
        return res.status(405).json({ error: `Method ${method} Not Allowed` });
    }
  } catch (err) {
    console.error("Admin articles API error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
}
