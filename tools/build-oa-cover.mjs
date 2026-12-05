// Builds the LINE Official Account profile cover ("header") image carrying the
// add-friend QR. LINE has no API for the OA cover: the PNG this writes is
// uploaded by hand in LINE Official Account Manager (Profile -> background image).
//
// Why the QR belongs on the cover: the account is unverified, so it does not turn
// up in LINE's search. The profile page is the thing existing friends screenshot
// and forward, so the cover has to carry the add-friend path itself - a QR big
// enough to scan off someone else's screen, plus the URL in plain text.
//
// Two modes:
//   * Drop the current cover art in as assets/line-oa-cover-base.(png|jpg) and
//     the QR is laid over it as a white badge, leaving your existing artwork and
//     wording untouched. Output keeps the base image's own dimensions.
//   * With no base file, it renders a plain brand-green cover around the QR.
//
// Tune BADGE_CORNER / BADGE_WIDTH_RATIO if the badge lands on top of text in the
// base art. Keep it out of the lower-left: the round account icon sits there on
// the profile page, and the action buttons cover the bottom strip.
//
// Run: `npm run oa:cover` (or `node tools/build-oa-cover.mjs`).
import { Resvg } from "@resvg/resvg-js";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, extname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const assets = resolve(here, "../apps/liff/public/assets");
const qrPath = resolve(assets, "line-add-friend-376psvih.png");
const outPath = resolve(assets, "line-oa-cover.png");

// Your current cover art, exported from LINE Official Account Manager.
const BASE_CANDIDATES = [
  "line-oa-cover-base.png",
  "line-oa-cover-base.webp",
  "line-oa-cover-base.jpg",
  "line-oa-cover-base.jpeg",
];

// Where the QR badge sits on the base art: "top-right" | "top-left" | "bottom-right".
const BADGE_CORNER = "top-right";
// Manual placement wins over BADGE_CORNER: the badge's top-left corner as a
// share of the cover's width and height. The current art fills the top-right
// with headline copy, so the badge sits centred just below that copy - clear of
// the round account icon that overlaps the lower left of the profile page, and
// pulled well in from the right edge. The base art is 3:2 while LINE's profile
// background is taller, so a crop eats the left and right sides first: anything
// past roughly 90% of the width is liable to be cut off.
const BADGE_AT = { x: 0.532, y: 0.465 };
const BADGE_WIDTH_RATIO = 0.28; // badge width as a share of the cover width
const BADGE_MARGIN_RATIO = 0.04;

// Decoded from the QR asset itself, so the printed text and the QR cannot drift
// apart. Swap in the shorter `lin.ee/...` link from LINE Official Account
// Manager if you regenerate the QR there - it is easier to type.
const ADD_FRIEND_TEXT = "line.me/R/ti/p/@376psvih";

// Brand tokens from apps/liff/DESIGN.md.
const GREEN = "#1F8A43";
const GREEN_DEEP = "#146E33";
const ORANGE = "#E5861C";
const INK = "#1F2937";

const FONT = "'Leelawadee UI', 'Noto Sans Thai', 'Segoe UI', Tahoma, sans-serif";

const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
const dataUri = (file) => {
  const ext = extname(file).toLowerCase();
  // resvg silently drops WebP: it reports no error and renders the image as
  // blank, so refuse it here rather than ship a cover with no artwork on it.
  if (ext === ".webp") {
    throw new Error(
      `WebP is not rasterized by resvg: convert ${file} to PNG first, e.g.
` +
        `  powershell -c "Add-Type -AssemblyName PresentationCore; ` +
        `$d=[System.Windows.Media.Imaging.BitmapDecoder]::Create([uri]'<in.webp>','None','OnLoad'); ` +
        `$e=New-Object System.Windows.Media.Imaging.PngBitmapEncoder; ` +
        `$e.Frames.Add($d.Frames[0]); $f=[IO.File]::Create('<out.png>'); $e.Save($f); $f.Close()"`
    );
  }
  return `data:${MIME[ext] ?? "image/jpeg"};base64,${readFileSync(file).toString("base64")}`;
};

// Enough of a PNG/WebP/JPEG header reader to size the canvas to the base art.
function imageSize(file) {
  const buf = readFileSync(file);
  if (buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const kind = buf.toString("ascii", 12, 16);
    if (kind === "VP8X") {
      return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
    }
    if (kind === "VP8L") {
      const bits = buf.readUInt32LE(21);
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (kind === "VP8 ") {
      return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    }
  }
  let off = 2;
  while (off < buf.length) {
    if (buf[off] !== 0xff) { off += 1; continue; }
    const marker = buf[off + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { h: buf.readUInt16BE(off + 5), w: buf.readUInt16BE(off + 7) };
    }
    off += 2 + buf.readUInt16BE(off + 2);
  }
  throw new Error(`cannot read image size: ${file}`);
}

const qrUri = dataUri(qrPath);
const basePath = BASE_CANDIDATES.map((n) => resolve(assets, n)).find(existsSync);

// A white card holding the QR with the URL printed underneath, so the badge
// stays legible over any artwork.
function qrCard({ x, y, w, label }) {
  const quiet = Math.round(w * 0.075);
  const qr = w - quiet * 2;
  const labelSize = Math.round(w * 0.062);
  const labelBand = label ? Math.round(labelSize * 1.9) : quiet;
  const h = quiet + qr + labelBand;
  const rx = Math.round(w * 0.08);
  return {
    h,
    svg:
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#FFFFFF" filter="url(#lift)"/>` +
      `<image href="${qrUri}" x="${x + quiet}" y="${y + quiet}" width="${qr}" height="${qr}" ` +
      `preserveAspectRatio="xMidYMid meet"/>` +
      (label
        ? `<text x="${x + w / 2}" y="${y + quiet + qr + Math.round(labelSize * 1.3)}" text-anchor="middle" ` +
          `font-family="${FONT}" font-size="${labelSize}" font-weight="600" fill="${INK}">${label}</text>`
        : ""),
  };
}

let W;
let H;
let body;

if (basePath) {
  ({ w: W, h: H } = imageSize(basePath));
  const margin = Math.round(W * BADGE_MARGIN_RATIO);
  const cardW = Math.round(W * BADGE_WIDTH_RATIO);
  const probe = qrCard({ x: 0, y: 0, w: cardW, label: ADD_FRIEND_TEXT });
  const x = BADGE_AT ? Math.round(W * BADGE_AT.x) : BADGE_CORNER.endsWith("left") ? margin : W - margin - cardW;
  const y = BADGE_AT ? Math.round(H * BADGE_AT.y) : BADGE_CORNER.startsWith("bottom") ? H - margin - probe.h : margin;
  body =
    `<image href="${dataUri(basePath)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>` +
    qrCard({ x, y, w: cardW, label: ADD_FRIEND_TEXT }).svg;
} else {
  // LINE publishes no recommended pixel size for the OA background and lets you
  // pick the display range on upload, so centre the QR in a 1080x878 frame.
  W = 1080;
  H = 878;
  const cardW = 520;
  const card = qrCard({ x: (W - cardW) / 2, y: 108, w: cardW, label: null });
  body =
    `<defs><linearGradient id="bg" x1="0" y1="0" x2="0.35" y2="1">` +
    `<stop offset="0" stop-color="${GREEN}"/><stop offset="1" stop-color="${GREEN_DEEP}"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    `<g fill="#FFFFFF" opacity="0.06"><circle cx="86" cy="70" r="200"/><circle cx="1020" cy="730" r="250"/></g>` +
    `<text x="${W / 2}" y="76" text-anchor="middle" font-family="${FONT}" font-size="46" font-weight="700" ` +
    `fill="#FFFFFF" letter-spacing="0.5">MyDietitian</text>` +
    card.svg +
    `<text x="${W / 2}" y="702" text-anchor="middle" font-family="${FONT}" font-size="44" font-weight="700" ` +
    `fill="#FFFFFF">สแกนเพื่อเพิ่มเพื่อน</text>` +
    `<text x="${W / 2}" y="758" text-anchor="middle" font-family="${FONT}" font-size="29" fill="#FFFFFF" ` +
    `opacity="0.9">${ADD_FRIEND_TEXT}</text>` +
    `<rect x="${W / 2 - 54}" y="792" width="108" height="6" rx="3" fill="${ORANGE}"/>`;
}

const DEFS =
  `<defs><filter id="lift" x="-25%" y="-25%" width="150%" height="150%">` +
  `<feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#0B2E18" flood-opacity="0.28"/>` +
  `</filter></defs>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${body}</svg>`;
const png = new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
writeFileSync(outPath, png);
console.log(
  `${basePath ? `Overlaid QR badge on ${basePath.split(/[\/]/).pop()}` : "No base cover found - rendered the plain brand cover"}\n` +
    `Wrote ${W}x${H} (${(png.length / 1024).toFixed(0)} KB) -> ${outPath}`
);
