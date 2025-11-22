import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Configure webpack to handle TinyMCE assets
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Copy TinyMCE assets to public directory
      config.resolve.alias = {
        ...config.resolve.alias,
      };
    }
    return config;
  },
};

export default nextConfig;
