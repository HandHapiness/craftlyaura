import React, { useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CONFIG } from "./gridConfig";
import { rigState, EMPTY_COLORS, matchesFilter, calculateGridDimensions } from "./gridState";
import { ShoeTile } from "./ShoeTile";

class TileErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    componentDidCatch() {}
    render() {
        if (this.state.hasError) return null;
        return this.props.children;
    }
}

// --- OPTIMIZED COMPONENT: GRID CANVAS ---
// Renders a single set of items with Time-Sliced mounting
export function GridCanvas({
    items,
    gridVisible,
    transitionStartTime,
    interactive,
    filter = "all",
    colorFilter = EMPTY_COLORS,
    gridSettings,
    onOpenGallery,
    galleryOpen = false,
    isDark = false,
    currency = "USD",
    currencyRates = null,
}) {
    const itemSize = gridSettings?.itemSize || CONFIG.itemSize;
    const gap = gridSettings?.gap ?? CONFIG.gap;
    const gridCols = gridSettings?.gridCols || CONFIG.gridCols;
    const titleFontSize = gridSettings?.titleFontSize ?? CONFIG.titleFontSize ?? 1.35;
    const priceFontSize = gridSettings?.priceFontSize ?? CONFIG.priceFontSize ?? 1.35;

    // Calculate filtered items and their new positions
    const { mappedItems, filteredGridDims } = useMemo(() => {
        const spacing = itemSize + gap;
        const filteredItems = items.filter((item) =>
            matchesFilter(item, filter, colorFilter)
        );
        const filteredCount = filteredItems.length;
        const filteredDims = calculateGridDimensions(filteredCount, {
            gridCols,
            itemSize,
            gap,
        });
        const originalDims = calculateGridDimensions(items.length, {
            gridCols,
            itemSize,
            gap,
        });
        const maxDelay = gridVisible
            ? CONFIG.enterStaggerDelay
            : CONFIG.exitStaggerDelay;
        let filteredIdx = 0;
        const mapped = items.map((shoe, i) => {
            const matches = matchesFilter(shoe, filter, colorFilter);
            let targetPos;
            if (matches) {
                const col = filteredIdx % filteredDims.cols;
                const row = Math.floor(filteredIdx / filteredDims.cols);
                targetPos = {
                    x:
                        col * spacing -
                        filteredDims.width / 2 +
                        spacing / 2,
                    y:
                        -(row * spacing) +
                        filteredDims.height / 2 -
                        spacing / 2,
                };
                filteredIdx++;
            } else {
                const col = i % originalDims.cols;
                const row = Math.floor(i / originalDims.cols);
                targetPos = {
                    x:
                        col * spacing -
                        originalDims.width / 2 +
                        spacing / 2,
                    y:
                        -(row * spacing) +
                        originalDims.height / 2 -
                        spacing / 2,
                };
            }
            const seededFraction = (((i * 9301 + 49297) % 233280) / 233280);
            return {
                ...shoe,
                index: i,
                randomDelay: seededFraction * maxDelay,
                basePos: targetPos,
                matchesFilter: matches,
            };
        });
        return {
            mappedItems: mapped,
            filteredGridDims: filteredDims,
        };
    }, [items, filter, colorFilter, gridVisible, itemSize, gap, gridCols]);
    // --- TIME-SLICED MOUNTING ---
    // Start with 0 items rendered for entering grids.
    // Every frame, add more items to prevent GPU texture upload spike.
    // If EXITING, render everything immediately (no need to stagger out).
    const [mountedCount, setMountedCount] = useState(() => {
        if (!gridVisible) return items.length;
        if (rigState.activeId !== null) return Math.min(items.length, Math.max(12, rigState.activeId + 2));
        return 0;
    });
    useFrame(() => {
        // 5 items per frame @ 60fps = ~12 frames (200ms) to load 60 items.
        // Fast enough to be invisible, slow enough to fix the lag.
        if (mountedCount < mappedItems.length) {
            const minNeeded = rigState.activeId !== null ? Math.min(mappedItems.length, rigState.activeId + 1) : 0;
            setMountedCount((prev) =>
                Math.min(Math.max(prev + 5, minNeeded), mappedItems.length)
            );
        }
    });
    return (
        <>
            {mappedItems.map((item, i) => {
                // Only render if within the mounted count
                if (i > mountedCount) return null;
                return (
                    <TileErrorBoundary key={`${item.sku || item.product_url || item.title || "item"}-${item.index}`}>
                        <ShoeTile
                            data={item}
                            index={item.index}
                            basePos={item.basePos}
                            gridVisible={gridVisible}
                            transitionStartTime={transitionStartTime}
                            interactive={interactive && item.matchesFilter}
                            matchesFilter={item.matchesFilter}
                            gridHeight={filteredGridDims.height}
                            itemSize={itemSize}
                            titleFontSize={titleFontSize}
                            priceFontSize={priceFontSize}
                            onOpenGallery={onOpenGallery}
                            galleryOpen={galleryOpen}
                            isDark={isDark}
                            currency={currency}
                            currencyRates={currencyRates}
                        />
                    </TileErrorBoundary>
                );
            })}
        </>
    );
}
