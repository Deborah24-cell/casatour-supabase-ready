import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // La communauté est la page d'accueil de CasaTour.
        source: "/",
        destination: "/communaute",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
