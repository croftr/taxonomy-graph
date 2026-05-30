import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // neo4j-driver is a native-ish server package; never bundle it for the client.
  serverExternalPackages: ['neo4j-driver'],
  // A stray package-lock.json in C:\Users\rob makes Next misinfer the workspace
  // root. Pin it to this project so tracing/page-data collection works.
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
