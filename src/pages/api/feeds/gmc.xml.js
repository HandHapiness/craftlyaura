// src/pages/api/feeds/gmc.xml.js
// Live Google Merchant Center (GMC) product feed honoring per-product gmcEnabled toggles,
// accurate per-product taxonomy, gender, age_group, color, size, material, identifier_exists, and shipping/transit times.
import { getRuntimeIntegrations } from "@/lib/integrationsStore";
import { getProductsLive } from "@/lib/productsStore";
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

function parsePriceNumber(raw) {
  const num = parseFloat(String(raw || "").replace(/[^0-9.,-]/g, "").replace(",", "."));
  return Number.isFinite(num) && num > 0 ? num : null;
}

function normalizeColorName(raw) {
  const cleaned = String(raw || "").trim();
  if (!cleaned || cleaned.toLowerCase() === "other" || cleaned.toLowerCase() === "none") return "";
  if (cleaned.toLowerCase() === "naturel") return "Natural";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function classifyProductForGmc(p) {
  const title = String(p.title || "").toLowerCase();
  const brand = String(p.brand || "").toLowerCase();
  const desc = String(p.description || "").toLowerCase();
  const haystack = `${title} ${desc}`;

  // 1. Serving trays -> Kitchen & Dining Serveware
  if (title.includes("serving tray") || title.includes("tray")) {
    return {
      category: "Home & Garden > Kitchen & Dining > Tableware > Serveware > Serving Trays",
      productType: "Moroccan Home > Serving Trays",
      isApparel: false,
      isFootwear: false,
      defaultSize: "Nested Set",
    };
  }

  // 2. Decorative tassels -> Crafting Materials
  if (title.includes("tassel")) {
    return {
      category: "Arts & Entertainment > Hobbies & Creative Arts > Arts & Crafts > Crafting Materials",
      productType: "Moroccan Home > Decorative Tassels",
      isApparel: false,
      isFootwear: false,
      defaultSize: "8 cm",
    };
  }

  // 3. Leather journal -> Notebooks & Notepads
  if (title.includes("journal") || title.includes("notebook")) {
    return {
      category: "Office Supplies > General Office Supplies > Notebooks & Notepads",
      productType: "Moroccan Bags > Leather Journals",
      isApparel: false,
      isFootwear: false,
      defaultSize: "Standard A5",
    };
  }

  // 4. Straw sun hat -> Hats
  if (title.includes("hat")) {
    return {
      category: "Apparel & Accessories > Clothing Accessories > Hats",
      productType: "Moroccan Bags > Straw Sun Hats",
      isApparel: true,
      isFootwear: false,
      defaultSize: "One Size",
    };
  }

  // 5. Footwear (babouche, mules, sandals, slippers)
  if (
    brand.includes("footwear") ||
    title.includes("babouche") ||
    title.includes("slipper") ||
    title.includes("mule") ||
    title.includes("sandal") ||
    title.includes("chausson")
  ) {
    const category = title.includes("sandal")
      ? "Apparel & Accessories > Shoes > Sandals"
      : "Apparel & Accessories > Shoes";
    return {
      category,
      productType: "Moroccan Footwear > Handmade Leather Babouche & Slippers",
      isApparel: true,
      isFootwear: true,
      defaultSize: "EU 39",
    };
  }

  // 6. Duffle bags
  if (title.includes("duffle") || title.includes("duffel")) {
    return {
      category: "Luggage & Bags > Duffel Bags",
      productType: "Moroccan Bags > Leather Duffle Bags",
      isApparel: true,
      isFootwear: false,
      defaultSize: "One Size",
    };
  }

  // 6b. Brass Lanterns & Chandeliers
  if (
    brand.includes("brass lantern") ||
    title.includes("lantern") ||
    title.includes("chandelier") ||
    title.includes("pendant") ||
    title.includes("triyat")
  ) {
    return {
      category: "Home & Garden > Lighting > Lamps",
      productType: "Moroccan Brass Lanterns > Hand-Pierced Brass Lighting",
      isApparel: false,
      isFootwear: false,
      defaultSize: "Standard",
    };
  }

  // 6c. Brass Decor (mirrors, vases, candlesticks, trays)
  if (brand.includes("brass decor") || title.includes("brass") || title.includes("copper")) {
    return {
      category: "Home & Garden > Decor",
      productType: "Moroccan Brass Decor > Artisanal Brassware",
      isApparel: false,
      isFootwear: false,
      defaultSize: "Standard",
    };
  }

  // 6d. Rugs & Carpets (Zarabi, Beni Ourain, Azilal, Boujad)
  if (brand.includes("rug") || title.includes("rug") || title.includes("carpet") || title.includes("kilim") || title.includes("beni ourain") || title.includes("zarabi")) {
    return {
      category: "Home & Garden > Decor > Rugs",
      productType: "Moroccan Rugs > Handwoven Wool Rugs",
      isApparel: false,
      isFootwear: false,
      defaultSize: "160 x 230 cm",
    };
  }

  // 6e. Poufs & Ottomans (Boufat)
  if (brand.includes("pouf") || title.includes("pouf") || title.includes("ottoman")) {
    return {
      category: "Furniture > Ottomans",
      productType: "Moroccan Poufs > Genuine Leather Ottomans",
      isApparel: false,
      isFootwear: false,
      defaultSize: "50 x 30 cm",
    };
  }

  // 6f. Moroccan Kitchen & Cuisine Pantry / Cookware
  if (brand.includes("kitchen") || title.includes("tagine") || title.includes("tajine") || title.includes("teapot") || title.includes("argan oil") || title.includes("amlou") || title.includes("saffron") || title.includes("honey") || title.includes("olive oil")) {
    const isFood = title.includes("argan oil") || title.includes("amlou") || title.includes("saffron") || title.includes("honey") || title.includes("olive oil") || title.includes("spice");
    return {
      category: isFood
        ? "Food, Beverages & Tobacco > Food Items"
        : "Home & Garden > Kitchen & Dining > Cookware & Bakeware",
      productType: isFood ? "Moroccan Kitchen > Artisan Pantry" : "Moroccan Kitchen > Traditional Tableware & Cookware",
      isApparel: false,
      isFootwear: false,
      defaultSize: "Standard",
    };
  }

  // 7. Moroccan Home Baskets (storage / mini reed baskets without tote bag handles)
  if (
    brand.includes("home") &&
    !title.includes("tote") &&
    !title.includes("handbag") &&
    !title.includes("bag")
  ) {
    return {
      category: "Home & Garden > Household Supplies > Storage & Organization > Baskets",
      productType: "Moroccan Home > Handwoven Straw Baskets",
      isApparel: false,
      isFootwear: false,
      defaultSize: "One Size",
    };
  }

  // 8. Straw Tote Bags, Crossbody, Market Baskets -> Handbags
  return {
    category: "Apparel & Accessories > Handbags, Wallets & Cases > Handbags",
    productType:
      brand.includes("home")
        ? "Moroccan Home > Market Baskets & Totes"
        : "Moroccan Bags > Straw Tote Bags & Leather Handbags",
    isApparel: true,
    isFootwear: false,
    defaultSize: "One Size",
    haystack,
  };
}

function inferGender(p, info) {
  if (!info.isApparel) return "";
  const title = String(p.title || "").toLowerCase();
  const desc = String(p.description || "").toLowerCase();
  const combined = `${title} ${desc}`;
  if (combined.includes("unisex") || title.includes("duffle")) return "unisex";
  if (/\bmen('?s)?\b/.test(combined) && !combined.includes("women")) return "male";
  if (
    title.includes("babouche") &&
    (combined.includes("eu 42") || combined.includes("eu 43") || combined.includes("eu 44"))
  ) {
    return "unisex";
  }
  return "female";
}

function inferColors(p) {
  const found = [];
  const pushColor = (val) => {
    const norm = normalizeColorName(val);
    if (norm && !found.some((c) => c.toLowerCase() === norm.toLowerCase())) {
      found.push(norm);
    }
  };

  if (Array.isArray(p?.variations?.colors)) {
    for (const c of p.variations.colors) {
      pushColor(typeof c === "string" ? c : c?.name);
    }
  }
  pushColor(p.primary_color);

  const text = `${p.title || ""} ${p.description || ""}`.toLowerCase();
  const colorKeywords = [
    ["black", "Black"],
    ["noir", "Black"],
    ["yellow", "Yellow"],
    ["blue", "Blue"],
    ["gold", "Gold"],
    ["white", "White"],
    ["pink", "Pink"],
    ["red", "Red"],
    ["green", "Green"],
    ["brown", "Brown"],
    ["tan", "Tan"],
    ["beige", "Beige"],
    ["multicolor", "Multicolor"],
    ["natural", "Natural"],
    ["straw", "Natural"],
    ["palm leaf", "Natural"],
    ["raffia", "Natural"],
    ["reed", "Natural"],
    ["seagrass", "Natural"],
  ];
  for (const [kw, label] of colorKeywords) {
    if (text.includes(kw)) pushColor(label);
  }

  if (found.length === 0) found.push("Natural");
  return found.slice(0, 3).join("/").slice(0, 100);
}

function inferSize(p, info) {
  const sizes = Array.isArray(p?.variations?.sizes)
    ? p.variations.sizes
        .map((s) => String(s?.label || s?.abbr || "").trim())
        .filter(Boolean)
    : [];
  if (sizes.length > 0) {
    if (info.isFootwear) {
      return sizes[0].slice(0, 100);
    }
    return sizes.slice(0, 4).join("/").slice(0, 100);
  }
  return info.defaultSize || "One Size";
}

function inferMaterial(p) {
  const text = `${p.title || ""} ${p.description || ""}`.toLowerCase();
  const mats = [];
  if (text.includes("leather") || text.includes("cuir")) mats.push("Leather");
  if (text.includes("palm leaf")) mats.push("Palm Leaf");
  else if (text.includes("straw") || text.includes("wicker")) mats.push("Straw");
  if (text.includes("raffia")) mats.push("Raffia");
  if (text.includes("seagrass")) mats.push("Seagrass");
  if (text.includes("reed")) mats.push("Reed");
  if (text.includes("rayon")) mats.push("Rayon");
  if (text.includes("wool")) mats.push("Wool");
  if (text.includes("brass")) mats.push("Brass");
  if (text.includes("copper")) mats.push("Copper");
  if (text.includes("clay") || text.includes("terracotta")) mats.push("Clay");
  if (text.includes("ceramic")) mats.push("Ceramic");
  return mats.slice(0, 3).join("/");
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).send("Method not allowed");
  }

  try {
    const [rt, { products }, contentWrap] = await Promise.all([
      getRuntimeIntegrations({ force: true }),
      getProductsLive(),
      getContentLive().catch(() => ({ content: null })),
    ]);

    const branding = sanitizeBranding(contentWrap?.content?.header);
    const gmc = rt.gmc || {};
    const seo = rt.seo || {};
    const baseUrl = String(seo.canonicalBaseUrl || "https://www.craftlyaura.com").replace(/\/+$/, "");
    const currency = String(gmc.currency || "USD").toUpperCase();

    const gmcCountry = String(gmc.targetCountry || gmc.country || "US").toUpperCase().slice(0, 2);
    const shippingService = String(gmc.shippingService || "DHL / FedEx International Express").trim();
    const flatShippingPrice = Number.isFinite(Number(gmc.shippingPrice)) && Number(gmc.shippingPrice) >= 0
      ? Number(gmc.shippingPrice)
      : 15;
    const freeThreshold = Number.isFinite(Number(gmc.freeShippingThreshold)) && Number(gmc.freeShippingThreshold) > 0
      ? Number(gmc.freeShippingThreshold)
      : 0;
    const minHandling = Number.isFinite(Number(gmc.minHandlingDays)) ? Number(gmc.minHandlingDays) : 3;
    const maxHandling = Number.isFinite(Number(gmc.maxHandlingDays)) ? Number(gmc.maxHandlingDays) : 5;
    const minTransit = Number.isFinite(Number(gmc.minTransitDays)) ? Number(gmc.minTransitDays) : 3;
    const maxTransit = Number.isFinite(Number(gmc.maxTransitDays)) ? Number(gmc.maxTransitDays) : 7;

    const items = (gmc.enabled === false ? [] : (Array.isArray(products) ? products : []))
      .filter((p) => {
        if (p.status === "draft") return false;
        if (p.gmcEnabled !== true) return false;
        return Boolean(p.title && parsePriceNumber(p.price) && p.image_url);
      })
      .map((p, idx) => {
        const numPrice = parsePriceNumber(p.price);
        const id = String(p.sku || p.id || `CA-ITEM-${idx + 1}`).trim();
        const price = `${numPrice.toFixed(2)} ${currency}`;
        const image = String(p.image_url).startsWith("http")
          ? p.image_url
          : `${baseUrl}${String(p.image_url).startsWith("/") ? "" : "/"}${p.image_url}`;
        // Always point directly to our own canonical product landing page (never third-party links)
        const link = `${baseUrl}/?product=${encodeURIComponent(id)}`;
        const cleanTitle = String(p.title)
          .replace(/\s*\|\s*/g, " - ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 150);
        const desc = String(
          p.description || `${cleanTitle} - Handcrafted in Marrakech, Morocco by master artisans.`
        )
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 4900);
        const additionalImgs = Array.isArray(p.gallery)
          ? p.gallery
              .filter((u) => u && u !== p.image_url)
              .slice(0, 10)
              .map((u) =>
                String(u).startsWith("http")
                  ? u
                  : `${baseUrl}${String(u).startsWith("/") ? "" : "/"}${u}`
              )
          : [];

        const info = classifyProductForGmc(p);
        const gender = inferGender(p, info);
        const color = inferColors(p);
        const size = inferSize(p, info);
        const material = inferMaterial(p);
        const itemShipping =
          freeThreshold > 0 && numPrice >= freeThreshold ? 0 : flatShippingPrice;

        return `    <item>
      <g:id>${escapeXml(id)}</g:id>
      <g:title>${escapeXml(cleanTitle)}</g:title>
      <g:description>${escapeXml(desc)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(image)}</g:image_link>
${additionalImgs.map((u) => `      <g:additional_image_link>${escapeXml(u)}</g:additional_image_link>`).join("\n")}
      <g:availability>in_stock</g:availability>
      <g:price>${escapeXml(price)}</g:price>
      <g:brand>${escapeXml(replaceBrandText(gmc.defaultBrand || branding.brandCompactName || "CraftlyAura", branding))}</g:brand>
      <g:condition>${escapeXml(gmc.defaultCondition || "new")}</g:condition>
      <g:identifier_exists>false</g:identifier_exists>
      <g:google_product_category>${escapeXml(info.category)}</g:google_product_category>
      <g:product_type>${escapeXml(info.productType)}</g:product_type>${
        info.isApparel
          ? `\n      <g:age_group>adult</g:age_group>\n      <g:gender>${escapeXml(gender || "female")}</g:gender>`
          : ""
      }${
        color ? `\n      <g:color>${escapeXml(color)}</g:color>` : ""
      }${
        size ? `\n      <g:size>${escapeXml(size)}</g:size>` : ""
      }${
        material ? `\n      <g:material>${escapeXml(material)}</g:material>` : ""
      }
      <g:shipping>
        <g:country>${escapeXml(gmcCountry)}</g:country>
        <g:service>${escapeXml(shippingService)}</g:service>
        <g:price>${itemShipping.toFixed(2)} ${escapeXml(currency)}</g:price>
        <g:min_handling_time>${minHandling}</g:min_handling_time>
        <g:max_handling_time>${maxHandling}</g:max_handling_time>
        <g:min_transit_time>${minTransit}</g:min_transit_time>
        <g:max_transit_time>${maxTransit}</g:max_transit_time>
      </g:shipping>
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(replaceBrandText(seo.siteTitle || branding.brandCompactName, branding))}</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(replaceBrandText(seo.metaDescription || "Handmade Moroccan leather sandals, bags, and decor", branding))}</description>
${items}
  </channel>
</rss>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).send(xml);
  } catch (err) {
    console.error("GMC feed error:", err);
    return res.status(500).send("Failed to generate GMC feed");
  }
}
