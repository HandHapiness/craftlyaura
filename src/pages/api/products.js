import { getProductsLive } from "@/lib/productsStore";
import { sortProductsNewestFirst } from "@/lib/productVariations";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { products } = await getProductsLive();
    const sorted = sortProductsNewestFirst(Array.isArray(products) ? products : []);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json(sorted);
  } catch (err) {
    console.error("Failed to read products:", err);
    return res.status(500).json({ error: "Failed to load products" });
  }
}
