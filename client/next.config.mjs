import path from "node:path";
export default {
  devIndicators: false,
  outputFileTracingRoot: path.resolve(import.meta.dirname, ".."),
  experimental: { optimizePackageImports: ["@phosphor-icons/react"] },
};
