import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Allow cross-origin requests from the deployment platform and preview panel
  allowedDevOrigins: [
    // Published URLs
    'tmsapps.space.z.ai',
    'tmsapp.space.z.ai',
    // Allow preview panel subdomains
    '.space.z.ai',
    // Add wildcard patterns for deployment platforms
    '.fcapp.run',
    '.z.ai',
    // Local development
    'localhost',
    'localhost:3000',
  ],
};

export default nextConfig;
