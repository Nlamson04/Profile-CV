import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: "/downloads/:file.pdf",
        headers: [{ key: "Content-Disposition", value: "attachment" }],
      },
    ];
  },
};
export default config;
