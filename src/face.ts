import glyphs from "@fontsource/aldrich/files/aldrich-latin-400-normal.woff";
import type { ClockReading, ClockSettings } from "./clock.ts";

type Glyph = { width: number; path?: string };

function getGlyph(character: string): Glyph {
  const glyph = glyphs[character];
  if (typeof glyph !== "object") {
    throw new Error(`Missing clock font glyph: ${character}`);
  }
  return glyph;
}

function escapeXml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

export function renderFace(reading: ClockReading, settings: ClockSettings): string {
  const digits = settings.showColons ? reading.time : reading.time.replaceAll(":", " ");
  let width = 0;
  const paths: string[] = [];

  for (const character of digits) {
    const glyph = getGlyph(character);
    if (glyph.path) {
      paths.push(`<path transform="translate(${width} 0)" d="${glyph.path}"/>`);
    }
    width += glyph.width;
  }

  // Keep the two-digit scale and center the shorter time without stretching it.
  const omittedWidth = reading.time.indexOf(":") === 1 ? getGlyph("0").width : 0;
  const scaleX = 136 / (width + omittedWidth);
  const left = (144 - width * scaleX) / 2;
  const height = settings.showSeconds ? 38 : 46;
  const baseline = (reading.date ? 73 : 85) + height / 2;
  const label = [reading.zone, reading.period].filter(Boolean).join("  ");
  const labelSize = label.length > 8 ? 17 : 23;
  const title = escapeXml(`${reading.time} ${label} ${reading.date}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">
    <title>${title}</title>
    <rect width="144" height="144" fill="#000"/>
    <g text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold">
      <text x="72" y="34" font-size="${labelSize}" fill="#e6eaf0">${escapeXml(label)}</text>
      <text x="72" y="124" font-size="18" fill="#b6bfcc">${escapeXml(reading.date)}</text>
    </g>
    <g fill="${settings.color}" transform="translate(${left} ${baseline}) scale(${scaleX} ${height / glyphs.height})">
      ${paths.join("")}
    </g>
  </svg>`;
}
