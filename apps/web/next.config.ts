import type { NextConfig } from "next";

const config: NextConfig = {
  // Shared TypeScript packages in the monorepo are compiled by Next.
  transpilePackages: ["@alo/brand", "@alo/catalogue", "@alo/sync", "@alo/readalong"],
};

export default config;
