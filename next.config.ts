import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gi.esmplus.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
