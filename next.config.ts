import type { NextConfig } from "next";

import { getPostHogProjectToken } from "./src/shared/lib/env";

const postHogProjectToken = getPostHogProjectToken() ?? "";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: postHogProjectToken,
  },
  output: "standalone",
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
