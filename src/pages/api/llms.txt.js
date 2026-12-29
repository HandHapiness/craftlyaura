// src/pages/api/llms.txt.js
// Live AI Search Engine summary (ChatGPT, Gemini, Perplexity, Claude) generated from Admin SEO settings.
import { getRuntimeIntegrations } from "@/lib/integrationsStore";
import { getProductsLive } from "@/lib/productsStore";
import { getContentLive } from "@/pages/api/admin/content";
import { sanitizeBranding, replaceBrandText } from "@/lib/branding";
import { getReviewsLive } from "@/lib/reviewsStore";
import { matchReviewsForProduct, summarizeProductReviews } from "@/lib/reviewsHelpers";
import { getArticlesLive } from "@/lib/articlesStore";

const SOCIAL_LABELS = {
  instagram: "Instagram",
  pinterest: "Pinterest",
  etsy: "Etsy",
  reddit: "Reddit",
  tiktok: "TikTok",
  facebook: "Facebook",
  youtube: "YouTube",
};

export default async function handler(req, res) {
  const [rt, { products }, contentWrap, reviewsWrap, articlesWrap] = await Promise.all([
    getRuntimeIntegrations(),
    getProductsLive(),
    getContentLive().catch(() => ({ content: null })),
    getReviewsLive().catch(() => ({ reviews: [] })),
    getArticlesLive({ includeNonPublished: false }).catch(() => ({ articles: [] })),
  ]);
  const branding = sanitizeBranding(contentWrap?.content?.header);
  const seo = rt.seo || {};
  const socialLinks = rt.socialLinks || {};
  const allReviews = Array.isArray(reviewsWrap?.reviews) ? reviewsWrap.reviews : [];
  const publishedArticles = Array.isArray(articlesWrap?.articles) ? articlesWrap.articles : [];
  const baseUrl = String(seo.canonicalBaseUrl || "https://www.craftlyaura.com").replace(/\/+$/, "");

  const activeProducts = (Array.isArray(products) ? products : [])
    .filter((p) => p.status !== "draft" && p.title)
    .slice(0, 50);

  const profileLines = Object.entries(SOCIAL_LABELS)
    .filter(([key]) => Boolean(socialLinks[key]))
    .map(([key, label]) => `- ${label}: ${socialLinks[key]}`);

  const lines = [
    `# ${replaceBrandText(seo.siteTitle || branding.brandCompactName, branding)}`,
    "",
    `> ${replaceBrandText(seo.metaDescription || "Authentic handmade Moroccan leather sandals, woven palm bags, and artisan home decor.", branding)}`,
    "",
    "## Brand Overview",
    replaceBrandText(
      seo.aiSummary ||
        `${branding.brandCompactName} crafts authentic Moroccan leather footwear, raffia bags, and woven home decor in Marrakech.`,
      branding
    ),
    "",
    "## Target Search Topics",
    seo.shortTailKeywords ? `- Core keywords: ${seo.shortTailKeywords}` : "",
    seo.longTailKeywords ? `- Specific queries: ${seo.longTailKeywords}` : "",
    "",
    ...(profileLines.length > 0
      ? ["## Official Social & Marketplace Profiles", ...profileLines, ""]
      : []),
    "## Key Pages & Feeds",
    `- Storefront: ${baseUrl}/`,
    `- Editorial Journal (Moroccan Pantry, Cuisine Recipes & Crafts): ${baseUrl}/blog`,
    `- Customer Reviews: ${baseUrl}/reviews`,
    `- FAQ: ${baseUrl}/faq`,
    `- Become a Partner (Artisan Craftsmanship, Private-Label Logo, Wholesale Catalog): ${baseUrl}/become-a-partner`,
    `- Shipping Policy: ${baseUrl}/shipping-policy`,
    `- Return Policy: ${baseUrl}/return-policy`,
    `- Privacy Policy: ${baseUrl}/privacy-policy`,
    `- Google Merchant Center XML Feed: ${baseUrl}/api/feeds/gmc.xml`,
    `- Google Shopping Product Ratings Feed (XML): ${baseUrl}/api/feeds/product-reviews.xml`,
    `- Sitemap: ${baseUrl}/sitemap.xml`,
    "",
    "## Featured Handmade Catalog",
    ...activeProducts.map((p) => {
      const matched = matchReviewsForProduct(allReviews, {
        id: p.id,
        sku: p.sku,
        title: p.title,
      });
      const rStats = summarizeProductReviews(matched);
      const revNote =
        rStats.count > 0 ? ` — ${rStats.average.toFixed(1)}★ (${rStats.count} verified reviews)` : "";
      const prodKey = p.sku || p.id || "";
      const urlNote = prodKey ? ` — ${baseUrl}/?product=${encodeURIComponent(prodKey)}` : "";
      return `- ${p.title} (${p.price || "Price on site"}) — ${p.brand || "Moroccan Craft"}${p.sku ? ` [SKU: ${p.sku}]` : ""}${revNote}${urlNote}`;
    }),
    "",
    "## Editorial Journal & Moroccan Recipes",
    ...publishedArticles.map(
      (a) => `- ${a.title} [${a.section}] — ${baseUrl}/blog/${encodeURIComponent(a.slug)}`
    ),
    "",
    "## Frequently Asked Questions",
    ...(Array.isArray(seo.faqs)
      ? seo.faqs.flatMap((f) => [`### ${f.q}`, f.a, ""])
      : []),
  ].filter((l) => l !== "");

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=1200");
  return res.status(200).send(lines.join("\n"));
}
