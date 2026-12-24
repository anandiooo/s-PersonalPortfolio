import withBundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

/**
 * Every page is built ahead of time, but `output: "export"` has to stay off. It
 * would silently drop the redirects below, the image optimiser and the pause
 * switch in `src/proxy.ts`.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Don't advertise the framework in an `X-Powered-By` response header.
  poweredByHeader: false,

  images: { formats: ["image/avif", "image/webp"] },

  /**
   * Addresses people may guess, and addresses that moved. When a published
   * project gets a new slug, add its old one here with `permanent: true`.
   *
   * Sources are exact on purpose: `/about/:path*` would also catch the pictures
   * in `public/about/`.
   */
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/photography", destination: "/#about", permanent: true },
      { source: "/work", destination: "/#work", permanent: false },
      { source: "/projects", destination: "/#work", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
    ];
  },
};

// `pnpm analyze` opens a map of what is in the JavaScript.
export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
})(nextConfig);
