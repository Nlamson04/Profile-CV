import { profile } from "@/data/profile";
export default function sitemap() {
  return ["", "/projects", "/contact", "/cv", "/3d"].map((path) => ({
    url: profile.domain + path,
  }));
}
