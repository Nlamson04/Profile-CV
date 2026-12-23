import sharp from "sharp";
// Conceptual view of the five business tables, with sample keys for explanation.
const nodes = [
  [56, 221, "ChiNhanh", ["PK  MaCN", "    TenCN"]],
  [489, 83, "NhanVien", ["PK  MaNV", "FK  MaCN"]],
  [489, 360, "KhachHang", ["PK  MaKH", "    HoTen"]],
  [923, 360, "TaiKhoan", ["PK  MaTK", "FK  MaKH"]],
  [923, 83, "GiaoDich", ["PK  MaGD", "FK  MaTK"]],
];
const cards = nodes
  .map(
    ([x, y, title, fields]) => `<g transform="translate(${x} ${y})">
 <rect width="296" height="186" rx="10" fill="#10273a" stroke="#54788e" stroke-width="2"/>
 <path stroke="#54788e" d="M0 64H296"/>
 <text x="24" y="41" font-size="26" fill="#81e6ff" font-weight="bold">${title}</text>
 ${fields.map((f, i) => `<text xml:space="preserve" x="24" y="${105 + i * 43}" font-size="21" fill="#e6f2f8">${f}</text>`).join("")}</g>`,
  )
  .join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="630">
<defs><pattern id="p" patternUnits="userSpaceOnUse" width="32" height="32"><circle r="1.4" cx="2" cy="2" fill="#264156"/></pattern></defs>
<rect width="100%" height="100%" fill="#071925"/><rect width="100%" height="100%" fill="url(#p)"/>
<g font-family="Consolas, monospace"><text x="56" y="76" fill="#e6f2f8" font-size="23">TNUT   /   SQL SERVER</text>
<path d="M352 319H420V226H489 M472 226l17 -10m-17 10l17 10 M785 458H856V501H923 M906 501l17 -10m-17 10l17 10 M1053 360V269 M1053 287L1042 269M1053 287L1064 269" fill="none" stroke-width="3" stroke="#56d4ff"/>
${cards}<text x="56" y="578" font-size="18" fill="#a9c8d3">PK   Primary key       FK   Foreign key</text></g></svg>`;
await sharp(Buffer.from(svg))
  .webp({ quality: 92 })
  .toFile("public/assets/projects/tnut-01.webp");
