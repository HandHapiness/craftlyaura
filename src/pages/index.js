import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { getContentLive } from "@/pages/api/admin/content";
import { getPublicStoreSettings } from "@/lib/integrationsStore";
import { isPreviewHostname, renderCustomHeadTags } from "@/components/CustomHeadInjector";
import { sanitizeBranding, replaceBrandText } from "@/lib/branding";
import { getReviewsLive, maskReviewerName } from "@/lib/reviewsStore";
import { getProductsLive } from "@/lib/productsStore";
import { matchReviewsForProduct, summarizeProductReviews } from "@/lib/reviewsHelpers";
import { useStorefront } from "@/context/StorefrontContext";

// Dynamic import to avoid SSR issues with R3F
const ShoeGrid = dynamic(() => import("@/components/grid/ShoeGrid"), {
  ssr: false,
});

function buildSafeAbsUrl(base, target, fallback) {
  const cleanBase = String(base || "https://www.craftlyaura.com").replace(/\/+$/, "");
  const t = String(target || fallback || "/logo.jpg").trim();
  if (t.startsWith("https://") || t.startsWith("http://")) return t;
  if (t.startsWith("/")) return `${cleanBase}${t}`;
  return `${cleanBase}/${t}`;
}

function parseNumericPrice(raw) {
  const num = parseFloat(String(raw || "").replace(/[^0-9.,-]/g, "").replace(",", "."));
  return Number.isFinite(num) && num > 0 ? num.toFixed(2) : null;
}

export async function getServerSideProps(ctx) {
  const host = String(ctx?.req?.headers?.host || "");
  const isPreviewHost = isPreviewHostname(host);
  const queryProduct = String(ctx?.query?.product || "").trim();
  try {
    const [{ content }, storeSettings, reviewsWrap, productsWrap] = await Promise.all([
      getContentLive(),
      getPublicStoreSettings(),
      queryProduct ? getReviewsLive().catch(() => ({ reviews: [] })) : Promise.resolve({ reviews: [] }),
      queryProduct ? getProductsLive().catch(() => ({ products: [] })) : Promise.resolve({ products: [] }),
    ]);
    const allReviews = reviewsWrap?.reviews || [];

    let productSeo = null;
    if (queryProduct && Array.isArray(productsWrap?.products)) {
      const qLow = queryProduct.toLowerCase();
      const found = productsWrap.products.find(
        (p) =>
          p &&
          p.status !== "draft" &&
          (String(p.sku || "").trim().toLowerCase() === qLow ||
            String(p.id || "").trim().toLowerCase() === qLow)
      );
      if (found) {
        const matched = matchReviewsForProduct(allReviews, {
          id: found.id,
          sku: found.sku,
          title: found.title,
        }).sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
        const prodRevStats = summarizeProductReviews(matched);
        const sizeLabels = Array.isArray(found?.variations?.sizes)
          ? found.variations.sizes.map((s) => String(s?.label || s?.abbr || "").trim()).filter(Boolean)
          : [];
        const colorNames = Array.isArray(found?.variations?.colors)
          ? found.variations.colors.map((c) => String(typeof c === "string" ? c : c?.name || "").trim()).filter(Boolean)
          : [];
        productSeo = {
          id: String(found.sku || found.id),
          title: String(found.title || ""),
          description: String(found.description || "").slice(0, 800),
          image: String(found.image_url || ""),
          sku: String(found.sku || found.id || ""),
          brand: String(found.brand || "Moroccan Craft"),
          priceNumeric: parseNumericPrice(found.price),
          currency: "USD",
          sizes: sizeLabels,
          colors: colorNames,
          reviewSummary: prodRevStats,
          reviews: matched.slice(0, 10).map((r) => ({
            author: maskReviewerName(r.name),
            rating: Math.min(5, Math.max(1, Math.round(Number(r.overall) || 5))),
            comment: String(r.comment || "").trim().slice(0, 600),
            datePublished:
              r.createdAt && !Number.isNaN(Date.parse(r.createdAt))
                ? new Date(r.createdAt).toISOString().split("T")[0]
                : "",
          })),
        };
      }
    }

    return {
      props: {
        initialContent: content || null,
        seoSettings: storeSettings?.seo || null,
        socialLinks: storeSettings?.socialLinks || null,
        businessInfo: storeSettings?.businessInfo || null,
        gmcSettings: storeSettings?.gmc || null,
        productSeo,
        isPreviewHost,
      },
    };
  } catch {
    return {
      props: {
        initialContent: null,
        seoSettings: null,
        socialLinks: null,
        businessInfo: null,
        gmcSettings: null,
        productSeo: null,
        isPreviewHost,
      },
    };
  }
}

export default function HomePage({
  initialContent = null,
  seoSettings = null,
  socialLinks = null,
  businessInfo = null,
  gmcSettings = null,
  productSeo = null,
  isPreviewHost = false,
}) {
  const { isDark, formatUsd } = useStorefront();
  const [dismissedProductId, setDismissedProductId] = useState("");
  const showSsrProductCard = Boolean(productSeo && dismissedProductId !== productSeo.id);

  const customHeadHtml = initialContent?.customHeadHtml || "";
  const branding = sanitizeBranding(initialContent?.header);
  const seo = seoSettings || {};
  const title = replaceBrandText(
    seo.siteTitle || `${branding.brandCompactName} – Moroccan Leather Sandals, Bags & Decor`,
    branding
  );
  const description = replaceBrandText(
    seo.metaDescription ||
      `Explore ${branding.brandCompactName}'s collection of handmade Moroccan leather sandals, palm leaf bags, and traditional home decor.`,
    branding
  );
  const canonicalBase = String(
    seo.canonicalBaseUrl || "https://www.craftlyaura.com"
  ).replace(/\/+$/, "");
  const ogImageUrl = buildSafeAbsUrl(canonicalBase, seo.ogImage, branding.logoUrl || "/logo.jpg");

  const h1Text = replaceBrandText(
    seo.h1 || "Handmade Moroccan Leather Sandals, Bags & Artisan Decor",
    branding
  );
  const aiSummary = replaceBrandText(seo.aiSummary || description, branding);
  const faqs = Array.isArray(seo.faqs) ? seo.faqs.filter((f) => f?.q && f?.a) : [];

  const sameAsUrls = socialLinks && typeof socialLinks === "object"
    ? Object.values(socialLinks).filter(
        (u) => typeof u === "string" && (u.startsWith("https://") || u.startsWith("http://"))
      )
    : [];

  const canonicalUrl = productSeo
    ? `${canonicalBase}/?product=${encodeURIComponent(productSeo.id)}`
    : `${canonicalBase}/`;
  const pageTitle = productSeo
    ? `${productSeo.title} | ${branding.brandCompactName}`
    : title;
  const pageDescription = productSeo?.description || description;
  const pageOgImage = productSeo?.image
    ? buildSafeAbsUrl(canonicalBase, productSeo.image, ogImageUrl)
    : ogImageUrl;

  const biz = businessInfo || {};
  const gmc = gmcSettings || {};
  const shippingRateNum = Number.isFinite(Number(gmc.shippingPrice)) ? Number(gmc.shippingPrice) : 15;
  const minHandling = Number.isFinite(Number(gmc.minHandlingDays)) ? Number(gmc.minHandlingDays) : 3;
  const maxHandling = Number.isFinite(Number(gmc.maxHandlingDays)) ? Number(gmc.maxHandlingDays) : 5;
  const minTransit = Number.isFinite(Number(gmc.minTransitDays)) ? Number(gmc.minTransitDays) : 3;
  const maxTransit = Number.isFinite(Number(gmc.maxTransitDays)) ? Number(gmc.maxTransitDays) : 7;

  const targetCountry = String(gmc.targetCountry || gmc.country || "US").toUpperCase().slice(0, 2);
  const freeThreshold = Number.isFinite(Number(gmc.freeShippingThreshold)) && Number(gmc.freeShippingThreshold) > 0
    ? Number(gmc.freeShippingThreshold)
    : 0;
  const bizCountryRaw = String(biz.country || "United Kingdom").trim();
  const bizCountryCode = /^united kingdom$|^uk$|^great britain$/i.test(bizCountryRaw) ? "GB" : bizCountryRaw;
  const applicableReturnCountries = Array.from(new Set([targetCountry, "GB"]));

  const returnPolicySchema = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: applicableReturnCountries,
    returnPolicyCountry: "GB",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 14,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    merchantReturnLink: `${canonicalBase}/return-policy`,
  };

  const postalAddressObj =
    biz.postalAddress || biz.city || biz.postalCode || biz.country
      ? {
          "@type": "PostalAddress",
          ...(biz.postalAddress ? { streetAddress: biz.postalAddress } : {}),
          ...(biz.city ? { addressLocality: biz.city } : {}),
          ...(biz.postalCode ? { postalCode: biz.postalCode } : {}),
          addressCountry: bizCountryCode,
        }
      : { "@type": "PostalAddress", addressCountry: "GB" };

  const onlineStoreSchema = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: biz.legalName || branding.brandCompactName,
    url: canonicalBase,
    logo: ogImageUrl,
    image: ogImageUrl,
    description: aiSummary,
    foundingDate: "2018",
    email: biz.email || "contact@craftlyaura.com",
    ...(biz.phone ? { telephone: biz.phone } : {}),
    paymentAccepted: "Visa, Mastercard, American Express, PayPal",
    address: postalAddressObj,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: biz.email || "contact@craftlyaura.com",
      ...(biz.phone ? { telephone: biz.phone } : {}),
      url: `${canonicalBase}/contact`,
      availableLanguage: ["English", "French", "Arabic", "Spanish", "German"],
    },
    hasMerchantReturnPolicy: returnPolicySchema,
    ...(sameAsUrls.length > 0 ? { sameAs: sameAsUrls } : {}),
  };

  const structuredData = [
    onlineStoreSchema,
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: branding.brandCompactName,
      url: canonicalBase,
      description,
    },
  ];

  // Product-specific schema ONLY uses reviews genuinely attached to THIS product
  if (productSeo) {
    const productPriceNum = parseFloat(productSeo.priceNumeric) || 0;
    const effectiveShipping =
      freeThreshold > 0 && productPriceNum >= freeThreshold ? 0 : shippingRateNum;
    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: productSeo.title,
      image: [pageOgImage],
      description: productSeo.description || `${productSeo.title} — handcrafted in Marrakech, Morocco.`,
      sku: productSeo.sku,
      brand: {
        "@type": "Brand",
        name: productSeo.brand || branding.brandCompactName,
      },
      ...(productSeo.priceNumeric
        ? {
            offers: {
              "@type": "Offer",
              url: canonicalUrl,
              priceCurrency: productSeo.currency || "USD",
              price: productSeo.priceNumeric,
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/NewCondition",
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingRate: {
                  "@type": "MonetaryAmount",
                  value: effectiveShipping.toFixed(2),
                  currency: productSeo.currency || "USD",
                },
                shippingDestination: {
                  "@type": "DefinedRegion",
                  addressCountry: targetCountry,
                },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: {
                    "@type": "QuantitativeValue",
                    minValue: minHandling,
                    maxValue: maxHandling,
                    unitCode: "DAY",
                  },
                  transitTime: {
                    "@type": "QuantitativeValue",
                    minValue: minTransit,
                    maxValue: maxTransit,
                    unitCode: "DAY",
                  },
                },
              },
              hasMerchantReturnPolicy: returnPolicySchema,
            },
          }
        : {}),
    };
    if (productSeo.reviewSummary?.count > 0) {
      productSchema.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: Number(productSeo.reviewSummary.average).toFixed(1),
        reviewCount: productSeo.reviewSummary.count,
        bestRating: 5,
        worstRating: 1,
      };
      if (Array.isArray(productSeo.reviews) && productSeo.reviews.length > 0) {
        productSchema.review = productSeo.reviews.map((r) => ({
          "@type": "Review",
          author: { "@type": "Person", name: r.author },
          ...(r.datePublished ? { datePublished: r.datePublished } : {}),
          reviewBody: r.comment,
          reviewRating: {
            "@type": "Rating",
            ratingValue: r.rating,
            bestRating: 5,
            worstRating: 1,
          },
        }));
      }
    }
    structuredData.push(productSchema);
  }

  if (faqs.length > 0 && !productSeo) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    });
  }

  const wholesalePriceEstimate = productSeo?.priceNumeric
    ? (parseFloat(productSeo.priceNumeric) * 0.5).toFixed(2)
    : null;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={canonicalUrl} />
        <link rel="icon" type="image/png" href="/favicon.png" />

        {/* OpenGraph */}
        <meta property="og:type" content={productSeo ? "product" : "website"} />
        <meta property="og:site_name" content={branding.brandCompactName} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={pageOgImage} />

        {/* Twitter / X Cards */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={pageOgImage} />

        {/* Safe JSON-LD for Google & AI Search Engines */}
        {structuredData.map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
            }}
          />
        ))}

        {renderCustomHeadTags(customHeadHtml, { skipScripts: isPreviewHost })}
      </Head>

      {!productSeo && <h1 className="sr-only">{h1Text}</h1>}

      {/* SSR-visible Product Overview Card for /?product=SKU (crawlers & Shopping click-throughs) */}
      {showSsrProductCard && productSeo && (
        <section
          aria-label={productSeo.title}
          data-hbs-modal-blocking="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1450,
            background: isDark ? "rgba(10, 10, 14, 0.82)" : "rgba(20, 16, 12, 0.62)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          }}
        >
          <article
            style={{
              width: "min(780px, 96vw)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: isDark ? "#141418" : "#ffffff",
              color: isDark ? "#f5f5f4" : "#111111",
              borderRadius: "22px",
              border: isDark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "22px",
              padding: "24px",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setDismissedProductId(productSeo.id)}
              aria-label="Open in 3D view"
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                border: isDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid #e5e5e5",
                background: isDark ? "#23232c" : "#f7f7f7",
                color: isDark ? "#f5f5f4" : "#111",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              ×
            </button>

            <div
              style={{
                borderRadius: "16px",
                overflow: "hidden",
                background: isDark ? "#1c1c24" : "#f6f5f3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "260px",
                maxHeight: "380px",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pageOgImage}
                alt={productSeo.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", justifyContent: "center" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    padding: "4px 9px",
                    borderRadius: "6px",
                    background: isDark ? "rgba(59,35,20,0.5)" : "#f3ece4",
                    color: isDark ? "#e9d5c0" : "#3b2314",
                  }}
                >
                  {productSeo.brand}
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    padding: "4px 9px",
                    borderRadius: "6px",
                    background: isDark ? "rgba(22,163,74,0.2)" : "#ecfdf5",
                    color: isDark ? "#86efac" : "#15803d",
                  }}
                >
                  In Stock
                </span>
                <span
                  style={{
                    fontSize: "11.5px",
                    fontWeight: "600",
                    color: isDark ? "#a1a1aa" : "#666",
                  }}
                >
                  SKU: {productSeo.sku}
                </span>
              </div>

              <h1 style={{ margin: 0, fontSize: "22px", lineHeight: 1.28, fontWeight: "700", color: isDark ? "#f5f5f4" : "#111" }}>
                {productSeo.title}
              </h1>

              {productSeo.priceNumeric && (
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "24px", fontWeight: "800", color: isDark ? "#f5f5f4" : "#111" }}>
                    {formatUsd(productSeo.priceNumeric)}
                  </span>
                  {wholesalePriceEstimate && (
                    <span style={{ fontSize: "13px", fontWeight: "600", color: isDark ? "#d6b89c" : "#6b5546" }}>
                      Wholesale (50% off): {formatUsd(wholesalePriceEstimate)} · Min {formatUsd(100)} wholesale
                    </span>
                  )}
                </div>
              )}

              {productSeo.reviewSummary?.count > 0 && (
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#d97706" }}>
                  ★ {Number(productSeo.reviewSummary.average).toFixed(1)} ({productSeo.reviewSummary.count} verified reviews)
                </div>
              )}

              {productSeo.description && (
                <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.65, color: isDark ? "#d4d4d8" : "#444" }}>
                  {productSeo.description}
                </p>
              )}

              {productSeo.sizes?.length > 0 && (
                <div style={{ fontSize: "12.5px", color: isDark ? "#d4d4d8" : "#333" }}>
                  <strong>Available Sizes:</strong> {productSeo.sizes.join(", ")}
                </div>
              )}

              {productSeo.colors?.length > 0 && (
                <div style={{ fontSize: "12.5px", color: isDark ? "#d4d4d8" : "#333" }}>
                  <strong>Colors:</strong> {productSeo.colors.join(", ")}
                </div>
              )}

              <div style={{ fontSize: "12px", lineHeight: 1.5, color: isDark ? "#a1a1aa" : "#555", padding: "10px 12px", borderRadius: "10px", background: isDark ? "#1c1c23" : "#faf8f5", border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #eadfd2" }}>
                <strong>Shipping &amp; Returns:</strong> Flat {formatUsd(shippingRateNum)} express shipping · {minHandling}–{maxHandling} business days handling · {minTransit}–{maxTransit} business days transit via DHL/FedEx ·{" "}
                <Link href="/shipping-policy" style={{ color: isDark ? "#d6b89c" : "#3b2314", textDecoration: "underline" }}>
                  Shipping Policy
                </Link>{" "}
                ·{" "}
                <Link href="/return-policy" style={{ color: isDark ? "#d6b89c" : "#3b2314", textDecoration: "underline" }}>
                  14-Day Returns
                </Link>{" "}
                ·{" "}
                <Link href="/terms-of-service" style={{ color: isDark ? "#d6b89c" : "#3b2314", textDecoration: "underline" }}>
                  Terms
                </Link>{" "}
                ·{" "}
                <Link href="/contact" style={{ color: isDark ? "#d6b89c" : "#3b2314", textDecoration: "underline" }}>
                  Contact
                </Link>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "4px" }}>
                <button
                  type="button"
                  onClick={() => setDismissedProductId(productSeo.id)}
                  style={{
                    flex: "1 1 200px",
                    padding: "12px 18px",
                    borderRadius: "12px",
                    border: "none",
                    background: isDark ? "#f5f5f4" : "#111111",
                    color: isDark ? "#111111" : "#ffffff",
                    fontSize: "13.5px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  Select Variations &amp; Buy Now →
                </button>
                <Link
                  href="/"
                  onClick={() => setDismissedProductId(productSeo.id)}
                  style={{
                    padding: "12px 16px",
                    borderRadius: "12px",
                    border: isDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid #d4d4d8",
                    color: isDark ? "#f5f5f4" : "#111111",
                    textDecoration: "none",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  Browse Full Catalog
                </Link>
              </div>
            </div>
          </article>
        </section>
      )}

      <ShoeGrid initialContent={initialContent} initialProductKey={productSeo?.id || ""} />
    </>
  );
}
