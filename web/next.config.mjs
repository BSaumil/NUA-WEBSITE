/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The interactive surfaces are the point of this app, so nothing here is
  // statically exportable in a way that would skip hydration. Left on the
  // default (server) output deliberately.
};

export default nextConfig;
