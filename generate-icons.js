import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const svgContent = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" rx="22" fill="#fbe6ec"/>
  <rect x="2" y="2" width="96" height="96" rx="20" fill="#fbe6ec" stroke="#f6dbe3" stroke-width="1.5"/>
  <path d="M 22 26 L 72 26 L 28 72 L 68 72" stroke="#97294f" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 66 62 L 80 72 L 66 82 Z" fill="#97294f" stroke-linejoin="round"/>
  <path d="M 24 26 L 70 26 L 30 72 L 68 72" stroke="#ffffff" stroke-width="2.4" stroke-dasharray="4 4" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>
  <g transform="translate(77, 16) scale(0.9)">
    <path d="M 0 -7 Q 0 0 7 0 Q 0 0 0 7 Q 0 0 -7 0 Q 0 0 0 -7 Z" fill="#97294f"/>
  </g>
  <g transform="translate(16, 52) scale(0.65)">
    <path d="M 0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z" fill="#b06b83"/>
  </g>
  <g transform="translate(38, 14)">
    <path d="M -2 4 C -7 6 -6 12 0 8 C 4 6 2 3 -2 4 Z" fill="#8da38c"/>
    <circle cx="0" cy="-4" r="3.2" fill="#f8c3d3"/>
    <circle cx="3.8" cy="-1.2" r="3.2" fill="#f8c3d3"/>
    <circle cx="2.4" cy="3.2" r="3.2" fill="#f8c3d3"/>
    <circle cx="-2.4" cy="3.2" r="3.2" fill="#f8c3d3"/>
    <circle cx="-3.8" cy="-1.2" r="3.2" fill="#f8c3d3"/>
    <circle cx="0" cy="0.5" r="2.2" fill="#7a1f3d"/>
  </g>
  <g transform="translate(24, 82) scale(0.85)">
    <path d="M 2 -4 C 7 -6 8 -11 1 -8 C -3 -6 -1 -3 2 -4 Z" fill="#8da38c"/>
    <circle cx="0" cy="-3.6" r="3" fill="#f4b5c7"/>
    <circle cx="3.4" cy="-1" r="3" fill="#f4b5c7"/>
    <circle cx="2" cy="3" r="3" fill="#f4b5c7"/>
    <circle cx="-2" cy="3" r="3" fill="#f4b5c7"/>
    <circle cx="-3.4" cy="-1" r="3" fill="#f4b5c7"/>
    <circle cx="0" cy="0.4" r="2" fill="#7a1f3d"/>
  </g>
</svg>`;

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Write favicon.svg
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), svgContent, 'utf-8');

// 2. Generate PNG sizes
const svgBuffer = Buffer.from(svgContent);

async function run() {
  await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(publicDir, 'favicon-32x32.png'));
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'icon-192.png'));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'icon-512.png'));
  // Also favicon.ico (can be a 32x32 png saved as favicon.ico or copied)
  await sharp(svgBuffer).resize(48, 48).png().toFile(path.join(publicDir, 'favicon.ico'));

  console.log('Successfully generated all icon assets in /public');
}

run().catch(console.error);
