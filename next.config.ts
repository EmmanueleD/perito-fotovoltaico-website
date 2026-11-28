import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  env: {
    TINA_PUBLIC_IS_LOCAL: process.env.TINA_PUBLIC_IS_LOCAL || 'false',
    TINA_IS_LOCAL: process.env.TINA_PUBLIC_IS_LOCAL || 'false'
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
