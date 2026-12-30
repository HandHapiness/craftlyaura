// src/pages/api/admin/products.js
import { authenticateRequest } from "@/lib/adminAuth";
import { getProductsLive, saveProductsLive } from "@/lib/productsStore";
import { normalizeColorHex, getSizeAbbr, extractVariationsFromProduct } from "@/lib/productVariations";
import { autoPostNewProduct } from "@/lib/socialPoster";
import { normalizeProductCategory } from "@/lib/catalogCategories";

function normalizePrice(value) {
  const str = String(value ?? "").trim();
  if (!str) return "";
  return str.startsWith("$") || str.startsWith("€") || str.startsWith("£")
    ? str
    : `$${str}`;
}

function sanitizeVariations(rawVariations, fallbackProduct) {
  if (rawVariations && typeof rawVariations === "object") {
    const sizes = Array.isArray(rawVariations.sizes)
      ? rawVariations.sizes
          .map((s) => {
            const label = String(s?.label || s?.abbr || "").trim();
            if (!label) return null;
            return {
              label,
              abbr: String(s?.abbr || getSizeAbbr(label)).trim(),
              price: s?.price ? normalizePrice(s.price) : normalizePrice(fallbackProduct?.price),
              ...(s?.sku ? { sku: String(s.sku).trim() } : {}),
            };
          })
          .filter(Boolean)
      : [];

    const colors = Array.isArray(rawVariations.colors)
      ? rawVariations.colors
          .map((c) => {
            const name = String(typeof c === "string" ? c : c?.name || "").trim();
            if (!name) return null;
            return {
              name,
              hex: normalizeColorHex(typeof c === "object" && c?.hex ? c.hex : name),
            };
          })
          .filter(Boolean)
      : [];

    const hasPersonalization = Boolean(rawVariations.hasPersonalization);
    const personalizationPrompt = String(rawVariations.personalizationPrompt || "").trim();

    if (sizes.length > 0 || colors.length > 0 || hasPersonalization) {
      return {
        sizes,
        colors,
        hasPersonalization,
        personalizationPrompt:
          personalizationPrompt ||
          (hasPersonalization ? "Add your preferred color or personalization note" : ""),
      };
    }
    return null;
  }

  // Fallback auto-analysis if caller didn't explicitly pass variations
  if (fallbackProduct) {
    const auto = extractVariationsFromProduct(fallbackProduct);
    if (auto.sizes.length > 0 || auto.colors.length > 0 || auto.hasPersonalization) {
      return auto;
    }
  }
  return null;
}

function resolveMatchingIndices(products, targets = []) {
  const matched = new Set();

  for (const target of targets) {
    let foundIdx = -1;

    // 1. Prefer matching by unique id if present
    if (target.id) {
      foundIdx = products.findIndex((p, i) => !matched.has(i) && p.id && p.id === target.id);
    }
    // 2. Fallback to index if title/sku matches at that index
    if (foundIdx === -1 && typeof target.index === "number" && target.index >= 0 && target.index < products.length) {
      const candidate = products[target.index];
      const sameTitle = !target.title || candidate.title === target.title;
      const sameSku = !target.sku || candidate.sku === target.sku;
      if (!matched.has(target.index) && sameTitle && sameSku) {
        foundIdx = target.index;
      }
    }
    // 3. Fallback to sku + title
    if (foundIdx === -1 && target.sku) {
      foundIdx = products.findIndex((p, i) => !matched.has(i) && p.sku && String(p.sku) === String(target.sku));
    }
    if (foundIdx === -1 && target.title) {
      foundIdx = products.findIndex((p, i) => !matched.has(i) && p.title && String(p.title) === String(target.title));
    }

    if (foundIdx !== -1) matched.add(foundIdx);
  }

  return matched;
}

export default async function handler(req, res) {
  const decoded = authenticateRequest(req);
  if (!decoded) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { method } = req;

  try {
    const { products, sha } = await getProductsLive();
    res.setHeader("Cache-Control", "no-store, max-age=0");

    switch (method) {
      case "GET":
        return res.status(200).json(products);

      case "POST": {
        const product = req.body?.product || req.body || {};
        if (!product.title || !product.price || !product.image_url) {
          return res.status(400).json({ error: "Title, price, and image_url are required" });
        }

        const now = new Date().toISOString();
        const autoSku = `CA-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
        const newProduct = {
          id: product.id || `ca-${Date.now()}-${Math.round(Math.random() * 1000)}`,
          title: String(product.title).trim(),
          sku: product.sku && String(product.sku).trim() ? String(product.sku).trim() : autoSku,
          price: normalizePrice(product.price),
          image_url: String(product.image_url).trim(),
          product_url: product.product_url ? String(product.product_url).trim() : "",
          brand: normalizeProductCategory(
            product.brand || product.category || "",
            product.title || "",
            product.description || ""
          ),
          primary_color: product.primary_color || "other",
          primary_color_hex: product.primary_color_hex || "#888888",
          description: product.description ? String(product.description).trim() : "",
          gallery: Array.isArray(product.gallery)
            ? product.gallery.map((u) => String(u).trim()).filter(Boolean)
            : [],
          status: product.status === "draft" ? "draft" : "active",
          gmcEnabled: product.gmcEnabled === true,
          linkedArticleCategories: Array.isArray(product.linkedArticleCategories)
            ? Array.from(
                new Set(
                  product.linkedArticleCategories
                    .map((c) => String(c || "").trim())
                    .filter(Boolean)
                )
              )
            : [],
          createdAt: now,
          updatedAt: now,
          ...(product.details && typeof product.details === "object"
            ? { details: product.details }
            : {}),
        };
        const sanitizedVariations = sanitizeVariations(product.variations, newProduct);
        if (sanitizedVariations) {
          newProduct.variations = sanitizedVariations;
        }

        products.unshift(newProduct);
        await saveProductsLive(products, `Add ${newProduct.title} [skip ci]`, sha);

        if (newProduct.status === "active") {
          autoPostNewProduct(newProduct).catch((e) =>
            console.error("Social auto-post error:", e?.message)
          );
        }

        return res.status(201).json({ success: true, product: newProduct });
      }

      case "PUT": {
        const { index, product } = req.body || {};
        if (!product || !product.title || !product.price || !product.image_url) {
          return res.status(400).json({ error: "Title, price, and image_url are required" });
        }

        let targetIndex = typeof index === "number" && index >= 0 && index < products.length ? index : -1;
        if (product.id) {
          const byId = products.findIndex((p) => p.id && p.id === product.id);
          if (byId !== -1) targetIndex = byId;
        }
        if (targetIndex === -1) {
          return res.status(400).json({ error: "Invalid product index" });
        }

        const existing = products[targetIndex];
        const now = new Date().toISOString();
        const updatedProduct = {
          ...existing,
          id: existing.id || `hbs-${Date.now()}-${targetIndex}`,
          title: String(product.title).trim(),
          sku: product.sku !== undefined ? String(product.sku).trim() : (existing.sku || ""),
          price: normalizePrice(product.price),
          image_url: String(product.image_url).trim(),
          product_url: product.product_url !== undefined ? String(product.product_url).trim() : (existing.product_url || ""),
          brand: normalizeProductCategory(
            product.brand || product.category || existing.brand || "",
            product.title || "",
            product.description !== undefined ? product.description : existing.description || ""
          ),
          primary_color: product.primary_color || existing.primary_color,
          primary_color_hex: product.primary_color_hex || existing.primary_color_hex,
          description: product.description !== undefined ? String(product.description).trim() : (existing.description || ""),
          gallery: Array.isArray(product.gallery)
            ? product.gallery.map((u) => String(u).trim()).filter(Boolean)
            : [],
          status: product.status !== undefined
            ? (product.status === "draft" ? "draft" : "active")
            : (existing.status || "active"),
          gmcEnabled: product.gmcEnabled !== undefined
            ? Boolean(product.gmcEnabled)
            : existing.gmcEnabled === true,
          linkedArticleCategories: product.linkedArticleCategories !== undefined
            ? (Array.isArray(product.linkedArticleCategories)
                ? Array.from(
                    new Set(
                      product.linkedArticleCategories
                        .map((c) => String(c || "").trim())
                        .filter(Boolean)
                    )
                  )
                : [])
            : (Array.isArray(existing.linkedArticleCategories) ? existing.linkedArticleCategories : []),
          createdAt: existing.createdAt || now,
          updatedAt: now,
          ...(product.details && typeof product.details === "object"
            ? { details: product.details }
            : {}),
        };
        if (product.variations !== undefined) {
          const sanitizedVariations = sanitizeVariations(product.variations, updatedProduct);
          if (sanitizedVariations) {
            updatedProduct.variations = sanitizedVariations;
          } else {
            delete updatedProduct.variations;
          }
        }

        products[targetIndex] = updatedProduct;
        await saveProductsLive(products, `Update ${updatedProduct.title} [skip ci]`, sha);

        return res.status(200).json({ success: true, product: updatedProduct });
      }

      case "DELETE": {
        const { index, sku, title, id } = req.query;
        const idxNum = index !== undefined ? parseInt(index, 10) : undefined;
        const matched = resolveMatchingIndices(products, [{ index: idxNum, sku, title, id }]);

        if (matched.size === 0) {
          return res.status(400).json({ error: "Product not found or invalid index" });
        }

        const [idx] = Array.from(matched);
        const deleted = products.splice(idx, 1);
        await saveProductsLive(products, `Delete ${deleted[0]?.title || "product"} [skip ci]`, sha);

        return res.status(200).json({ success: true, deleted: deleted[0] });
      }

      // NEW: Shopify-style Bulk Edits (delete, publish, draft, gmc_on, gmc_off)
      case "PATCH": {
        const { action, items } = req.body || {};
        if (!["delete", "publish", "draft", "gmc_on", "gmc_off"].includes(action)) {
          return res.status(400).json({ error: "Invalid bulk action" });
        }
        if (!Array.isArray(items) || items.length === 0) {
          return res.status(400).json({ error: "No items selected" });
        }

        const matchedIndices = resolveMatchingIndices(products, items);
        if (matchedIndices.size === 0) {
          return res.status(404).json({ error: "No matching products found" });
        }

        const now = new Date().toISOString();
        let nextProducts;

        if (action === "delete") {
          nextProducts = products.filter((_, i) => !matchedIndices.has(i));
          await saveProductsLive(nextProducts, `Bulk delete ${matchedIndices.size} products [skip ci]`, sha);
        } else if (action === "gmc_on" || action === "gmc_off") {
          const targetGmc = action === "gmc_on";
          nextProducts = products.map((p, i) =>
            matchedIndices.has(i) ? { ...p, gmcEnabled: targetGmc, updatedAt: now } : p
          );
          await saveProductsLive(
            nextProducts,
            `Bulk ${targetGmc ? "enable" : "disable"} GMC for ${matchedIndices.size} products [skip ci]`,
            sha
          );
        } else {
          const targetStatus = action === "publish" ? "active" : "draft";
          nextProducts = products.map((p, i) =>
            matchedIndices.has(i) ? { ...p, status: targetStatus, updatedAt: now } : p
          );
          await saveProductsLive(
            nextProducts,
            `Bulk ${action} ${matchedIndices.size} products [skip ci]`,
            sha
          );
        }

        return res.status(200).json({
          success: true,
          action,
          affected: matchedIndices.size,
        });
      }

      default:
        res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE", "PATCH"]);
        return res.status(405).json({ error: `Method ${method} Not Allowed` });
    }
  } catch (err) {
    console.error("Admin products API error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
}