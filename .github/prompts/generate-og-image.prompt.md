---
description: "Use when creating a custom branded OpenGraph image for a specific page or website. Enforces design-system audit, non-generic composition, 1200x630 output, optimization, and metadata integration."
name: "Generate Custom OpenGraph Image"
argument-hint: "Page URL/title + brand details + optional asset paths"
agent: "agent"
---
Generate a custom OpenGraph image that feels native to the target website's design system.

# Rule: Generate Custom OpenGraph Images

## Purpose

When asked to create an OpenGraph (OG) image for a page or website, produce a custom, branded visual that feels native to the site's design system. Do not create a generic card, screenshot, or cookie-cutter template. The image should look intentionally designed for the specific page.

## Output Spec

- Dimensions: 1200 x 630 px
- Format: PNG preferred, or JPEG with quality >= 90
- File size target: under 300 KB after optimization
- Color space: sRGB
- Safe zone: keep critical content within inner 1080 x 540 px (60 px inset on all sides)

## Step 1: Audit the Website Design System

Before generating anything, inspect the site and extract:

1. Color palette
- Primary, secondary, accent, background, and text colors
- Pull from CSS variables (:root), Tailwind config, or computed styles
- Note gradients, duotone, or any signature color treatment

2. Typography
- Heading and body typefaces, with weights and letter spacing
- If web fonts are used (Google Fonts, Adobe Fonts, self-hosted), identify exact family names and weights

3. Visual motifs
- Recurring shapes, grain/noise, border radii, shadows, glass effects, halftone dots, gradients, keylines, illustrations, or grid treatments

4. Layout personality
- Identify style direction (minimal, editorial, brutalist, playful, corporate, etc.)
- Use this to guide composition and whitespace

5. Logo or wordmark
- Find SVG/high-res logo
- Check whether it works on light and dark surfaces

6. Imagery style
- Determine whether the site uses photography, illustration, 3D, abstraction, or no imagery
- Replicate treatment style (contrast, saturation, duotone, etc.)

Output of this step: produce a concise design brief capturing the brand's visual DNA.

## Step 2: Choose Generation Approach

Select the approach that best matches the site and available tools. Preference order:

1. Approach A: HTML/CSS + headless browser render (recommended)
- Build a self-contained HTML composition
- Render at 1200 x 630 using Playwright or Puppeteer
- Best for full CSS support, typography fidelity, layering, and fast iteration

Reference pattern:

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1200px;
      height: 630px;
      overflow: hidden;
      background: #000;
      color: #fff;
      display: flex;
      position: relative;
      font-family: Inter, sans-serif;
    }
  </style>
</head>
<body>
  <!-- Compose with brand-matched layers and hierarchy -->
</body>
</html>
```

```js
import { chromium } from 'playwright';

async function generateOGImage(htmlPath, outputPath) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: outputPath, type: 'png' });
  await browser.close();
}
```

2. Approach B: SVG composition + PNG conversion
- Prefer for vector-heavy brand systems and geometric styles

3. Approach C: Canvas API
- Prefer for pixel-level effects and high-volume pipelines

4. Approach D: Sharp compositing
- Prefer when pre-rendered brand assets already exist

## Step 3: Compose the Image

Layout principles:

- Do not center everything by default
- Favor intentional asymmetric/editorial compositions unless the site's style is strictly centered/minimal
- Establish strong hierarchy: title first, secondary info clearly subordinate
- Preserve breathing room and readability at feed sizes
- Include at least one non-text visual anchor (logo, shape motif, illustration crop, pattern, or color-block)

Content hierarchy (by visual weight):

1. Page title
- Dominant element
- Limit to about 60 characters; truncate or rewrite when needed

2. Visual anchor
- Non-text element grounding the composition

3. Supporting context (optional)
- Site name, author, date, category, or short descriptor

4. URL/domain (optional)
- Subtle only; never primary

Typography rules:

- Use the exact site typeface and weights (no convenience substitutions)
- Heading size: 48 to 80 px based on title length
- Secondary text: 20 to 28 px
- Heading line-height: 1.0 to 1.15
- Body line-height: 1.3 to 1.5
- Match letter spacing if used on site
- Ensure fonts are loaded before rendering (for browser render, await document.fonts.ready)

Color rules:

- Pull colors directly from site CSS/config
- Preserve existing contrast relationships
- Use signature gradients as background/accent if present
- Do not introduce off-brand colors

Texture/polish:

- Mirror site texture choices (grain, keylines, shadows, blur, corner radius)
- Keep effects subtle and brand-consistent

## Step 4: Optimize Output

1. Compress output
- Use pngquant, oxipng, or Sharp compression
- Target under 300 KB

2. Verify legibility at half-size
- Preview at 600 x 315

3. Verify contrast
- Ensure text contrast meets WCAG AA (4.5:1 minimum)

4. Verify dimensions
- Final file must be exactly 1200 x 630

## Step 5: Integrate Metadata

Provide required tags:

```html
<meta property="og:image" content="https://yoursite.com/og/page-name.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:type" content="image/png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://yoursite.com/og/page-name.png" />
```

If using framework metadata systems (for example Next.js, Astro, SvelteKit), wire image output into framework metadata instead of hardcoded tags.

## Anti-Patterns (Must Avoid)

- Generic white card with accent strip
- Generic sans-serif substitutions
- Centered logo + centered text by default
- Page screenshots presented as OG output
- Stock photo backgrounds unrelated to brand style
- Thick border used as fake branding
- Overloaded layouts with too many content elements
- Heavy dark overlays used to compensate for poor composition
- Hardcoded colors guessed from memory

## Completion Checklist

Before delivery, confirm all are true:

- Dimensions are exactly 1200 x 630 px
- Colors come from actual site sources
- Typography matches real site typefaces and weights
- Layout is intentional, not a centered default
- At least one non-text visual element is present
- Title is legible at 600 x 315
- Contrast meets WCAG AA minimum 4.5:1
- File size is under 300 KB
- Final result looks designed specifically for the target site

## Expected Behavior During Execution

- Start by building a concise design brief from the actual site
- Explicitly state chosen rendering approach and why
- Generate OG asset with brand-matched composition and hierarchy
- Run optimization and validation checks
- Return:
  - Output file path
  - Final dimensions
  - Final file size
  - Chosen approach
  - Brief note on how brand system was reflected in the final image
  - Integration snippet (meta tags or framework metadata update)
