import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Supabase Storage public bucket (production attachments)
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

export default nextConfig;
