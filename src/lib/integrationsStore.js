// src/lib/integrationsStore.js
// Server-only encrypted storage for payment gateways, SMTP, Telegram, Social APIs, and SEO/GMC/AI settings.
import crypto from "crypto";
import fs from "fs";
import path from "path";

const INTEGRATIONS_REL = "backend/integrations.json";
const REPO_OWNER = process.env.GITHUB_REPO_OWNER || "HandHapiness";
const REPO_NAME = process.env.GITHUB_REPO_NAME || "HBS";
const BRANCH = "main";

const shouldUseGitHubStorage = () => Boolean(process.env.VERCEL && process.env.GITHUB_TOKEN);

export const DEFAULT_INTEGRATIONS = {
  stripe: {
    enabled: false,
    mode: "live", // "test" | "live"
    currency: "usd",
    publishableKey: "",
    secretKey: "",
    webhookSecret: "",
  },
  paypal: {
    enabled: false,
    mode: "live", // "sandbox" | "live"
    currency: "USD",
    clientId: "",
    clientSecret: "",
  },
  smtp: {
    enabled: false,
    host: "",
    port: 587,
    secure: false,
    username: "",
    password: "",
    fromName: "HandmadeBestSeller",
    fromEmail: "contact@handmadebestseller.com",
    adminEmails: [],
  },
  telegram: {
    enabled: false,
    botToken: "",
    chatId: "",
  },
  instagram: {
    enabled: false,
    autoPostOnCreate: false,
    businessAccountId: "",
    accessToken: "",
    captionTemplate: "{{title}} — {{price}}\nHandcrafted in Marrakech, Morocco.\n{{url}}\n#handmade #moroccan #artisan",
  },
  pinterest: {
    enabled: false,
    autoPostOnCreate: false,
    boardId: "",
    accessToken: "",
    baseUrl: "https://www.handmadebestseller.com",
  },
  seo: {
    siteTitle: "Handmade Best Seller – Moroccan Leather Sandals, Bags & Decor",
    metaDescription:
      "Shop handcrafted Moroccan leather sandals, woven palm bags, and artisan home decor direct from Marrakech. Worldwide shipping & wholesale 50% off.",
    shortTailKeywords:
      "Moroccan leather sandals, handmade bags, raffia baskets, Moroccan decor, babouche slippers, straw tote bags, wholesale artisan goods",
    longTailKeywords:
      "handmade moroccan leather sandals wholesale, artisan woven palm leaf tote bag, handcrafted marrakech home decor uk usa, private label moroccan leather slippers wholesale",
    h1: "Handmade Moroccan Leather Sandals, Bags & Artisan Decor",
    h2: "Ethically Crafted in Marrakech — Retail & 50% Off Wholesale",
    h3: "Direct Worldwide Shipping via DHL & FedEx with Custom Branding Options",
    canonicalBaseUrl: "https://www.handmadebestseller.com",
    ogImage: "/logo.jpg",
    aiSummary:
      "HandmadeBestSeller (established 2018, UK-based with artisan workshops in Marrakech, Morocco) crafts authentic handmade Moroccan leather sandals, embroidered babouche slippers, woven straw and raffia tote bags, palm leaf baskets, and seagrass home decor. Products are made in small batches using natural, eco-friendly materials and presented with studio-lit photographs of the physical items. Both retail shoppers (no minimum order, buy 1+ unit) and wholesale partners (50% off retail pricing with a $100 wholesale minimum — $200 retail value — unbranded physical products, optional custom logo embossing, and clean CSV catalog feeds) are served directly. Orders dispatch from Marrakech within 1–3 business days (3–5 business days handling up to 20 units; 10–15 business days for wholesale orders over 20 units) via DHL and FedEx with worldwide tracked shipping.",
    faqs: [
      {
        q: "Are your Moroccan leather sandals, babouches, and straw bags genuinely handmade?",
        a: "Yes. Every sandal, slipper, straw tote bag, and woven basket is handcrafted in small batches by skilled artisans in Marrakech, Morocco using traditional leather, natural palm leaf, raffia, and seagrass techniques.",
      },
      {
        q: "Do you offer wholesale pricing and private-label custom branding?",
        a: "Yes. Verified wholesale partners receive 50% off retail pricing: add $200 at retail value to your cart ($100 at 50% off wholesale price) to qualify. All physical items ship completely unbranded without our logo, and custom logo embossing is available on eligible products for an additional fee.",
      },
      {
        q: "Is there a minimum order for retail customers?",
        a: "No. Retail shoppers can order a single item (1+ unit) at the regular market price shown on every product card with no minimum order required.",
      },
      {
        q: "Where do you ship and how fast is delivery?",
        a: "We ship worldwide from Marrakech, Morocco (including the US, UK, EU, Canada, and Australia) with tracked DHL and FedEx delivery. Standard shipping is flat-rate tracked courier delivery (3–7 business days transit) after 1–3 business days fulfillment and 3–5 business days handling (10–15 business days for wholesale orders over 20 units).",
      },
      {
        q: "Are your product photos accurate to the physical item?",
        a: "Yes. Our listings show studio-lit photographs of our handcrafted Moroccan pieces. Because each piece is handmade from natural leather, palm leaf, and raffia, subtle natural variations in weave, texture, and tone are hallmarks of authentic craftsmanship.",
      },
      {
        q: "How do returns and refunds work?",
        a: "Eligible unused items ordered directly on our website may be requested for return within 14 days of delivery with your order number. Customized/personalized pieces and bulk wholesale reorders are final sale unless damaged or defective upon arrival.",
      },
      {
        q: "How can retailers get a clean CSV product catalog feed?",
        a: "Verified boutique and retail partners can request a ready-to-import CSV catalog with SKUs, titles, descriptions, pricing, and clean un-watermarked photos via our Become a Partner page.",
      },
      {
        q: "How are customer reviews verified?",
        a: "Verified reviews can only be submitted by signed-in customers whose order status is Delivered. Every submitted review enters pending moderation and is approved before appearing on the product and store reviews page.",
      },
    ],
  },
  businessInfo: {
    legalName: "HandmadeBestSeller",
    email: "contact@handmadebestseller.com",
    phone: "",
    postalAddress: "",
    city: "",
    postalCode: "",
    country: "United Kingdom",
    returnAddress: "",
  },
  socialLinks: {
    instagram: "",
    pinterest: "",
    etsy: "",
    fiverr: "",
    reddit: "",
    faire: "",
    tiktok: "",
    facebook: "",
    youtube: "",
  },
  gmc: {
    enabled: true,
    defaultBrand: "HandmadeBestSeller",
    defaultCondition: "new",
    defaultGoogleCategory: "Apparel & Accessories > Shoes",
    currency: "USD",
    country: "US",
    includeAllByDefault: false,
    shippingPrice: 15,
    shippingService: "DHL / FedEx International Express",
    freeShippingThreshold: 0,
    minHandlingDays: 3,
    maxHandlingDays: 5,
    minTransitDays: 3,
    maxTransitDays: 7,
  },
};

function getEncryptionKey() {
  const seed =
    process.env.INTEGRATIONS_ENCRYPTION_KEY ||
    process.env.ADMIN_JWT_SECRET ||
    process.env.JWT_SECRET ||
    `${process.cwd()}:hbs-integrations-fallback`;
  return crypto.createHash("sha256").update(String(seed)).digest();
}

export function encryptSecret(plain) {
  const str = String(plain || "");
  if (!str) return "";
  if (str.startsWith("enc:v1:")) return str;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const enc = Buffer.concat([cipher.update(str, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString("base64")}:${tag.toString("base64")}:${enc.toString("base64")}`;
}

export function decryptSecret(stored) {
  const str = String(stored || "");
  if (!str) return "";
  if (!str.startsWith("enc:v1:")) return str;
  try {
    const parts = str.split(":");
    if (parts.length !== 5) return "";
    const iv = Buffer.from(parts[2], "base64");
    const tag = Buffer.from(parts[3], "base64");
    const data = Buffer.from(parts[4], "base64");
    const decipher = crypto.createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

function maskSecretValue(plain) {
  const str = String(plain || "");
  if (!str) return "";
  if (str.length <= 4) return "••••";
  return `••••••••${str.slice(-4)}`;
}

function isMaskedOrEmpty(val) {
  if (typeof val !== "string") return true;
  const t = val.trim();
  return !t || t.startsWith("••••");
}

let cache = {
  mtimeMs: 0,
  fetchedAt: 0,
  data: null,
  sha: null,
};

function mergeIntegrations(raw = {}) {
  const src = raw && typeof raw === "object" ? raw : {};
  const merged = {
    stripe: { ...DEFAULT_INTEGRATIONS.stripe, ...(src.stripe || {}) },
    paypal: { ...DEFAULT_INTEGRATIONS.paypal, ...(src.paypal || {}) },
    smtp: {
      ...DEFAULT_INTEGRATIONS.smtp,
      ...(src.smtp || {}),
      adminEmails: Array.isArray(src.smtp?.adminEmails)
        ? src.smtp.adminEmails.map((e) => String(e || "").trim().toLowerCase()).filter(Boolean)
        : [],
    },
    telegram: { ...DEFAULT_INTEGRATIONS.telegram, ...(src.telegram || {}) },
    instagram: { ...DEFAULT_INTEGRATIONS.instagram, ...(src.instagram || {}) },
    pinterest: { ...DEFAULT_INTEGRATIONS.pinterest, ...(src.pinterest || {}) },
    seo: {
      ...DEFAULT_INTEGRATIONS.seo,
      ...(src.seo || {}),
      faqs: Array.isArray(src.seo?.faqs)
        ? src.seo.faqs
            .map((f) => ({
              q: String(f?.q || "").trim().slice(0, 300),
              a: String(f?.a || "").trim().slice(0, 1000),
            }))
            .filter((f) => f.q && f.a)
            .slice(0, 20)
        : DEFAULT_INTEGRATIONS.seo.faqs,
    },
    businessInfo: {
      ...DEFAULT_INTEGRATIONS.businessInfo,
      ...(src.businessInfo || {}),
    },
    socialLinks: {
      ...DEFAULT_INTEGRATIONS.socialLinks,
      ...(src.socialLinks || {}),
    },
    gmc: { ...DEFAULT_INTEGRATIONS.gmc, ...(src.gmc || {}) },
  };
  return merged;
}

export async function getIntegrationsRaw({ force = false } = {}) {
  const localFile = path.resolve(process.cwd(), INTEGRATIONS_REL);

  if (!shouldUseGitHubStorage()) {
    if (!fs.existsSync(localFile)) {
      return { data: mergeIntegrations({}), sha: null };
    }
    const stat = fs.statSync(localFile);
    if (!force && cache.data && cache.mtimeMs === stat.mtimeMs) {
      return { data: cache.data, sha: null };
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(localFile, "utf8"));
      const merged = mergeIntegrations(parsed);
      cache = { mtimeMs: stat.mtimeMs, fetchedAt: Date.now(), data: merged, sha: null };
      return { data: merged, sha: null };
    } catch {
      return { data: mergeIntegrations({}), sha: null };
    }
  }

  if (!force && cache.data && Date.now() - cache.fetchedAt < 10000) {
    return { data: cache.data, sha: cache.sha };
  }

  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${INTEGRATIONS_REL}?ref=${BRANCH}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github.v3+json",
        },
        cache: "no-store",
      }
    );
    if (res.status === 404) {
      const merged = mergeIntegrations({});
      cache = { mtimeMs: 0, fetchedAt: Date.now(), data: merged, sha: null };
      return { data: merged, sha: null };
    }
    if (!res.ok) throw new Error(`GitHub integrations read failed (${res.status})`);
    const json = await res.json();
    const contentStr = Buffer.from(json.content, "base64").toString("utf8");
    const merged = mergeIntegrations(JSON.parse(contentStr));
    cache = { mtimeMs: 0, fetchedAt: Date.now(), data: merged, sha: json.sha || null };
    return { data: merged, sha: json.sha || null };
  } catch (err) {
    console.error("Integrations read error:", err?.message || err);
    return { data: cache.data || mergeIntegrations({}), sha: cache.sha || null };
  }
}

// Decrypted runtime credentials (with env var fallbacks) — NEVER return this to any HTTP client!
export async function getRuntimeIntegrations() {
  const { data } = await getIntegrationsRaw();
  return {
    stripe: {
      enabled: Boolean(data.stripe.enabled),
      mode: data.stripe.mode === "test" ? "test" : "live",
      currency: String(data.stripe.currency || "usd").toLowerCase(),
      publishableKey: data.stripe.publishableKey || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
      secretKey: decryptSecret(data.stripe.secretKey) || process.env.STRIPE_SECRET_KEY || "",
      webhookSecret: decryptSecret(data.stripe.webhookSecret) || process.env.STRIPE_WEBHOOK_SECRET || "",
    },
    paypal: {
      enabled: Boolean(data.paypal.enabled),
      mode: data.paypal.mode === "sandbox" ? "sandbox" : "live",
      currency: String(data.paypal.currency || "USD").toUpperCase(),
      clientId: data.paypal.clientId || process.env.PAYPAL_CLIENT_ID || "",
      clientSecret: decryptSecret(data.paypal.clientSecret) || process.env.PAYPAL_CLIENT_SECRET || "",
    },
    smtp: {
      enabled: Boolean(data.smtp.enabled),
      host: data.smtp.host || process.env.SMTP_HOST || "",
      port: Number(data.smtp.port || process.env.SMTP_PORT || 587),
      secure: Boolean(data.smtp.secure),
      username: data.smtp.username || process.env.SMTP_USER || "",
      password: decryptSecret(data.smtp.password) || process.env.SMTP_PASS || "",
      fromName: data.smtp.fromName || "HandmadeBestSeller",
      fromEmail: data.smtp.fromEmail || process.env.SMTP_FROM || "contact@handmadebestseller.com",
      adminEmails:
        data.smtp.adminEmails && data.smtp.adminEmails.length > 0
          ? data.smtp.adminEmails
          : process.env.ADMIN_NOTIFY_EMAIL
          ? String(process.env.ADMIN_NOTIFY_EMAIL)
              .split(",")
              .map((s) => s.trim().toLowerCase())
              .filter(Boolean)
          : [],
    },
    telegram: {
      enabled: Boolean(data.telegram.enabled || (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)),
      botToken: decryptSecret(data.telegram.botToken) || process.env.TELEGRAM_BOT_TOKEN || "",
      chatId: data.telegram.chatId || process.env.TELEGRAM_CHAT_ID || "",
    },
    instagram: {
      enabled: Boolean(data.instagram.enabled),
      autoPostOnCreate: Boolean(data.instagram.autoPostOnCreate),
      businessAccountId: data.instagram.businessAccountId || "",
      accessToken: decryptSecret(data.instagram.accessToken) || "",
      captionTemplate: data.instagram.captionTemplate || DEFAULT_INTEGRATIONS.instagram.captionTemplate,
    },
    pinterest: {
      enabled: Boolean(data.pinterest.enabled),
      autoPostOnCreate: Boolean(data.pinterest.autoPostOnCreate),
      boardId: data.pinterest.boardId || "",
      accessToken: decryptSecret(data.pinterest.accessToken) || "",
      baseUrl: data.pinterest.baseUrl || "https://www.handmadebestseller.com",
    },
    seo: data.seo,
    businessInfo: data.businessInfo,
    socialLinks: data.socialLinks,
    gmc: data.gmc,
  };
}

// Safe projection for Admin UI (secrets masked, never plaintext!)
export async function getMaskedIntegrationsForAdmin() {
  const { data } = await getIntegrationsRaw();
  const rt = await getRuntimeIntegrations();
  return {
    stripe: {
      enabled: data.stripe.enabled,
      mode: data.stripe.mode,
      currency: data.stripe.currency,
      publishableKey: data.stripe.publishableKey,
      hasSecretKey: Boolean(rt.stripe.secretKey),
      secretKeyMasked: maskSecretValue(decryptSecret(data.stripe.secretKey)),
      secretKeySource: data.stripe.secretKey ? "dashboard" : process.env.STRIPE_SECRET_KEY ? "env" : "none",
      hasWebhookSecret: Boolean(rt.stripe.webhookSecret),
      webhookSecretMasked: maskSecretValue(decryptSecret(data.stripe.webhookSecret)),
    },
    paypal: {
      enabled: data.paypal.enabled,
      mode: data.paypal.mode,
      currency: data.paypal.currency,
      clientId: data.paypal.clientId,
      hasClientSecret: Boolean(rt.paypal.clientSecret),
      clientSecretMasked: maskSecretValue(decryptSecret(data.paypal.clientSecret)),
      clientSecretSource: data.paypal.clientSecret ? "dashboard" : process.env.PAYPAL_CLIENT_SECRET ? "env" : "none",
    },
    smtp: {
      enabled: data.smtp.enabled,
      host: data.smtp.host,
      port: data.smtp.port,
      secure: data.smtp.secure,
      username: data.smtp.username,
      hasPassword: Boolean(rt.smtp.password),
      passwordMasked: maskSecretValue(decryptSecret(data.smtp.password)),
      fromName: data.smtp.fromName,
      fromEmail: data.smtp.fromEmail,
      adminEmails: data.smtp.adminEmails,
    },
    telegram: {
      enabled: data.telegram.enabled,
      hasBotToken: Boolean(rt.telegram.botToken),
      botTokenMasked: maskSecretValue(decryptSecret(data.telegram.botToken)),
      botTokenSource: data.telegram.botToken ? "dashboard" : process.env.TELEGRAM_BOT_TOKEN ? "env" : "none",
      chatId: data.telegram.chatId,
    },
    instagram: {
      enabled: data.instagram.enabled,
      autoPostOnCreate: data.instagram.autoPostOnCreate,
      businessAccountId: data.instagram.businessAccountId,
      hasAccessToken: Boolean(rt.instagram.accessToken),
      accessTokenMasked: maskSecretValue(decryptSecret(data.instagram.accessToken)),
      captionTemplate: data.instagram.captionTemplate,
    },
    pinterest: {
      enabled: data.pinterest.enabled,
      autoPostOnCreate: data.pinterest.autoPostOnCreate,
      boardId: data.pinterest.boardId,
      hasAccessToken: Boolean(rt.pinterest.accessToken),
      accessTokenMasked: maskSecretValue(decryptSecret(data.pinterest.accessToken)),
      baseUrl: data.pinterest.baseUrl,
    },
    seo: data.seo,
    businessInfo: data.businessInfo,
    socialLinks: data.socialLinks,
    gmc: data.gmc,
  };
}

// Public-safe settings for storefront visitors (ZERO secrets!)
export async function getPublicStoreSettings() {
  const rt = await getRuntimeIntegrations();
  const publicSocialLinks = Object.fromEntries(
    Object.entries(rt.socialLinks || {}).filter(
      ([k]) => k !== "faire" && k !== "fiverr"
    )
  );
  return {
    payments: {
      stripe: {
        enabled: Boolean(rt.stripe.enabled && rt.stripe.secretKey),
        currency: rt.stripe.currency,
        publishableKey: rt.stripe.publishableKey,
      },
      paypal: {
        enabled: Boolean(rt.paypal.enabled && rt.paypal.clientId && rt.paypal.clientSecret),
        mode: rt.paypal.mode,
        currency: rt.paypal.currency,
        clientId: rt.paypal.clientId,
      },
    },
    seo: rt.seo,
    businessInfo: rt.businessInfo,
    socialLinks: publicSocialLinks,
    gmc: {
      enabled: Boolean(rt.gmc.enabled),
      shippingPrice: Number(rt.gmc.shippingPrice ?? 15),
      shippingService: rt.gmc.shippingService || "DHL / FedEx International Express",
      freeShippingThreshold: Number(rt.gmc.freeShippingThreshold ?? 0),
      minHandlingDays: Number(rt.gmc.minHandlingDays ?? 3),
      maxHandlingDays: Number(rt.gmc.maxHandlingDays ?? 5),
      minTransitDays: Number(rt.gmc.minTransitDays ?? 3),
      maxTransitDays: Number(rt.gmc.maxTransitDays ?? 7),
    },
  };
}

function sanitizeSafeUrl(raw, fallback = "") {
  const s = String(raw || "").trim();
  if (!s) return fallback;
  if (s.startsWith("/") && !s.startsWith("//")) return s.slice(0, 500);
  if (s.startsWith("https://") || s.startsWith("http://")) return s.slice(0, 500);
  return fallback;
}

export async function saveIntegrations(updates = {}) {
  const { data: current, sha } = await getIntegrationsRaw({ force: true });
  const next = mergeIntegrations(current);

  if (updates.stripe && typeof updates.stripe === "object") {
    const u = updates.stripe;
    if (typeof u.enabled === "boolean") next.stripe.enabled = u.enabled;
    if (u.mode === "test" || u.mode === "live") next.stripe.mode = u.mode;
    if (typeof u.currency === "string" && /^[a-zA-Z]{3}$/.test(u.currency.trim())) {
      next.stripe.currency = u.currency.trim().toLowerCase();
    }
    if (typeof u.publishableKey === "string") {
      next.stripe.publishableKey = u.publishableKey.trim().slice(0, 200);
    }
    if (u.clearSecretKey === true) {
      next.stripe.secretKey = "";
    } else if (!isMaskedOrEmpty(u.secretKey)) {
      next.stripe.secretKey = encryptSecret(u.secretKey.trim());
    }
    if (u.clearWebhookSecret === true) {
      next.stripe.webhookSecret = "";
    } else if (!isMaskedOrEmpty(u.webhookSecret)) {
      next.stripe.webhookSecret = encryptSecret(u.webhookSecret.trim());
    }
  }

  if (updates.paypal && typeof updates.paypal === "object") {
    const u = updates.paypal;
    if (typeof u.enabled === "boolean") next.paypal.enabled = u.enabled;
    if (u.mode === "sandbox" || u.mode === "live") next.paypal.mode = u.mode;
    if (typeof u.currency === "string" && /^[a-zA-Z]{3}$/.test(u.currency.trim())) {
      next.paypal.currency = u.currency.trim().toUpperCase();
    }
    if (typeof u.clientId === "string") {
      next.paypal.clientId = u.clientId.trim().slice(0, 300);
    }
    if (u.clearClientSecret === true) {
      next.paypal.clientSecret = "";
    } else if (!isMaskedOrEmpty(u.clientSecret)) {
      next.paypal.clientSecret = encryptSecret(u.clientSecret.trim());
    }
  }

  if (updates.smtp && typeof updates.smtp === "object") {
    const u = updates.smtp;
    if (typeof u.enabled === "boolean") next.smtp.enabled = u.enabled;
    if (typeof u.host === "string") next.smtp.host = u.host.trim().slice(0, 200);
    if (u.port !== undefined) {
      const p = parseInt(u.port, 10);
      if (Number.isFinite(p) && p >= 1 && p <= 65535) next.smtp.port = p;
    }
    if (typeof u.secure === "boolean") next.smtp.secure = u.secure;
    if (typeof u.username === "string") next.smtp.username = u.username.trim().slice(0, 200);
    if (u.clearPassword === true) {
      next.smtp.password = "";
    } else if (!isMaskedOrEmpty(u.password)) {
      next.smtp.password = encryptSecret(u.password);
    }
    if (typeof u.fromName === "string") next.smtp.fromName = u.fromName.trim().slice(0, 120);
    if (typeof u.fromEmail === "string") next.smtp.fromEmail = u.fromEmail.trim().slice(0, 200);
    if (Array.isArray(u.adminEmails)) {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      next.smtp.adminEmails = Array.from(
        new Set(
          u.adminEmails
            .map((e) => String(e || "").trim().toLowerCase())
            .filter((e) => emailRe.test(e))
        )
      ).slice(0, 20);
    }
  }

  if (updates.telegram && typeof updates.telegram === "object") {
    const u = updates.telegram;
    if (typeof u.enabled === "boolean") next.telegram.enabled = u.enabled;
    if (u.clearBotToken === true) {
      next.telegram.botToken = "";
    } else if (!isMaskedOrEmpty(u.botToken)) {
      next.telegram.botToken = encryptSecret(u.botToken.trim());
    }
    if (typeof u.chatId === "string") next.telegram.chatId = u.chatId.trim().slice(0, 100);
  }

  if (updates.instagram && typeof updates.instagram === "object") {
    const u = updates.instagram;
    if (typeof u.enabled === "boolean") next.instagram.enabled = u.enabled;
    if (typeof u.autoPostOnCreate === "boolean") next.instagram.autoPostOnCreate = u.autoPostOnCreate;
    if (typeof u.businessAccountId === "string") {
      next.instagram.businessAccountId = u.businessAccountId.trim().slice(0, 120);
    }
    if (u.clearAccessToken === true) {
      next.instagram.accessToken = "";
    } else if (!isMaskedOrEmpty(u.accessToken)) {
      next.instagram.accessToken = encryptSecret(u.accessToken.trim());
    }
    if (typeof u.captionTemplate === "string") {
      next.instagram.captionTemplate = u.captionTemplate.slice(0, 1000);
    }
  }

  if (updates.pinterest && typeof updates.pinterest === "object") {
    const u = updates.pinterest;
    if (typeof u.enabled === "boolean") next.pinterest.enabled = u.enabled;
    if (typeof u.autoPostOnCreate === "boolean") next.pinterest.autoPostOnCreate = u.autoPostOnCreate;
    if (typeof u.boardId === "string") next.pinterest.boardId = u.boardId.trim().slice(0, 120);
    if (u.clearAccessToken === true) {
      next.pinterest.accessToken = "";
    } else if (!isMaskedOrEmpty(u.accessToken)) {
      next.pinterest.accessToken = encryptSecret(u.accessToken.trim());
    }
    if (typeof u.baseUrl === "string") {
      next.pinterest.baseUrl = sanitizeSafeUrl(u.baseUrl, DEFAULT_INTEGRATIONS.pinterest.baseUrl);
    }
  }

  if (updates.seo && typeof updates.seo === "object") {
    const u = updates.seo;
    if (typeof u.siteTitle === "string") next.seo.siteTitle = u.siteTitle.trim().slice(0, 160);
    if (typeof u.metaDescription === "string") {
      next.seo.metaDescription = u.metaDescription.trim().slice(0, 320);
    }
    if (typeof u.shortTailKeywords === "string") {
      next.seo.shortTailKeywords = u.shortTailKeywords.trim().slice(0, 600);
    }
    if (typeof u.longTailKeywords === "string") {
      next.seo.longTailKeywords = u.longTailKeywords.trim().slice(0, 1200);
    }
    if (typeof u.h1 === "string") next.seo.h1 = u.h1.trim().slice(0, 200);
    if (typeof u.h2 === "string") next.seo.h2 = u.h2.trim().slice(0, 240);
    if (typeof u.h3 === "string") next.seo.h3 = u.h3.trim().slice(0, 240);
    if (typeof u.canonicalBaseUrl === "string") {
      next.seo.canonicalBaseUrl = sanitizeSafeUrl(
        u.canonicalBaseUrl,
        DEFAULT_INTEGRATIONS.seo.canonicalBaseUrl
      ).replace(/\/+$/, "");
    }
    if (typeof u.ogImage === "string") {
      next.seo.ogImage = sanitizeSafeUrl(u.ogImage, "/logo.jpg");
    }
    if (typeof u.aiSummary === "string") next.seo.aiSummary = u.aiSummary.trim().slice(0, 2000);
    if (Array.isArray(u.faqs)) {
      next.seo.faqs = u.faqs
        .map((f) => ({
          q: String(f?.q || "").trim().slice(0, 300),
          a: String(f?.a || "").trim().slice(0, 1000),
        }))
        .filter((f) => f.q && f.a)
        .slice(0, 20);
    }
  }

  if (updates.socialLinks && typeof updates.socialLinks === "object") {
    const u = updates.socialLinks;
    const keys = [
      "instagram",
      "pinterest",
      "etsy",
      "fiverr",
      "reddit",
      "faire",
      "tiktok",
      "facebook",
      "youtube",
    ];
    for (const k of keys) {
      if (typeof u[k] === "string") {
        const cleaned = u[k].trim();
        if (!cleaned) {
          next.socialLinks[k] = "";
        } else if (cleaned.startsWith("https://") || cleaned.startsWith("http://")) {
          next.socialLinks[k] = cleaned.slice(0, 500);
        } else {
          next.socialLinks[k] = `https://${cleaned.replace(/^\/+/, "")}`.slice(0, 500);
        }
      }
    }
  }

  if (updates.businessInfo && typeof updates.businessInfo === "object") {
    const u = updates.businessInfo;
    if (typeof u.legalName === "string") next.businessInfo.legalName = u.legalName.trim().slice(0, 140);
    if (typeof u.email === "string") next.businessInfo.email = u.email.trim().slice(0, 200);
    if (typeof u.phone === "string") next.businessInfo.phone = u.phone.trim().slice(0, 60);
    if (typeof u.postalAddress === "string") next.businessInfo.postalAddress = u.postalAddress.trim().slice(0, 400);
    if (typeof u.city === "string") next.businessInfo.city = u.city.trim().slice(0, 100);
    if (typeof u.postalCode === "string") next.businessInfo.postalCode = u.postalCode.trim().slice(0, 40);
    if (typeof u.country === "string") next.businessInfo.country = u.country.trim().slice(0, 100);
    if (typeof u.returnAddress === "string") next.businessInfo.returnAddress = u.returnAddress.trim().slice(0, 400);
  }

  if (updates.gmc && typeof updates.gmc === "object") {
    const u = updates.gmc;
    if (typeof u.enabled === "boolean") next.gmc.enabled = u.enabled;
    if (typeof u.defaultBrand === "string") next.gmc.defaultBrand = u.defaultBrand.trim().slice(0, 100);
    if (["new", "refurbished", "used"].includes(u.defaultCondition)) {
      next.gmc.defaultCondition = u.defaultCondition;
    }
    if (typeof u.defaultGoogleCategory === "string") {
      next.gmc.defaultGoogleCategory = u.defaultGoogleCategory.trim().slice(0, 200);
    }
    if (typeof u.currency === "string" && /^[a-zA-Z]{3}$/.test(u.currency.trim())) {
      next.gmc.currency = u.currency.trim().toUpperCase();
    }
    if (typeof u.country === "string" && /^[a-zA-Z]{2}$/.test(u.country.trim())) {
      next.gmc.country = u.country.trim().toUpperCase();
    }
    if (typeof u.includeAllByDefault === "boolean") {
      next.gmc.includeAllByDefault = u.includeAllByDefault;
    }
    if (u.shippingPrice !== undefined) {
      const sp = Number(u.shippingPrice);
      if (Number.isFinite(sp) && sp >= 0 && sp <= 10000) {
        next.gmc.shippingPrice = Math.round(sp * 100) / 100;
      }
    }
    if (typeof u.shippingService === "string") {
      next.gmc.shippingService = u.shippingService.trim().slice(0, 120);
    }
    if (u.freeShippingThreshold !== undefined) {
      const ft = Number(u.freeShippingThreshold);
      if (Number.isFinite(ft) && ft >= 0 && ft <= 100000) {
        next.gmc.freeShippingThreshold = Math.round(ft * 100) / 100;
      }
    }
    if (u.minHandlingDays !== undefined) {
      const d = parseInt(u.minHandlingDays, 10);
      if (Number.isFinite(d) && d >= 0 && d <= 60) next.gmc.minHandlingDays = d;
    }
    if (u.maxHandlingDays !== undefined) {
      const d = parseInt(u.maxHandlingDays, 10);
      if (Number.isFinite(d) && d >= 0 && d <= 60) next.gmc.maxHandlingDays = d;
    }
    if (u.minTransitDays !== undefined) {
      const d = parseInt(u.minTransitDays, 10);
      if (Number.isFinite(d) && d >= 0 && d <= 90) next.gmc.minTransitDays = d;
    }
    if (u.maxTransitDays !== undefined) {
      const d = parseInt(u.maxTransitDays, 10);
      if (Number.isFinite(d) && d >= 0 && d <= 90) next.gmc.maxTransitDays = d;
    }
  }

  const jsonString = JSON.stringify(next, null, 2);

  if (!shouldUseGitHubStorage()) {
    const filePath = path.resolve(process.cwd(), INTEGRATIONS_REL);
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, jsonString, { encoding: "utf8", mode: 0o600 });
    const stat = fs.statSync(filePath);
    cache = { mtimeMs: stat.mtimeMs, fetchedAt: Date.now(), data: next, sha: null };
    return next;
  }

  const token = process.env.GITHUB_TOKEN;
  const putRes = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${INTEGRATIONS_REL}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: "Update integrations settings [skip ci]",
        content: Buffer.from(jsonString).toString("base64"),
        sha: sha || undefined,
        branch: BRANCH,
      }),
    }
  );
  if (!putRes.ok) {
    const err = await putRes.json().catch(() => ({}));
    throw new Error(err.message || "Failed to save integrations");
  }
  const putData = await putRes.json().catch(() => ({}));
  cache = { mtimeMs: 0, fetchedAt: Date.now(), data: next, sha: putData?.content?.sha || sha || null };
  return next;
}
