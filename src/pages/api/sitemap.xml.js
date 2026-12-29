// src/pages/api/sitemap.xml.js
import { getRuntimeIntegrations } from "@/lib/integrationsStore";
import { getProductsLive } from "@/lib/productsStore";
import { getArticlesLive } from "@/lib/articlesStore";

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default async function handler(req, res) {
  const [rt, productsWrap, articlesWrap] = await Promise.all([
    getRuntimeIntegrations(),
    getProductsLive().catch(() => ({ products: [] })),
    getArticlesLive({ includeNonPublished: false }).catch(() => ({ articles: [] })),
  ]);
  const baseUrl = String(rt.seo?.canonicalBaseUrl || "https://www.craftlyaura.com").replace(/\/+$/, "");
  const today = new Date().toISOString().split("T")[0];

  const publishedArticles = Array.isArray(articlesWrap?.articles) ? articlesWrap.articles : [];

  const routes = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/about-us", priority: "0.85", changefreq: "monthly" },
    { path: "/blog", priority: "0.9", changefreq: "weekly" },
    ...publishedArticles.map((art) => ({
      path: `/blog/${encodeURIComponent(art.slug)}`,
      priority: art.featured ? "0.85" : "0.75",
      changefreq: "monthly",
    })),
    { path: "/reviews", priority: "0.8", changefreq: "weekly" },
    { path: "/faq", priority: "0.8", changefreq: "weekly" },
    { path: "/become-a-partner", priority: "0.8", changefreq: "weekly" },
    { path: "/shipping-policy", priority: "0.6", changefreq: "monthly" },
    { path: "/return-policy", priority: "0.6", changefreq: "monthly" },
    { path: "/privacy-policy", priority: "0.5", changefreq: "monthly" },
    { path: "/terms-of-service", priority: "0.6", changefreq: "monthly" },
    { path: "/contact", priority: "0.7", changefreq: "monthly" },
  ];

  const activeProducts = (Array.isArray(productsWrap?.products) ? productsWrap.products : [])
    .filter((p) => p && p.status !== "draft" && (p.sku || p.id) && p.title)
    .slice(0, 500);

  const productUrls = activeProducts.map((p) => {
    const id = String(p.sku || p.id).trim();
    const rawImg = String(p.image_url || "").trim();
    const imageUrl = rawImg
      ? rawImg.startsWith("http")
        ? rawImg
        : `${baseUrl}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`
      : "";
    return {
      loc: `${baseUrl}/?product=${encodeURIComponent(id)}`,
      priority: p.gmcEnabled === true ? "0.9" : "0.7",
      changefreq: "weekly",
      imageUrl,
      title: String(p.title || "").slice(0, 180),
    };
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${routes
  .map(
    (r) => `  <url>
    <loc>${escapeXml(`${baseUrl}${r.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join("\n")}
${productUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${
      u.imageUrl
        ? `\n    <image:image>\n      <image:loc>${escapeXml(u.imageUrl)}</image:loc>\n      <image:title>${escapeXml(u.title)}</image:title>\n    </image:image>`
        : ""
    }
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=7200");
  return res.status(200).send(xml);
}
