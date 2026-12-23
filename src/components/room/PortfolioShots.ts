import porsche1 from "@/assets/images/projects/porsche1.webp";
import kingdom2 from "@/assets/images/projects/kingdom2.webp";
import pho3 from "@/assets/images/projects/pho3.webp";
import aether5 from "@/assets/images/projects/aether5.webp";
import christmas2 from "@/assets/images/projects/christmas2.webp";
import kingdom4 from "@/assets/images/projects/kingdom4.webp";
import pho2 from "@/assets/images/projects/pho2.webp";
import kingdom5 from "@/assets/images/projects/kingdom5.webp";
import porsche2 from "@/assets/images/projects/porsche2.webp";
import aether3 from "@/assets/images/projects/aether3.webp";
import pho4 from "@/assets/images/projects/pho4.webp";
import kingdom1 from "@/assets/images/projects/kingdom1.webp";
export const montage = [
  porsche1.src,
  kingdom2.src,
  pho3.src,
  aether5.src,
  christmas2.src,
  kingdom4.src,
  pho2.src,
  kingdom5.src,
  porsche2.src,
  aether3.src,
  pho4.src,
  kingdom1.src,
];
const extras: Record<string, string[]> = {
  porsche: [porsche1.src, porsche2.src],
  "dark-fantasy": [kingdom2.src, kingdom4.src, kingdom5.src, kingdom1.src],
  aether: [aether5.src, aether3.src],
  pho: [pho3.src, pho2.src, pho4.src],
  christmas: [christmas2.src],
};
export function photographs(project: { slug: string; images: string[] }) {
  return [
    ...project.images.map((n) => "/assets/projects/" + n + ".webp"),
    ...(extras[project.slug] ?? []),
  ];
}
