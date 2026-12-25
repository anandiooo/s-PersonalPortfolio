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
      // Projects lived under /work until the redesign of December 2026.
      { source: "/work/:slug", destination: "/:slug", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/photography", destination: "/#about", permanent: true },
      { source: "/work", destination: "/#work", permanent: false },
      { source: "/projects", destination: "/#work", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
    ];
  },
};

export default nextConfig;
