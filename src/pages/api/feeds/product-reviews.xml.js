// src/pages/api/feeds/product-reviews.xml.js
// Google Merchant Center Product Ratings XML Feed (v2.3) containing ONLY approved product-specific reviews.
import { getRuntimeIntegrations } from "@/lib/integrationsStore";
import { getProductsLive } from "@/lib/productsStore";
import { getReviewsLive, maskReviewerName } from "@/lib/reviewsStore";
import { matchReviewsForProduct } from "@/lib/reviewsHelpers";
import { getContentLive } from "@/pages/api/admin/content";
import { sanitizeBranding, replaceBrandText } from "@/lib/branding";

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).send("Method not allowed");
  }

  try {
    const [rt, { products }, { reviews }, contentWrap] = await Promise.all([
      getRuntimeIntegrations(),
      getProductsLive().catch(() => ({ products: [] })),
      getReviewsLive().catch(() => ({ reviews: [] })),
      getContentLive().catch(() => ({ content: null })),
    ]);

    const branding = sanitizeBranding(contentWrap?.content?.header);
    const seo = rt.seo || {};
    const gmc = rt.gmc || {};
    const baseUrl = String(seo.canonicalBaseUrl || "https://www.craftlyaura.com").replace(/\/+$/, "");
    const publisherName = replaceBrandText(branding.brandCompactName || "CraftlyAura", branding);
    const brandName = replaceBrandText(gmc.defaultBrand || branding.brandCompactName, branding);

    const activeProducts = (Array.isArray(products) ? products : []).filter(
      (p) => p && p.status !== "draft" && (p.sku || p.id) && p.title
    );

    const seenReviewIds = new Set();
    const reviewEntries = [];

    for (const product of activeProducts) {
      const prodKey = String(product.sku || product.id).trim();
      const matched = matchReviewsForProduct(reviews, {
        id: product.id,
        sku: product.sku,
        title: product.title,
      });
      if (matched.length === 0) continue;

      const productUrl = `${baseUrl}/?product=${encodeURIComponent(prodKey)}`;

      for (const r of matched) {
        const entryId = `${r.id}_${prodKey}`;
        if (seenReviewIds.has(entryId)) continue;
        seenReviewIds.add(entryId);

        const ts = r.createdAt && !Number.isNaN(Date.parse(r.createdAt))
          ? new Date(r.createdAt).toISOString()
          : new Date().toISOString();
        const rating = Math.min(
          5,
          Math.max(1, Math.round(Number(r.overall) || 5))
        );
        const reviewerDisplay = maskReviewerName(r.name);
        const isAnon = !reviewerDisplay || reviewerDisplay === "Customer";
        const content = String(r.comment || "").trim();
        if (!content) continue;

        reviewEntries.push(`    <review>
      <review_id>${escapeXml(r.id || entryId)}</review_id>
      <reviewer>
        <name is_anonymous="${isAnon ? "true" : "false"}">${escapeXml(isAnon ? "Anonymous" : reviewerDisplay)}</name>
      </reviewer>
      <review_timestamp>${escapeXml(ts)}</review_timestamp>
      <content>${escapeXml(content)}</content>
      <review_url type="singleton">${escapeXml(productUrl)}</review_url>
      <ratings>
        <overall min="1" max="5">${rating}</overall>
      </ratings>
      <products>
        <product>
          <product_ids>
            <skus>
              <sku>${escapeXml(prodKey)}</sku>
            </skus>
            <brands>
              <brand>${escapeXml(product.brand || brandName)}</brand>
            </brands>
          </product_ids>
          <product_name>${escapeXml(product.title)}</product_name>
          <product_url>${escapeXml(productUrl)}</product_url>
        </product>
      </products>
      <is_spam>false</is_spam>
      <collection_method>${r.verified ? "post_fulfillment" : "unsolicited"}</collection_method>
    </review>`);
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:vc="http://www.w3.org/2007/XMLSchema-versioning"
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
      xsi:noNamespaceSchemaLocation="http://www.google.com/shopping/reviews/schema/product/2.3/product_reviews.xsd">
  <version>2.3</version>
  <aggregator>
    <name>${escapeXml(publisherName)}</name>
  </aggregator>
  <publisher>
    <name>${escapeXml(publisherName)}</name>
    <favicon>${escapeXml(`${baseUrl}/favicon.png`)}</favicon>
  </publisher>
  <reviews>
${reviewEntries.join("\n")}
  </reviews>
</feed>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).send(xml);
  } catch (err) {
    console.error("Product reviews XML feed error:", err);
    return res.status(500).send("Failed to generate product reviews feed");
  }
}
