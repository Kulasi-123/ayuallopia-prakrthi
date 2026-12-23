import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // On Vercel (Services mode), top-level vercel.json routes /api/(.*) directly
    // to the FastAPI `backend` service. Keep localhost proxy for local `npm run dev`.
    if (process.env.VERCEL) {
      return [];
    }
    const backendUrl =
      process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl.replace(/\/$/, "")}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
