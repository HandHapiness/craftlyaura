// src/pages/api/articles/[slug].js
import { getArticlesLive, getRelatedProductsForArticle } from "@/lib/articlesStore";
import { getProductsLive } from "@/lib/productsStore";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const slug = String(req.query?.slug || "").trim().toLowerCase();
    const [{ articles }, { products }] = await Promise.all([
      getArticlesLive({ includeNonPublished: false }),
      getProductsLive().catch(() => ({ products: [] })),
    ]);

    const article = articles.find((a) => a.slug.toLowerCase() === slug || a.id.toLowerCase() === slug);
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    const { items: relatedProducts, matchType } = getRelatedProductsForArticle(article, products, 16);
    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).json({
      article,
      relatedProducts,
      matchType,
    });
  } catch (err) {
    console.error("Single article API error:", err);
    return res.status(500).json({ error: "Failed to load article" });
  }
}
