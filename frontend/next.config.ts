import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // All /api/* traffic is handled by `src/app/api/[...path]/route.ts`,
  // which forwards requests privately to the internal FastAPI service via
  // Vercel Service Binding (`process.env.BACKEND_URL`) or localhost:8000 in local dev.
  async redirects() {
    return [
      {
        source: "/landing",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
