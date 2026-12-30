/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async rewrites() {
    const internalApi = process.env.INTERNAL_API_URL;
    if (!internalApi) return [];
    return [
      { source: "/api/:path*", destination: `${internalApi}/api/:path*` },
      { source: "/health", destination: `${internalApi}/health` },
      { source: "/docs", destination: `${internalApi}/docs` },
      { source: "/openapi.json", destination: `${internalApi}/openapi.json` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
