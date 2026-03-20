import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDir = path.join(__dirname, "..", "public", "media");
const variant = process.argv[2] === "light" ? "light" : "dark";

const htmlPath =
  variant === "light"
    ? path.join(__dirname, "og-image-template-light.html")
    : path.join(__dirname, "og-image-template.html");

const outputPath =
  variant === "light"
    ? path.join(outputDir, "og-image-light.png")
    : path.join(outputDir, "og-image.png");

async function generateOgImage() {
  await mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.screenshot({
      path: outputPath,
      type: "png",
      fullPage: false,
      omitBackground: false,
    });
  } finally {
    await browser.close();
  }

  console.log(`Generated ${variant} variant: ${outputPath}`);
}

generateOgImage().catch((error) => {
  console.error("Failed to generate OG image:", error);
  process.exitCode = 1;
});