import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Pages retired when the project stopped being open source.
    return [
      { source: "/open-source", destination: "/contact", permanent: true },
      { source: "/docs/contributing", destination: "/contact", permanent: true },
      { source: "/docs/development", destination: "/docs", permanent: true },
    ];
  },
};

export default nextConfig;
