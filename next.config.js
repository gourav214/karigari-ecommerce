/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        // Replace with your actual Supabase project ref, e.g. abcxyz123.supabase.co
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**"
      },
      {
        // Placeholder images only — used in supabase/seed.sql until real product
        // photography exists. Safe to remove this entry once every product has
        // real Supabase-hosted images.
        protocol: "https",
        hostname: "picsum.photos"
      }
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), payment=()"
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; media-src 'self'; connect-src 'self' https://*.supabase.co;"
          }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
