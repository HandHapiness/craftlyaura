// src/lib/reviewsHelpers.js
// Pure client-safe review constants and bucket helper.

export const VISIBLE_REVIEWS_LIMIT = 30;

export function getReviewBucket(overall) {
  const n = Number(overall) || 0;
  if (n >= 4.75) return 5;
  if (n >= 3.75) return 4;
  if (n >= 2.75) return 3;
  return 2; // under 3 stars
}

function normalizeMatchText(val) {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function matchReviewsForProduct(reviews = [], target = {}) {
  const list = Array.isArray(reviews) ? reviews : [];
  const tId = String(target.id || "").trim().toLowerCase();
  const tSku = String(target.sku || "").trim().toLowerCase();
  const tTitle = normalizeMatchText(target.title);

  if (!tId && !tSku && !tTitle) return [];

  return list.filter((r) => {
    if (!r || r.status !== "approved") return false;
    const rProdId = String(r.productId || "").trim().toLowerCase();
    const rProdSku = String(r.productSku || "").trim().toLowerCase();
    const rTitle = normalizeMatchText(r.productTitle);

    if (rProdId && (rProdId === tId || (tSku && rProdId === tSku))) return true;
    if (rProdSku && (rProdSku === tSku || (tId && rProdSku === tId))) return true;
    if (tTitle && rTitle && rTitle === tTitle) return true;
    return false;
  });
}

export function summarizeProductReviews(matched = []) {
  const list = Array.isArray(matched) ? matched : [];
  const count = list.length;
  if (count === 0) {
    return {
      count: 0,
      average: 0,
      communicationAvg: 0,
      shippingAvg: 0,
      qualityAvg: 0,
    };
  }
  let sum = 0;
  let comm = 0;
  let ship = 0;
  let qual = 0;
  for (const r of list) {
    const c = Math.min(5, Math.max(1, Number(r.communication) || 5));
    const s = Math.min(5, Math.max(1, Number(r.shipping) || 5));
    const q = Math.min(5, Math.max(1, Number(r.quality) || 5));
    sum += Number.isFinite(Number(r.overall)) && Number(r.overall) > 0 ? Number(r.overall) : (c + s + q) / 3;
    comm += c;
    ship += s;
    qual += q;
  }
  const round1 = (v) => Math.round((v / count) * 10) / 10;
  return {
    count,
    average: round1(sum),
    communicationAvg: round1(comm),
    shippingAvg: round1(ship),
    qualityAvg: round1(qual),
  };
}
