// src/lib/articlesStore.js
// Server-only persistence & relationship matcher for CraftlyAura Editorial Journal.
import path from "path";
import { INITIAL_ARTICLES, ARTICLE_SECTIONS } from "./initialArticles";
import { getCategoryMetaByBrandOrName, matchesProductCategory } from "./catalogCategories";
import { readTextWithFallback, statWithFallback, writeTextWithFallback } from "./localStoreFallback";

export { ARTICLE_SECTIONS };

const ARTICLES_FILE = path.resolve(process.cwd(), "backend/articles.json");
const FALLBACK_KEY = "articles.json";
const REPO_OWNER = process.env.GITHUB_REPO_OWNER || "HandHapiness";
const REPO_NAME = process.env.GITHUB_REPO_NAME || "craftlyaura";
const FILE_PATH = "backend/articles.json";
const BRANCH = "main";

const isGitHubStorageEnabled = () =>
  Boolean(process.env.VERCEL && process.env.GITHUB_TOKEN);

let cachedState = null;

export function slugifyArticle(text) {
  return (
    String(text || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "") || `article-${Date.now()}`
  );
}

export function sortArticlesEditorial(list = []) {
  return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    const featA = a?.featured ? 0 : 1;
    const featB = b?.featured ? 0 : 1;
    if (featA !== featB) return featA - featB;

    const ordA = Number.isFinite(Number(a?.order)) ? Number(a.order) : 9999;
    const ordB = Number.isFinite(Number(b?.order)) ? Number(b.order) : 9999;
    if (ordA !== ordB) return ordA - ordB;

    const tA = Date.parse(a?.publishedAt || a?.createdAt || 0) || 0;
    const tB = Date.parse(b?.publishedAt || b?.createdAt || 0) || 0;
    return tB - tA;
  });
}

function normalizeArticleRecord(raw = {}, idx = 0) {
  const title = String(raw.title || "").trim() || "Untitled Article";
  const slug = slugifyArticle(raw.slug || title);
  return {
    id: String(raw.id || `art-${Date.now()}-${idx}`),
    slug,
    title,
    subtitle: String(raw.subtitle || "").trim(),
    section: ARTICLE_SECTIONS.includes(raw.section) ? raw.section : (raw.section || "Culture & Heritage"),
    badge: String(raw.badge || "").trim(),
    featured: Boolean(raw.featured),
    order: Number.isFinite(Number(raw.order)) ? Number(raw.order) : idx + 1,
    readTime: String(raw.readTime || "5 min read").trim(),
    coverImage: String(raw.coverImage || "/images/blog/moroccan-crafts.jpg").trim(),
    status: ["published", "draft", "archived"].includes(raw.status) ? raw.status : "published",
    author: String(raw.author || "CraftlyAura Marrakech Workshop").trim(),
    publishedAt: raw.publishedAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
    relatedCategories: Array.isArray(raw.relatedCategories)
      ? raw.relatedCategories.map((c) => String(c).trim()).filter(Boolean)
      : [],
    relatedKeywords: Array.isArray(raw.relatedKeywords)
      ? raw.relatedKeywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
      : [],
    relatedProductIds: Array.isArray(raw.relatedProductIds)
      ? raw.relatedProductIds.map((id) => String(id).trim()).filter(Boolean)
      : [],
    excerpt: String(raw.excerpt || "").trim(),
    historyTitle: String(raw.historyTitle || "History & Origins").trim(),
    historyBody: String(raw.historyBody || "").trim(),
    craftTitle: String(raw.craftTitle || "Craft & Preparation").trim(),
    craftSteps: Array.isArray(raw.craftSteps)
      ? raw.craftSteps.map((s) => String(s).trim()).filter(Boolean)
      : [],
    ...(raw.recipe && typeof raw.recipe === "object"
      ? {
          recipe: {
            prepTime: String(raw.recipe.prepTime || "").trim(),
            cookTime: String(raw.recipe.cookTime || "").trim(),
            servings: String(raw.recipe.servings || "").trim(),
            ingredients: Array.isArray(raw.recipe.ingredients)
              ? raw.recipe.ingredients.map((i) => String(i).trim()).filter(Boolean)
              : [],
            steps: Array.isArray(raw.recipe.steps)
              ? raw.recipe.steps.map((s) => String(s).trim()).filter(Boolean)
              : [],
          },
        }
      : {}),
    sections: Array.isArray(raw.sections)
      ? raw.sections
          .map((sec) => ({
            heading: String(sec?.heading || "").trim(),
            body: String(sec?.body || "").trim(),
          }))
          .filter((sec) => sec.heading || sec.body)
      : [],
  };
}

function readLocalArticlesSync() {
  const stat = statWithFallback(ARTICLES_FILE, FALLBACK_KEY);
  if (!stat) {
    const writeRes = writeTextWithFallback(
      ARTICLES_FILE,
      FALLBACK_KEY,
      JSON.stringify(INITIAL_ARTICLES, null, 2),
      "utf8"
    );
    cachedState = { articles: INITIAL_ARTICLES, sha: null, mtimeMs: writeRes.mtimeMs };
    return cachedState;
  }
  if (cachedState && !isGitHubStorageEnabled() && cachedState.mtimeMs === stat.mtimeMs) {
    return cachedState;
  }
  try {
    const readRes = readTextWithFallback(ARTICLES_FILE, FALLBACK_KEY);
    const parsed = JSON.parse(readRes?.text || "[]");
    const list = Array.isArray(parsed) && parsed.length > 0
      ? parsed.map((item, idx) => normalizeArticleRecord(item, idx))
      : INITIAL_ARTICLES;
    cachedState = { articles: list, sha: null, mtimeMs: readRes?.mtimeMs || stat.mtimeMs };
    return cachedState;
  } catch {
    return { articles: INITIAL_ARTICLES, sha: null, mtimeMs: 0 };
  }
}

export async function getArticlesLive({ includeNonPublished = false } = {}) {
  let state;
  if (!isGitHubStorageEnabled()) {
    state = readLocalArticlesSync();
  } else if (cachedState && Date.now() - (cachedState.fetchedAt || 0) < 4000) {
    state = cachedState;
  } else {
    try {
      const token = process.env.GITHUB_TOKEN;
      const res = await fetch(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}?ref=${BRANCH}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github.v3+json",
          },
          cache: "no-store",
        }
      );
      if (!res.ok) {
        state = readLocalArticlesSync();
      } else {
        const data = await res.json();
        const decoded = Buffer.from(data.content, "base64").toString("utf8");
        const parsed = JSON.parse(decoded);
        const list = Array.isArray(parsed)
          ? parsed.map((item, idx) => normalizeArticleRecord(item, idx))
          : INITIAL_ARTICLES;
        cachedState = {
          articles: list,
          sha: data.sha || null,
          fetchedAt: Date.now(),
        };
        state = cachedState;
      }
    } catch {
      state = readLocalArticlesSync();
    }
  }

  const ordered = sortArticlesEditorial(state.articles || []);
  const filtered = includeNonPublished
    ? ordered
    : ordered.filter((a) => a.status === "published");

  return { articles: filtered, allArticles: ordered, sha: state.sha || null };
}

export async function saveArticlesLive(articlesList, commitMessage = "Update journal articles [skip ci]", knownSha = null) {
  const normalized = (Array.isArray(articlesList) ? articlesList : []).map((a, idx) =>
    normalizeArticleRecord(a, idx)
  );
  const jsonString = JSON.stringify(normalized, null, 2);

  if (!isGitHubStorageEnabled()) {
    const writeRes = writeTextWithFallback(ARTICLES_FILE, FALLBACK_KEY, jsonString, "utf8");
    cachedState = { articles: normalized, sha: null, mtimeMs: writeRes.mtimeMs };
    return normalized;
  }

  const token = process.env.GITHUB_TOKEN;
  let sha = knownSha;
  if (!sha) {
    const getRes = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}?ref=${BRANCH}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github.v3+json",
        },
        cache: "no-store",
      }
    );
    if (getRes.ok) {
      const data = await getRes.json();
      sha = data.sha;
    }
  }

  const putRes = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: commitMessage,
        content: Buffer.from(jsonString).toString("base64"),
        sha: sha || undefined,
        branch: BRANCH,
      }),
    }
  );

  if (!putRes.ok) {
    const err = await putRes.json().catch(() => ({}));
    throw new Error(err.message || "Failed to save articles.json to GitHub");
  }

  const putData = await putRes.json().catch(() => ({}));
  cachedState = {
    articles: normalized,
    sha: putData?.content?.sha || sha || null,
    fetchedAt: Date.now(),
  };
  return normalized;
}

/**
 * Resolve products linked to an article for the interactive right-hand 3D product grid:
 * 1) Explicit product IDs / SKUs pinned on the article
 * 2) Products whose category matches article.relatedCategories (e.g. Moroccan Kitchen)
 * 3) If no direct category products exist yet, keyword matches across title/description
 * 4) If still empty, curated active workshop items as a graceful showcase fallback
 */
export function getRelatedProductsForArticle(article, allProducts = [], limit = 16) {
  const active = (Array.isArray(allProducts) ? allProducts : []).filter(
    (p) => p && p.status !== "draft" && p.title && p.image_url
  );
  if (!article || active.length === 0) {
    return { items: [], matchType: "none" };
  }

  const picked = [];
  const seen = new Set();
  const pushItem = (p) => {
    const key = String(p.id || p.sku || p.title).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    picked.push(p);
  };

  // 1. Explicit SKUs / IDs
  const pinnedIds = new Set(
    (article.relatedProductIds || []).map((v) => String(v).trim().toLowerCase()).filter(Boolean)
  );
  if (pinnedIds.size > 0) {
    for (const p of active) {
      const idLow = String(p.id || "").trim().toLowerCase();
      const skuLow = String(p.sku || "").trim().toLowerCase();
      if (pinnedIds.has(idLow) || pinnedIds.has(skuLow)) {
        pushItem(p);
      }
    }
  }

  // 2. Category match (e.g. every product in Moroccan Kitchen appears automatically beside kitchen/cuisine articles)
  const relCats = (article.relatedCategories || [])
    .map((raw) => getCategoryMetaByBrandOrName(raw) || { brand: raw, name: raw, aliases: [] })
    .filter(Boolean);

  if (relCats.length > 0) {
    for (const p of active) {
      if (relCats.some((catDef) => matchesProductCategory(p, catDef))) {
        pushItem(p);
      }
    }
  }

  if (picked.length > 0) {
    return { items: picked.slice(0, limit), matchType: "category" };
  }

  // 3. Keyword match fallback while category items are still being populated
  const kws = (article.relatedKeywords || []).map((k) => String(k).toLowerCase()).filter(Boolean);
  if (kws.length > 0) {
    for (const p of active) {
      const hay = `${p.title || ""} ${p.description || ""} ${p.brand || ""}`.toLowerCase();
      if (kws.some((kw) => hay.includes(kw))) {
        pushItem(p);
      }
    }
  }

  if (picked.length > 0) {
    return { items: picked.slice(0, limit), matchType: "keyword" };
  }

  // 4. Graceful studio fallback
  return { items: active.slice(0, Math.min(8, limit)), matchType: "featured" };
}
