// src/pages/faq.js
import Head from "next/head";
import Link from "next/link";
import { useMemo, useState } from "react";
import PolicyLayout from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";

const CATEGORIES = [
  "All",
  "About & Quality",
  "Photos & Branding",
  "Shipping & Delivery",
  "Products & Sizing",
  "Wholesale & Partners",
  "Payments & Security",
  "Returns & Support",
  "Care & Maintenance",
];

export default function FaqPage() {
  const { t, isDark, replaceBrand, businessInfo, gmcShipping, formatUsd } = useStorefront();
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [openIdx, setOpenIdx] = useState(0);

  const supportEmail = businessInfo?.email || "contact@craftlyaura.com";
  const supportPhone = String(businessInfo?.phone || "").trim();
  const flatShipping = Number.isFinite(Number(gmcShipping?.shippingPrice)) ? Number(gmcShipping.shippingPrice) : 15;
  const minTransit = Number.isFinite(Number(gmcShipping?.minTransitDays)) ? Number(gmcShipping.minTransitDays) : 3;
  const maxTransit = Number.isFinite(Number(gmcShipping?.maxTransitDays)) ? Number(gmcShipping.maxTransitDays) : 7;

  const faqItems = useMemo(
    () => [
      {
        category: "About & Quality",
        q: "Who is CraftlyAura and where are your products made?",
        a: "Established in 2018 and registered in the United States as CraftlyAura LLC, our founding craft workshop, sourcing studio, and live customer support team are based directly in Marrakech, Morocco. Every leather sandal, babouche slipper, woven straw tote, Berber rug, leather pouf, brass lantern, and kitchen piece is crafted and finished by master Moroccan artisans (maâlems) in small batches.",
      },
      {
        category: "About & Quality",
        q: "Are your leather sandals, babouches, and straw bags genuinely handmade?",
        a: "Yes — 100% handmade by Moroccan artisans. Because each piece is woven, cut, stitched, or embroidered by hand from natural leather, palm leaf, straw, and seagrass, minor variations in weave, stitching, tone, or exact dimensions are natural hallmarks of authentic craftsmanship.",
      },
      {
        category: "Photos & Branding",
        q: "Are product photos representative of the physical handcrafted items?",
        a: "Yes. Every product listing showcases real photography of our handmade leather, straw, and woven designs prepared in our studio. Because natural materials such as genuine leather, palm leaf, and raffia vary subtly from batch to batch, each physical piece retains the exact design, materials, and proportions shown while carrying unique handmade character.",
      },
      {
        category: "Photos & Branding",
        q: "Will my order arrive with the CraftlyAura website logo on it?",
        a: "No. All physical products ship clean and unbranded — with zero website logo or watermark — making them ready for personal gifting or direct display inside your own boutique.",
      },
      {
        category: "Photos & Branding",
        q: "Can you add my own brand logo (private label / custom embossing)?",
        a: "Yes! We offer custom/private-label logo embossing or stamping on eligible products for an additional fee. Pricing depends on your logo’s shape, size, and material requirements. Send your logo via our Become a Partner page for a tailored quote.",
      },
      {
        category: "Shipping & Delivery",
        q: "Where do you ship from, what are the shipping rates, and how long does delivery take?",
        a: `All orders dispatch directly from our Marrakech, Morocco workshops via ${gmcShipping?.shippingService || "DHL / FedEx International Express"} to the USA, UK, Europe, Canada, Australia, and worldwide. Standard flat-rate express shipping is ${formatUsd(flatShipping)}, with an estimated carrier transit time of ${minTransit}–${maxTransit} business days after dispatch.`,
      },
      {
        category: "Shipping & Delivery",
        q: "How fast do you process and ship orders (Fulfillment vs. Handling Time)?",
        a: "Fulfillment time for in-stock items is 1–3 business days (Monday–Friday, excluding Moroccan and international public holidays). Standard handling time is 3–5 business days for orders of 1–20 units. For wholesale bulk orders exceeding 20 units, handling time is 10–15 business days so our Marrakech artisans can craft, finish, and inspect every item properly.",
      },
      {
        category: "Shipping & Delivery",
        q: "Will I receive a tracking number?",
        a: "Yes. As soon as your parcel is handed to DHL or FedEx, we add the tracking number to your order so you can follow delivery end-to-end. You will also receive an automatic email notification whenever your order status or tracking number updates.",
      },
      {
        category: "Shipping & Delivery",
        q: "Are customs duties, VAT, or import taxes included?",
        a: "Because parcels ship internationally from Morocco, destination countries (US, UK, EU, etc.) may charge local import duties, VAT, or customs clearance fees depending on local regulations. These charges are paid by the recipient unless explicitly included at checkout.",
      },
      {
        category: "Products & Sizing",
        q: "What sizes and dimensions are available for bags and footwear?",
        a: "Many bags (such as our woven leather duffle) come in multiple sizes, and mini totes such as the Daisy MOM Straw Tote measure approx. 25 × 15 × 11 cm. Always check the product description and size selector before clicking Buy Now. If a product has size or color variations, you will be prompted to select one before checkout.",
      },
      {
        category: "Products & Sizing",
        q: "Can I request custom colors, embroidery names, or special sizes?",
        a: "Yes! On eligible products you will see a personalization/custom note field right next to the variation selector. Note that custom or personalized orders are made to order and are non-returnable.",
      },
      {
        category: "Products & Sizing",
        q: "What materials are used in your baskets, serving trays, and tassels?",
        a: "We craft our bags and baskets from natural palm leaf, woven straw, and durable seagrass with braided or genuine leather handles, accented on select lines with pink wool embroidery, sequins, or silky rayon decorative tassels.",
      },
      {
        category: "Wholesale & Partners",
        q: "Is there a minimum order? How does your 50% off wholesale program work?",
        a: `Regular retail buyers have NO minimum order — you can purchase a single unit (1 item) at the regular retail price shown on the product card. To unlock our 50% off direct wholesale discount on this website, the minimum order is ${formatUsd(100)} calculated at wholesale price (${formatUsd(200)} retail value).`,
      },
      {
        category: "Wholesale & Partners",
        q: "Do you offer a CSV product feed with clean images for retailers?",
        a: "Yes! Retail partners can request a ready-to-import CSV catalog file containing product titles, SKUs, descriptions, retail & wholesale prices, and direct links to clean, un-watermarked main and gallery images via our Become a Partner page.",
      },
      {
        category: "Wholesale & Partners",
        q: "How do returns and refunds work on CraftlyAura?",
        a: `Unused, eligible items ordered directly on this website may be requested for return within 14 days of delivery by emailing ${supportEmail} with your order number. Original outbound shipping fees are non-refundable once dispatched, and customized or bulk wholesale reorders are non-returnable unless damaged or defective on arrival.`,
      },
      {
        category: "Payments & Security",
        q: "Which payment methods do you accept?",
        a: "We accept secure credit and debit card payments via Stripe (plus Apple Pay / Google Pay where available), and PayPal when enabled. Before redirecting to checkout, we collect your name, email, phone number, and shipping address to keep delivery accurate.",
      },
      {
        category: "Payments & Security",
        q: "Are my card details stored on CraftlyAura servers?",
        a: "Never. Full credit/debit card numbers and CVV codes never touch our servers. Even when you save a payment method inside your Account tab, it is vaulted directly by Stripe and only the card brand and last 4 digits are displayed.",
      },
      {
        category: "Returns & Support",
        q: "What if my order arrives damaged, defective, or missing an item?",
        a: `Email ${supportEmail}${supportPhone ? ` or call ${supportPhone}` : ""} within 14 days of delivery with your order number, photos, and item counts, or submit a request inside the Report an Issue tab in your Account so we can arrange a refund or replacement promptly.`,
      },
      {
        category: "Care & Maintenance",
        q: "How should I care for handmade Moroccan leather and straw pieces?",
        a: "Keep straw, raffia, and seagrass items dry and wipe gently with a soft dry or lightly damp cloth; store stuffed lightly with tissue paper to hold their shape. For leather sandals, babouches, and duffles, condition occasionally with neutral leather balm and avoid soaking in water. A mild natural leather or straw scent is normal and fades quickly in fresh air.",
      },
      {
        category: "Payments & Security",
        q: "Why do I need to check a policy confirmation box before checkout?",
        a: "Before proceeding to payment, every buyer confirms they have read and accept our Shipping Policy and Return Policy — including the 3–5 business day standard handling time, 10–15 business day bulk handling time (over 20 units), and carrier transit schedule — so expectations are clear before ordering.",
      },
    ],
    [supportEmail, supportPhone, gmcShipping?.shippingService, formatUsd, flatShipping, minTransit, maxTransit]
  );

  const brandedItems = useMemo(
    () =>
      faqItems.map((item) => ({
        ...item,
        q: replaceBrand(item.q),
        a: replaceBrand(item.a),
      })),
    [faqItems, replaceBrand]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return brandedItems.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [brandedItems, activeCategory, search]);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: brandedItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <PolicyLayout
      title={t("faq.title")}
      subtitle={t("faq.subtitle")}
      lastUpdated="December 26, 2026"
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>

      {/* Search + Category filter */}
      <div style={{ marginBottom: "22px", display: "grid", gap: "12px" }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions (shipping, wholesale, leather, returns, logo...)"
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: "12px",
            border: isDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid rgba(0,0,0,0.14)",
            background: isDark ? "#1d1d24" : "#fff",
            color: isDark ? "#f5f5f4" : "#1a1a1a",
            fontSize: "14px",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
        <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setOpenIdx(0);
                }}
                style={{
                  padding: "6px 13px",
                  borderRadius: "999px",
                  border: active
                    ? "1px solid #3b2314"
                    : isDark
                    ? "1px solid rgba(255,255,255,0.14)"
                    : "1px solid rgba(0,0,0,0.14)",
                  background: active ? "#3b2314" : isDark ? "#1d1d24" : "#fff",
                  color: active ? "#f8f3ed" : isDark ? "#d4d4d8" : "#333",
                  fontSize: "12px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                {cat === "All" ? t("col.all") : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion List */}
      <div style={{ display: "grid", gap: "10px" }}>
        {filtered.length === 0 ? (
          <div style={{ background: isDark ? "#1b1b22" : "#fff", borderRadius: "14px", padding: "28px", textAlign: "center", color: isDark ? "#a1a1aa" : "#666" }}>
            No questions match your search.
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                style={{
                  background: isDark ? "#1b1b22" : "#fff",
                  border: isOpen
                    ? isDark
                      ? "1px solid rgba(214,184,156,0.45)"
                      : "1px solid rgba(59,35,20,0.35)"
                    : isDark
                    ? "1px solid rgba(255,255,255,0.08)"
                    : "1px solid rgba(0,0,0,0.08)",
                  borderRadius: "14px",
                  overflow: "hidden",
                  boxShadow: isOpen ? "0 6px 20px rgba(0,0,0,0.08)" : "0 2px 8px rgba(0,0,0,0.02)",
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "16px 20px",
                    background: "transparent",
                    border: "none",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    cursor: "pointer",
                    color: isDark ? "#f5f5f4" : "#1a1a1a",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "10.5px",
                        fontWeight: "700",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: isDark ? "#d6b89c" : "#8a6c56",
                        marginBottom: "3px",
                      }}
                    >
                      {item.category}
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: "600", lineHeight: "1.4" }}>
                      {item.q}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: "20px",
                      fontWeight: "400",
                      color: isDark ? "#d6b89c" : "#3b2314",
                      flexShrink: 0,
                      width: "24px",
                      textAlign: "center",
                    }}
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div
                    style={{
                      padding: "0 20px 18px",
                      fontSize: "14px",
                      lineHeight: "1.7",
                      color: isDark ? "#d4d4d8" : "#444",
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom CTA */}
      <div
        style={{
          marginTop: "28px",
          background: isDark ? "#1c1a19" : "#faf8f5",
          border: isDark ? "1px solid rgba(214,184,156,0.22)" : "1px solid rgba(59,35,20,0.12)",
          borderRadius: "16px",
          padding: "22px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <strong style={{ fontSize: "15px", color: isDark ? "#f5f5f4" : "#2c1a0e" }}>Still have a question?</strong>
          <div style={{ fontSize: "13px", color: isDark ? "#a1a1aa" : "#666", marginTop: "3px" }}>
            Reach us at {supportEmail}{supportPhone ? ` · ${supportPhone}` : ""} or submit a partnership request.
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <Link
            href="/reviews"
            style={{
              padding: "9px 16px",
              borderRadius: "999px",
              background: isDark ? "#23232c" : "#fff",
              border: isDark ? "1px solid rgba(214,184,156,0.28)" : "1px solid rgba(59,35,20,0.22)",
              color: isDark ? "#f5f5f4" : "#2c1a0e",
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            {t("nav.reviews")}
          </Link>
          <Link
            href="/become-a-partner"
            style={{
              padding: "9px 18px",
              borderRadius: "999px",
              background: "#3b2314",
              color: "#f8f3ed",
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            {t("nav.becomePartner")}
          </Link>
        </div>
      </div>
    </PolicyLayout>
  );
}
