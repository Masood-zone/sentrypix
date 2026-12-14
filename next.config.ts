import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    return ["guide", "security", "algorithms", "about"].map((section) => ({
      source: `/${section}`,
      destination: `/learn/${section}`,
      permanent: true,
    }))
  },
}

export default nextConfig
