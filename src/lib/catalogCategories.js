// src/lib/catalogCategories.js
// Central category definitions, alias auto-routing, admin category merging,
// and storefront visibility rules (minimum 5 active products per category tab).

export const MIN_STOREFRONT_CATEGORY_COUNT = 5;

export const PRECONFIGURED_CATEGORIES = [
  {
    id: "footwear",
    name: "Footwear",
    brand: "Moroccan Footwear",
    aliases: [
      "footwear",
      "moroccan footwear",
      "babouche",
      "babouches",
      "sandal",
      "sandals",
      "slipper",
      "slippers",
      "mule",
      "mules",
      "shoe",
      "shoes",
      "chausson",
      "belgha",
    ],
  },
  {
    id: "bags",
    name: "Bags & Backpacks",
    brand: "Moroccan Bags",
    aliases: [
      "bags",
      "bags & backpacks",
      "moroccan bags",
      "bag",
      "tote",
      "totes",
      "backpack",
      "backpacks",
      "clutch",
      "purse",
      "handbag",
      "handbags",
      "crossbody",
      "duffle",
      "duffel",
    ],
  },
  {
    id: "baskets",
    name: "Baskets & Decor",
    brand: "Moroccan Home",
    aliases: [
      "baskets",
      "baskets & decor",
      "moroccan home",
      "basket",
      "home",
      "planter",
      "planters",
      "storage",
      "wall",
      "woven decor",
    ],
  },
  {
    id: "rugs",
    name: "Rugs",
    brand: "Moroccan Rugs",
    aliases: [
      "rugs",
      "rug",
      "moroccan rugs",
      "moroccan rug",
      "zarabi",
      "zrabia",
      "zerbia",
      "zarbia",
      "zrabya",
      "carpet",
      "carpets",
      "kilim",
      "kilims",
      "azilal",
      "beni ourain",
      "beni-ourain",
      "boujad",
      "tapis",
      "زرابي",
      "زربية",
    ],
  },
  {
    id: "poufs",
    name: "Poufs",
    brand: "Moroccan Poufs",
    aliases: [
      "poufs",
      "pouf",
      "moroccan poufs",
      "moroccan pouf",
      "boufat",
      "boufa",
      "bouf",
      "pouff",
      "pouffe",
      "pouffes",
      "ottoman",
      "ottomans",
      "leather pouf",
      "floor cushion",
      "بوفات",
      "بوف",
    ],
  },
  {
    id: "brass-lanterns",
    name: "Brass Lanterns",
    brand: "Moroccan Brass Lanterns",
    aliases: [
      "brass lanterns",
      "brass lantern",
      "moroccan brass lanterns",
      "triyat",
      "triya",
      "tria",
      "triyat dyal n7as",
      "chandelier",
      "chandeliers",
      "lantern",
      "lanterns",
      "brass lamp",
      "brass pendant",
      "pendant light",
      "pendant lamp",
      "pierced lantern",
      "fanous",
      "lustre",
      "تريات",
      "ثريات",
    ],
  },
  {
    id: "brass-decor",
    name: "Brass Decor",
    brand: "Moroccan Brass Decor",
    aliases: [
      "brass decor",
      "moroccan brass decor",
      "brass",
      "brassware",
      "copper",
      "n7as",
      "nhas",
      "nahas",
      "brass tray",
      "brass mirror",
      "brass bowl",
      "brass carafe",
      "brass vase",
      "brass candle",
      "laiton",
      "نحاس",
    ],
  },
  {
    id: "moroccan-kitchen",
    name: "Moroccan Kitchen",
    brand: "Moroccan Kitchen",
    aliases: [
      "moroccan kitchen",
      "kitchen",
      "moroccan cuisine",
      "cuisine",
      "tagine",
      "tajine",
      "couscoussier",
      "teapot",
      "berrad",
      "tea glass",
      "tea glasses",
      "mint tea",
      "cookware",
      "kitchenware",
      "tableware",
      "serving dish",
      "serving bowl",
      "ceramic bowl",
      "argan oil",
      "amlou",
      "saffron",
      "honey",
      "olive oil",
      "spices",
      "mortar",
      "كوزينة",
      "مطبخ",
    ],
  },
];

// Ordering for inference rules (more specific categories checked before broad fallbacks)
const INFERENCE_ORDER = [
  "brass-lanterns",
  "brass-decor",
  "rugs",
  "poufs",
  "moroccan-kitchen",
  "footwear",
  "bags",
  "baskets",
];

function slugifyId(text) {
  return (
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "custom"
  );
}

function cleanText(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function escapeRegExp(str) {
  return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesAliasPhrase(haystack, alias) {
  if (!haystack || !alias) return false;
  // Arabic / non-Latin scripts often attach definite articles (e.g. ال + زرابي)
  if (/[^\u0000-\u007f]/.test(alias)) {
    return haystack.includes(alias);
  }
  const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(alias)}(?:$|[^a-z0-9])`, "i");
  return re.test(haystack);
}

/**
 * Resolve raw category/brand input (plus optional title/description) into a canonical brand key
 * so any item tagged with Rugs, Zarabi, Poufs, Boufat, Brass Lanterns, Triyat, Brass Decor, N7as,
 * or Moroccan Kitchen routes automatically into that exact category.
 */
export function normalizeProductCategory(
  rawCategory,
  title = "",
  description = "",
  customCategories = []
) {
  const rawClean = cleanText(rawCategory);

  if (rawClean && Array.isArray(customCategories) && customCategories.length > 0) {
    for (const c of customCategories) {
      if (!c || c.brand === "all") continue;
      if (cleanText(c.brand) === rawClean || cleanText(c.name) === rawClean) {
        return String(c.brand || c.name).trim();
      }
    }
  }

  if (rawClean) {
    for (const id of INFERENCE_ORDER) {
      const cat = PRECONFIGURED_CATEGORIES.find((c) => c.id === id);
      if (!cat) continue;
      if (
        cleanText(cat.brand) === rawClean ||
        cleanText(cat.name) === rawClean ||
        cleanText(cat.id) === rawClean ||
        cat.aliases.some((alias) => alias === rawClean)
      ) {
        return cat.brand;
      }
    }

    for (const id of INFERENCE_ORDER) {
      const cat = PRECONFIGURED_CATEGORIES.find((c) => c.id === id);
      if (!cat) continue;
      if (cat.aliases.some((alias) => matchesAliasPhrase(rawClean, alias))) {
        return cat.brand;
      }
    }
  }

  const haystack = cleanText(`${rawCategory || ""} ${title || ""} ${description || ""}`);
  if (haystack) {
    for (const id of INFERENCE_ORDER) {
      const cat = PRECONFIGURED_CATEGORIES.find((c) => c.id === id);
      if (!cat) continue;
      if (cat.aliases.some((alias) => matchesAliasPhrase(haystack, alias))) {
        return cat.brand;
      }
    }
  }

  if (rawCategory && String(rawCategory).trim() && rawClean !== "other") {
    return String(rawCategory).trim();
  }
  return "Moroccan Footwear";
}

export function getCategoryMetaByBrandOrName(value) {
  const clean = cleanText(value);
  if (!clean) return null;
  for (const cat of PRECONFIGURED_CATEGORIES) {
    if (
      cleanText(cat.brand) === clean ||
      cleanText(cat.name) === clean ||
      cleanText(cat.id) === clean ||
      cat.aliases.includes(clean)
    ) {
      return cat;
    }
  }
  return null;
}

export function mergeAdminCategories(cmsCollections = []) {
  const list = [];
  const seenBrands = new Set();

  if (Array.isArray(cmsCollections)) {
    for (const raw of cmsCollections) {
      if (!raw || raw.brand === "all" || cleanText(raw.name) === "all products") continue;
      const matched = getCategoryMetaByBrandOrName(raw.brand || raw.name);
      const brand = String(raw.brand || matched?.brand || raw.name || "").trim();
      const name = String(raw.name || matched?.name || brand).trim();
      if (!brand) continue;
      const key = cleanText(brand);
      if (seenBrands.has(key)) continue;
      seenBrands.add(key);
      list.push({
        id: matched?.id || slugifyId(brand),
        name,
        brand,
        aliases: matched?.aliases || [cleanText(name), key],
      });
    }
  }

  for (const pre of PRECONFIGURED_CATEGORIES) {
    const key = cleanText(pre.brand);
    if (!seenBrands.has(key)) {
      seenBrands.add(key);
      list.push({ ...pre });
    }
  }

  return list;
}

export function matchesProductCategory(product, categoryDef) {
  if (!product || !categoryDef) return false;
  const prodBrandRaw = cleanText(product.brand || product.category || "");
  const catBrandClean = cleanText(categoryDef.brand);
  const catNameClean = cleanText(categoryDef.name);

  if (prodBrandRaw && (prodBrandRaw === catBrandClean || prodBrandRaw === catNameClean)) {
    return true;
  }

  const rawExplicit = cleanText(product.category || product.brand || "");
  if (rawExplicit) {
    const normalized = cleanText(normalizeProductCategory(rawExplicit, "", ""));
    if (normalized === catBrandClean) return true;
  }

  if (!prodBrandRaw && Array.isArray(categoryDef.aliases)) {
    const titleLow = cleanText(product.title || "");
    if (categoryDef.aliases.some((alias) => matchesAliasPhrase(titleLow, alias))) {
      return true;
    }
  }

  return false;
}

export function getCategoryCounts(products = [], cmsCollections = []) {
  const active = (Array.isArray(products) ? products : []).filter((p) => p && p.status !== "draft");
  const categories = mergeAdminCategories(cmsCollections);
  return categories.map((cat) => {
    const count = active.filter((p) => matchesProductCategory(p, cat)).length;
    return {
      ...cat,
      count,
      visibleOnStorefront: count >= MIN_STOREFRONT_CATEGORY_COUNT,
    };
  });
}

export function buildStorefrontCollections({
  products = [],
  cmsCollections = [],
  bestSellers = [],
  newlyListed = [],
  recommended = [],
  minCategoryCount = MIN_STOREFRONT_CATEGORY_COUNT,
} = {}) {
  const activeProducts = Array.isArray(products)
    ? products.filter((p) => p && p.status !== "draft")
    : [];
  const mergedCategories = mergeAdminCategories(cmsCollections);

  const populatedCategories = mergedCategories
    .map((cat) => {
      const items = activeProducts.filter((p) => matchesProductCategory(p, cat));
      return {
        id: cat.id,
        name: cat.name,
        brand: cat.brand,
        items,
      };
    })
    .filter((entry) => entry.items.length >= minCategoryCount);

  const allColEntry = Array.isArray(cmsCollections)
    ? cmsCollections.find((c) => c?.brand === "all")
    : null;

  const collections = [
    ...populatedCategories,
    {
      id: "all",
      name: allColEntry?.name || "All Products",
      brand: "all",
      items: activeProducts,
    },
    ...(Array.isArray(bestSellers) && bestSellers.length > 0
      ? [{ id: "best-sellers", name: "Best sellers", brand: "best_sellers", items: bestSellers }]
      : []),
    ...(Array.isArray(newlyListed) && newlyListed.length > 0
      ? [{ id: "newly-listed", name: "Newly listed", brand: "newly_listed", items: newlyListed }]
      : []),
    ...(Array.isArray(recommended) && recommended.length > 0
      ? [{ id: "recommended", name: "Recommended", brand: "recommended", items: recommended }]
      : []),
  ];

  const allIndex = collections.findIndex((c) => c.id === "all");
  const footwearIndex = collections.findIndex((c) => c.id === "footwear");
  const recommendedIndex = collections.findIndex((c) => c.id === "recommended");

  return {
    collections,
    collectionsData: collections.map((c) => c.items),
    allIndex: allIndex >= 0 ? allIndex : 0,
    footwearIndex,
    recommendedIndex,
  };
}
