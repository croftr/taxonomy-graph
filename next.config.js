/** @type {import('next').NextConfig} */
const nextConfig = {
  // neo4j-driver is a native-ish server package; never bundle it for the client.
  serverExternalPackages: ['neo4j-driver'],
};

export default nextConfig;
