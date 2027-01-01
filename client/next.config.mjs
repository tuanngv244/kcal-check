import path from "node:path";
export default {
  async rewrites() {
    return [{ source: "/og", destination: "/kalo-kcal.png" }];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ans-game.fun" }],
        destination: "https://ans-game.fun/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  devIndicators: false,
  outputFileTracingRoot: path.resolve(import.meta.dirname, ".."),
  experimental: { optimizePackageImports: ["@phosphor-icons/react"] },
};
