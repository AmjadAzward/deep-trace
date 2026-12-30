const backend = process.env.API_ORIGIN || "http://127.0.0.1:8000";
export default {
  devIndicators: false,
  experimental: { proxyClientMaxBodySize: "82mb" },
  async rewrites() {
    if (process.env.VERCEL && !process.env.API_ORIGIN) return [];
    return [{ source: "/api/:path*", destination: backend + "/api/:path*" }];
  },
};
