/** @type {import('next').NextConfig} */
const nextConfig = {
  // Like v0: a type error doesn't stop the build (the page still works); syntax and import errors still do.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
};

export default nextConfig;
