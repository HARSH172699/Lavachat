---
name: figma-exact-rn
description: Enforces 100% pixel-accurate Figma-to-React-Native UI implementation copying exact Figma width, height, padding, margin, gap, borderWidth, borderColor, borderRadius, typography, and colors across all mobile screen sizes, followed by a mandatory post-build exact-dimension audit.
---

<objective>
Translate any Figma node into React Native UI that matches the Figma design 1:1 on every mobile screen size — without guessing, improvising, altering layout proportions, wrapping grid columns, or clipping content.
</objective>

<mandatory_rules>
1. **ZERO OWN-MIND INVENTION**: Never guess, eyeball, simplify, or alter any dimension, padding, margin, gap, border, color, opacity, radius, font size, font weight, or alignment from Figma. Every numeric style MUST trace directly to the Figma MCP `get_design_context` / `get_metadata` output and `get_screenshot` visual inspection.
2. **FIGMA-FIRST ASSET & TOKEN EXTRACTION**:
   - Before writing a single line of UI code, call Figma MCP (`get_design_context`, `get_metadata`, `get_screenshot`) for the exact `node-id`.
   - Record every node's exact CSS/Figma numbers:
     - Artboard / Parent frame `width` × `height`
     - Container / Sheet `width`, `height`, `top`/`bottom`/`left`/`right`
     - `borderWidth` (all sides or per-side), `borderColor` (exact hex/rgba + opacity), `borderRadius` (per-corner if asymmetric)
     - `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft`
     - `marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `gap`, `columnGap`, `rowGap`
     - `fontFamily`, `fontWeight`, `fontSize`, `lineHeight`, `color`
     - Icon / Image exact `width`, `height`, `borderRadius`, and download exact raster/SVG assets from Figma URLs.
3. **RESPONSIVE MATH ACROSS ALL MOBILE DEVICES** (using `src/utils/responsive.js`):
   - Always use `rw()`, `rh()`, `rs()`, `rf()`, `figmaText()`, and `useSafeAreaInsets()` / `useWindowDimensions()`.
   - When the Figma artboard height differs from `812` (e.g. `375 × 740`), compute vertical sheet proportions cleanly and clamp `maxHeight` to `windowHeight - Math.max(insets.top, 8)` so it fits cleanly on all phones without cutting off the bottom element.
   - **CRITICAL GRID ANTI-WRAP FORMULA (N-column layouts)**:
     - Any container border (`borderWidth: B`) consumes `2 * B` horizontal dp of the outer width! Never forget to subtract `BORDER_WIDTH * 2`.
     - Sub-pixel DPI scaling (`PixelRatio.roundToNearestPixel`) can push `N * cardWidth + (N - 1) * gap` by `0.5–2dp` over the container's inner width and force the Nth item onto a second line (e.g., 3 items instead of 4).
     - Always compute grid card width using integer flooring + safety pixels:
       ```js
       const SHEET_BORDER = 1; // exact Figma borderWidth
       const H_PAD = Math.floor(rw(FIGMA_H_PAD));
       const COL_GAP = Math.floor(rw(FIGMA_COL_GAP));
       const INNER_WIDTH = SCREEN_WIDTH - SHEET_BORDER * 2 - H_PAD * 2;
       const CARD_WIDTH = Math.floor((INNER_WIDTH - COL_GAP * (COLS - 1) - 2) / COLS);
       ```
     - Explicitly verify for widths `320`, `360`, `375`, `412`, `430`:
       `SHEET_BORDER * 2 + H_PAD * 2 + CARD_WIDTH * COLS + COL_GAP * (COLS - 1) <= SCREEN_WIDTH - 1`.
   - When a row has a known fixed column count (e.g. 4 cards in row 1, 2 in row 2), also ensure `flexWrap: 'wrap'` + floored `CARD_WIDTH` (or explicit row chunks) can NEVER wrap the 4th card down on any device.
4. **NO CLIPPING / EXACT BOTTOM SPACING**:
   - Check the bottom-most Figma element's `top + height` against the sheet `height` and add `Math.max(insets.bottom, rh(figmaBottomGap))` so labels/buttons at the bottom are 100% visible above gesture navigation bars.
   - Wrap modal/sheet bodies in a `ScrollView` (`bounces={false}`, `showsVerticalScrollIndicator={false}`) when needed for ultra-small viewports, while keeping default 375pt/390pt phones showing the entire Figma layout at once with zero vertical cutoff.
</mandatory_rules>

<post_build_verification>
BEFORE claiming the UI task is complete, execute this mandatory verification pass:

1. **Exact Dimension Comparison Audit**: Inspect the written file styles line-by-line against Figma MCP values and confirm 1:1 parity for:
   - Sheet/Root container (`width`, `height`/`minHeight`/`maxHeight`, `bottom`, `borderWidth`, `borderColor`, `borderRadius`, `backgroundColor`)
   - Section containers (`padding`, `margin`, `gap`, `rowGap`, `columnGap`)
   - Dividers (`width`/`marginHorizontal`, `height`, `backgroundColor`, vertical spacing)
   - Every Card / Tile / Icon / Text (`width`, `height`, `paddingHorizontal`, `paddingVertical`, `gap`, `borderRadius`, `fontSize`, `lineHeight`, `fontWeight`, `color`)
2. **Multi-Screen Responsive Math Check**: Verify with actual numbers that N columns fit on 1 row on `360dp`, `375dp`, and `412dp` screens without wrapping, and total content height fits inside standard Android/iOS heights without clipping the bottom row.
3. **Compile & Reload Verification**: Run the Android bundle command (`npx react-native bundle ...`) and trigger Metro reload (`http://localhost:8081/reload`), confirming exit code `0` and HTTP `200`.
</post_build_verification>
