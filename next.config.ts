import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
    ],
  },
  async headers() {
    return [
      {
        // Contact card: phones offer "Add to Contacts" only with this type.
        source: "/jessica-massimi.vcf",
        headers: [
          { key: "Content-Type", value: "text/vcard; charset=utf-8" },
          { key: "Content-Disposition", value: 'inline; filename="Jessica Massimi.vcf"' },
        ],
      },
    ];
  },
};

export default nextConfig;
