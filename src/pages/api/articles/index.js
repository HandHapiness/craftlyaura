// src/pages/api/articles/index.js
import { getArticlesLive } from "@/lib/articlesStore";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { articles } = await getArticlesLive({ includeNonPublished: false });
    const { section = "", featured = "", q = "" } = req.query || {};

    let list = articles;
    if (section && section !== "All") {
      const target = String(section).trim().toLowerCase();
      list = list.filter((a) => String(a.section || "").trim().toLowerCase() === target);
    }
    if (featured === "1" || featured === "true") {
      list = list.filter((a) => a.featured === true);
    }
    if (q) {
      const needle = String(q).trim().toLowerCase();
      list = list.filter(
        (a) =>
          (a.title || "").toLowerCase().includes(needle) ||
          (a.subtitle || "").toLowerCase().includes(needle) ||
          (a.excerpt || "").toLowerCase().includes(needle) ||
          (a.section || "").toLowerCase().includes(needle)
      );
    }

    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).json({ articles: list });
  } catch (err) {
    console.error("Public articles API error:", err);
    return res.status(500).json({ error: "Failed to load articles" });
  }
}
