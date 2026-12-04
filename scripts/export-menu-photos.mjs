// Menu photos: crops the shoot originals to 4:3 around the product and writes web JPGs to public/images/menu.
// Run: node scripts/export-menu-photos.mjs <folder with originals> public/images/menu
// Originals (Dec 2026 shoot) are too big for git; they live in the project files. Change a centre (0-1) to move a crop.
import sharp from "sharp";
import path from "node:path";

const [src, out] = process.argv.slice(2);
// [file, slug, centerX (0-1), centerY (0-1), { aspect, scale }?] -> 4:3 crop (or `aspect`), as large as fits, centred there.
const jobs = [
  ["classic.jpg","clasic",0.47,0.56],["hot_boy.jpg","hot-boy",0.5,0.5],["double.jpg","double",0.5,0.51],
  ["crispy_1.jpg","crispy",0.46,0.5],["hot_honey_2.jpg","hot-honey",0.46,0.5],["crispy_bacon_2.jpg","crispy-bacon",0.49,0.5],
  ["cartofi.jpg","fries",0.5,0.5],["chips.jpg","chips",0.38,0.5],
  ["Burgerash-40.jpg","cola",0.5,0.5],["Burgerash-42.jpg","fanta",0.49,0.5],["Burgerash-41.jpg","sprite",0.48,0.5],["Burgerash-43.jpg","water",0.48,0.5],
  // Second shots, shown on desktop hover (src/lib/menuPhotos.ts).
  ["crispy.jpg","crispy-2",0.5,0.5],["hot_honey.jpg","hot-honey-2",0.5,0.5],["vrispy_bacon.jpg","crispy-bacon-2",0.5,0.5],
  // Drinks shelf (DrinkShelf.tsx): tall 3:4 crops, 90% of the photo height, around the can/bottle.
  ["Burgerash-40.jpg","cola-tall",0.5,0.5,{ aspect: 3 / 4, scale: 0.9 }],["Burgerash-42.jpg","fanta-tall",0.49,0.5,{ aspect: 3 / 4, scale: 0.9 }],
  ["Burgerash-41.jpg","sprite-tall",0.48,0.5,{ aspect: 3 / 4, scale: 0.9 }],["Burgerash-43.jpg","water-tall",0.48,0.5,{ aspect: 3 / 4, scale: 0.9 }],
];
for (const [f, slug, cx, cy, opt = {}] of jobs) {
  const aspect = opt.aspect ?? 4 / 3, scale = opt.scale ?? 1;
  const img = sharp(path.join(src, f)).rotate(); const { width: W, height: H } = await img.metadata();
  let w = W * scale, h = w / aspect; if (h > H * scale) { h = H * scale; w = h * aspect; }
  w = Math.round(w); h = Math.round(h);
  const left = Math.min(W - w, Math.max(0, Math.round(cx * W - w / 2))), top = Math.min(H - h, Math.max(0, Math.round(cy * H - h / 2)));
  const info = await img.extract({ left, top, width: w, height: h }).resize(aspect >= 1 ? { width: 1200, withoutEnlargement: true } : { height: 1000, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, slug + ".jpg"));
  console.log(slug, W, H, "->", info.width, info.height, Math.round(info.size / 1024) + "KB");
}
