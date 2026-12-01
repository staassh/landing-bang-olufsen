// Widths generated for every master in src/assets/images/raw (keep in sync with src/data/images.pug).
// The masters are already cropped like the Figma frames (art direction per breakpoint).
export const IMAGE_WIDTHS = [
  { test: /^hero-mobile$/, widths: [320, 640, 912] },
  { test: /^hero-tablet$/, widths: [744, 1214] },
  { test: /^hero-desktop$/, widths: [1280, 1920, 2560] },
  { test: /^product-.+-mobile$/, widths: [280, 560] },
  { test: /^product-/, widths: [324, 648, 1200] },
  { test: /^category-.+-mobile$/, widths: [130, 260, 400] },
  { test: /^category-/, widths: [288, 498, 996] },
  { test: /^timeless-mobile$/, widths: [320, 640, 1440] },
  { test: /^timeless-tablet$/, widths: [744, 1440] },
  { test: /^timeless-desktop$/, widths: [1260, 1440] },
];

export const QUALITY = { avif: 55, webp: 78, jpeg: 80 };
