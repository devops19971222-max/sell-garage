import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/admin/footing_labor",
        destination: "/backoffice/master/footing-labor",
        permanent: true,
      },
      {
        source: "/admin/login",
        destination: "/backoffice/login",
        permanent: false,
      },
      {
        source: "/admin",
        destination: "/backoffice",
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: "/backoffice/master/:path*",
        permanent: false,
      },
      {
        source: "/configurator",
        destination: "/backoffice/logic-test/configurator",
        permanent: false,
      },
      {
        source: "/material",
        destination: "/backoffice/logic-test/material",
        permanent: false,
      },
      {
        source: "/labor",
        destination: "/backoffice/logic-test/labor",
        permanent: false,
      },
      {
        source: "/footings",
        destination: "/backoffice/logic-test/footings",
        permanent: false,
      },
      {
        source: "/equipment",
        destination: "/backoffice/logic-test/equipment",
        permanent: false,
      },
      {
        source: "/backoffice/quotes",
        destination: "/backoffice/logic-test/quotes",
        permanent: false,
      },
      {
        source: "/backoffice/quotes/:path*",
        destination: "/backoffice/logic-test/quotes/:path*",
        permanent: false,
      },
      {
        source: "/backoffice/material",
        destination: "/backoffice/logic-test/material",
        permanent: false,
      },
      {
        source: "/backoffice/labor",
        destination: "/backoffice/logic-test/labor",
        permanent: false,
      },
      {
        source: "/backoffice/footings",
        destination: "/backoffice/logic-test/footings",
        permanent: false,
      },
      {
        source: "/backoffice/equipment",
        destination: "/backoffice/logic-test/equipment",
        permanent: false,
      },
      {
        source: "/backoffice/configurator",
        destination: "/backoffice/logic-test/configurator",
        permanent: false,
      },
      {
        source: "/backoffice/material-data",
        destination: "/backoffice/master",
        permanent: false,
      },
      {
        source: "/api/admin/login",
        destination: "/api/backoffice/login",
        permanent: false,
      },
      {
        source: "/api/admin/logout",
        destination: "/api/backoffice/logout",
        permanent: false,
      },
      {
        source: "/api/admin/:path*",
        destination: "/api/backoffice/master/:path*",
        permanent: false,
      },
      {
        source: "/api/quotes/:path*",
        destination: "/api/backoffice/quotes/:path*",
        permanent: false,
      },
      {
        source: "/api/quotes",
        destination: "/api/backoffice/quotes",
        permanent: false,
      },
      {
        source: "/api/quote/calculate",
        destination: "/api/backoffice/calculate/quote",
        permanent: false,
      },
      {
        source: "/api/material/calculate",
        destination: "/api/backoffice/calculate/material",
        permanent: false,
      },
      {
        source: "/api/labor/calculate",
        destination: "/api/backoffice/calculate/labor",
        permanent: false,
      },
      {
        source: "/api/footings/calculate",
        destination: "/api/backoffice/calculate/footings",
        permanent: false,
      },
      {
        source: "/api/equipment/calculate",
        destination: "/api/backoffice/calculate/equipment",
        permanent: false,
      },
    ];
  },
  outputFileTracingIncludes: {
    "/api/**/*": [
      "./node_modules/.prisma/client/**/*",
      "./src/data/Sign_Doc.docx",
    ],
    "/*": ["./node_modules/.prisma/client/**/*", "./src/data/Sign_Doc.docx"],
  },
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  webpack: (config, { dev }) => {
    if (dev) {
      // Avoid stale/missing chunk refs on Windows (EBUSY cache locks).
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
