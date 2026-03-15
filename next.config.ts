import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production" && process.env.E2E_TEST_SECRET) {
  throw new Error(
    "SECURITY: E2E_TEST_SECRET must not be set in production. Remove it from production environment variables.",
  );
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
