import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Masque le badge « N » de Next.js en mode développement :
  // il n'apparaît de toute façon jamais en production.
  devIndicators: false,
};

export default nextConfig;
