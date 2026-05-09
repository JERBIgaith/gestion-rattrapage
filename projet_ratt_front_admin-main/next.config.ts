import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8084/api/:path*',
      },
    ];
  },
  reactCompiler: true,
};

export default nextConfig;
