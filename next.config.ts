import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["192.168.56.1"],
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
