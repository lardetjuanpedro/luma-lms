import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Data-driven content can embed images from any HTTPS host (GitHub, CDNs…).
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  experimental: {
    // Keep @react-pdf/renderer (used by the certificate API route) external so
    // Vercel's serverless bundler does not choke on its Node dependencies.
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
  },
};

export default withNextIntl(nextConfig);
