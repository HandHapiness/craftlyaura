// src/components/blog/ArticleProducts3DSidebar.jsx
// Interactive WebGL 3D product grid panel docked beside Journal articles,
// matching the homepage 3D storefront aesthetics for Moroccan Kitchen & related categories.
import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowUpRight, Box, ShoppingBag, Sparkles } from "lucide-react";
import "@/components/HoloCardMaterial";
import { useSafeTexture } from "@/lib/safeTexture";
import { useStorefront } from "@/context/StorefrontContext";
import { useCustomer } from "@/context/CustomerContext";
import BuyNowCheckoutModal, { prefetchCheckoutSettings } from "@/components/BuyNowCheckoutModal";

const CARD_W = 2.15;
const CARD_H = 2.55;
const COL_GAP = 2.5;
const ROW_GAP = 2.95;

function SidebarProductCard({
  product,
  index,
  total,
  scrollRef,
  isSelected,
  onSelect,
}) {
  const groupRef = useRef();
  const matRef = useRef();
  const [hovered, setHovered] = useState(false);
  const texture = useSafeTexture(product.image_url);

  const col = index % 2;
  const row = Math.floor(index / 2);
  const totalRows = Math.max(1, Math.ceil(total / 2));
  const baseX = (col - 0.5) * COL_GAP;
  const baseY = ((totalRows - 1) * ROW_GAP) / 2 - row * ROW_GAP;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const offsetY = scrollRef.current;

    const worldY = baseY + offsetY;
    // Gentle architectural cylindrical warp echoing homepage curved 3D wall
    const distFromCenter = Math.hypot(baseX, worldY * 0.65);
    const curveZ = -Math.pow(distFromCenter, 2) * 0.045;
    const targetZ = curveZ + (isSelected ? 0.55 : hovered ? 0.28 : 0);
    const targetScale = isSelected ? 1.07 : hovered ? 1.04 : 1.0;

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, baseX, 0.14);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, worldY, 0.14);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.14);
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.14));

    const targetRotY = -baseX * 0.09 + (hovered ? Math.sin(t * 2.2) * 0.04 : 0);
    const targetRotX = worldY * 0.035;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.12);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.12);

    if (matRef.current) {
      matRef.current.uTime += delta;
      matRef.current.uActive = THREE.MathUtils.lerp(matRef.current.uActive, isSelected ? 1 : 0, 0.15);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[baseX, baseY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      <mesh>
        <planeGeometry args={[CARD_W, CARD_H, 16, 16]} />
        <holoCardMaterial
          ref={matRef}
          uTexture={texture}
          uOpacity={1}
          uActive={isSelected ? 1 : 0}
          transparent
        />
      </mesh>
      {/* Subtle architectural frame edge */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[CARD_W + 0.08, CARD_H + 0.08]} />
        <meshBasicMaterial
          color={isSelected ? "#c89b3c" : "#d6cfc2"}
          transparent
          opacity={isSelected ? 0.85 : 0.35}
        />
      </mesh>
    </group>
  );
}

function SidebarScene({ items, selectedIndex, onSelect, targetScrollRef }) {
  const smoothScrollRef = useRef(0);
  const maxRows = Math.max(1, Math.ceil(items.length / 2));
  const maxPan = Math.max(0, ((maxRows - 2) * ROW_GAP) / 2 + 0.4);

  useFrame(() => {
    targetScrollRef.current = THREE.MathUtils.clamp(targetScrollRef.current, -maxPan, maxPan);
    smoothScrollRef.current = THREE.MathUtils.lerp(
      smoothScrollRef.current,
      targetScrollRef.current,
      0.16
    );
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 8]} intensity={0.8} />
      {items.map((prod, idx) => (
        <SidebarProductCard
          key={prod.id || prod.sku || prod.title || idx}
          product={prod}
          index={idx}
          total={items.length}
          scrollRef={smoothScrollRef}
          isSelected={selectedIndex === idx}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}

export default function ArticleProducts3DSidebar({
  products = [],
  matchType = "category",
  relatedCategories = [],
}) {
  const { isDark, formatUsd } = useStorefront();
  const { addToCart, setCartDrawerOpen } = useCustomer();

  const items = useMemo(
    () => (Array.isArray(products) ? products.slice(0, 16) : []),
    [products]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [addedNotice, setAddedNotice] = useState("");
  const [buyNowOpen, setBuyNowOpen] = useState(false);
  const targetScrollRef = useRef(0);
  const dragStateRef = useRef({ active: false, startY: 0, startScroll: 0 });

  const safeIdx = selectedIndex < items.length ? selectedIndex : 0;
  const activeProduct = items[safeIdx] || null;

  const isKitchenArticle = relatedCategories.some((c) =>
    String(c || "").toLowerCase().includes("kitchen")
  );

  const headerLabel =
    matchType === "category"
      ? relatedCategories[0] || "Featured Pieces"
      : isKitchenArticle
      ? "Moroccan Kitchen Collection"
      : "Artisan Studio Selection";

  const subNote =
    matchType === "category"
      ? "Interactive 3D showcase · Click or drag any piece"
      : isKitchenArticle
      ? "Curated studio crafts · Items tagged Moroccan Kitchen appear here automatically"
      : "Interactive 3D showcase · Click or drag to inspect";

  const handleSelect = (idx) => {
    setSelectedIndex(idx);
    const totalRows = Math.max(1, Math.ceil(items.length / 2));
    const row = Math.floor(idx / 2);
    const cardY = ((totalRows - 1) * ROW_GAP) / 2 - row * ROW_GAP;
    targetScrollRef.current = -cardY;
  };

  const handleAddToCart = async () => {
    if (!activeProduct) return;
    await addToCart(activeProduct, 1, null, { openDrawer: false });
    setAddedNotice("Added to Cart");
    setTimeout(() => setAddedNotice(""), 1800);
    setCartDrawerOpen(true);
  };

  const handleBuyNow = () => {
    if (!activeProduct) return;
    prefetchCheckoutSettings();
    setBuyNowOpen(true);
  };

  if (items.length === 0) {
    return null;
  }

  const productLinkKey = encodeURIComponent(activeProduct?.sku || activeProduct?.id || "");

  return (
    <aside
      aria-label="Interactive 3D Related Products"
      style={{
        position: "sticky",
        top: "82px",
        borderRadius: "16px",
        border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(59,35,20,0.12)",
        background: isDark ? "#141419" : "#ffffff",
        overflow: "hidden",
        boxShadow: isDark
          ? "0 16px 42px rgba(0,0,0,0.45)"
          : "0 14px 36px rgba(44,26,14,0.08)",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "14px 16px",
          borderBottom: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(59,35,20,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "11px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "0.09em",
              color: isDark ? "#d6b89c" : "#8b5a2b",
            }}
          >
            <Box size={13} />
            <span>3D Shop · {headerLabel}</span>
          </div>
          <p
            style={{
              margin: "3px 0 0",
              fontSize: "11.5px",
              color: isDark ? "#9f998e" : "#736357",
            }}
          >
            {subNote}
          </p>
        </div>

        <span
          style={{
            fontSize: "11px",
            fontWeight: "600",
            color: isDark ? "#d4d4d8" : "#3b2314",
            background: isDark ? "rgba(255,255,255,0.08)" : "rgba(59,35,20,0.06)",
            padding: "4px 8px",
            borderRadius: "6px",
            whiteSpace: "nowrap",
          }}
        >
          {items.length} pcs
        </span>
      </div>

      {/* 3D WebGL Grid Canvas */}
      <div
        style={{
          height: "370px",
          position: "relative",
          background: isDark
            ? "radial-gradient(circle at center, #1e1d24 0%, #111116 100%)"
            : "radial-gradient(circle at center, #f6f2eb 0%, #ebe3d6 100%)",
          cursor: "grab",
          touchAction: "pan-x",
        }}
        onPointerDown={(e) => {
          dragStateRef.current = {
            active: true,
            startY: e.clientY,
            startScroll: targetScrollRef.current,
          };
        }}
        onPointerMove={(e) => {
          if (!dragStateRef.current.active) return;
          const dy = e.clientY - dragStateRef.current.startY;
          targetScrollRef.current = dragStateRef.current.startScroll - dy * 0.015;
        }}
        onPointerUp={() => {
          dragStateRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragStateRef.current.active = false;
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > 2) {
            e.preventDefault();
            targetScrollRef.current -= e.deltaY * 0.008;
          }
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 7.6], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
        >
          <SidebarScene
            items={items}
            selectedIndex={safeIdx}
            onSelect={handleSelect}
            targetScrollRef={targetScrollRef}
          />
        </Canvas>

        {/* Bottom-left subtle drag hint */}
        <div
          style={{
            position: "absolute",
            bottom: "8px",
            left: "10px",
            pointerEvents: "none",
            fontSize: "10.5px",
            fontWeight: "600",
            color: isDark ? "rgba(255,255,255,0.58)" : "rgba(44,26,14,0.62)",
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <Sparkles size={11} />
          <span>Scroll or click 3D card</span>
        </div>
      </div>

      {/* Quick Item Switcher Thumbnails */}
      {items.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "6px",
            padding: "8px 12px",
            overflowX: "auto",
            borderTop: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(59,35,20,0.07)",
            background: isDark ? "rgba(255,255,255,0.02)" : "#faf7f2",
          }}
        >
          {items.map((prod, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={`${prod.id || prod.sku || idx}-thumb`}
                type="button"
                onClick={() => handleSelect(idx)}
                title={prod.title}
                style={{
                  width: "40px",
                  height: "40px",
                  flexShrink: 0,
                  borderRadius: "6px",
                  overflow: "hidden",
                  padding: 0,
                  border: active
                    ? "2px solid #c89b3c"
                    : isDark
                    ? "1px solid rgba(255,255,255,0.12)"
                    : "1px solid rgba(59,35,20,0.14)",
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={prod.image_url}
                  alt={prod.title}
                  loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Product Details + Buy Now / Cart */}
      {activeProduct && (
        <div
          style={{
            padding: "16px",
            borderTop: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(59,35,20,0.08)",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "10.5px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: isDark ? "#d6b89c" : "#8b5a2b",
                }}
              >
                {activeProduct.brand || "Moroccan Artisan"}
              </div>
              <h4
                style={{
                  margin: "3px 0 0",
                  fontSize: "14.5px",
                  fontWeight: "700",
                  lineHeight: 1.3,
                  color: isDark ? "#f5f5f4" : "#1f1812",
                }}
              >
                {activeProduct.title}
              </h4>
            </div>
            <div
              style={{
                fontSize: "16px",
                fontWeight: "700",
                color: isDark ? "#86efac" : "#2c1a0e",
                whiteSpace: "nowrap",
              }}
            >
              {formatUsd(activeProduct.price)}
            </div>
          </div>

          {activeProduct.description && (
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                lineHeight: 1.48,
                color: isDark ? "#b8b2a6" : "#5c4d41",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {activeProduct.description}
            </p>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "2px" }}>
            <button
              type="button"
              onClick={handleBuyNow}
              style={{
                background: isDark ? "#d6b89c" : "#2c1a0e",
                color: isDark ? "#1a1410" : "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "9px 12px",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              style={{
                background: "transparent",
                color: isDark ? "#f4f1ea" : "#2c1a0e",
                border: isDark ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(44,26,14,0.22)",
                borderRadius: "8px",
                padding: "9px 12px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "5px",
              }}
            >
              <ShoppingBag size={13} />
              <span>{addedNotice || "Add to Cart"}</span>
            </button>
          </div>

          <Link
            href={productLinkKey ? `/?product=${productLinkKey}` : "/"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              fontSize: "11.5px",
              fontWeight: "600",
              color: isDark ? "#c89b3c" : "#8b5a2b",
              textDecoration: "none",
              paddingTop: "2px",
            }}
          >
            <span>Open in Full 3D Storefront</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      )}

      <BuyNowCheckoutModal
        open={buyNowOpen}
        items={activeProduct ? [{ product: activeProduct, qty: 1, unitPrice: activeProduct.price }] : []}
        onClose={() => setBuyNowOpen(false)}
        fallbackStripeEnabled={true}
      />
    </aside>
  );
}
