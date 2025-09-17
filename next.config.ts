import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
   experimental: {
    serverActions: {
      bodySizeLimit: '20mb', // Increase size limit for video uploads
      serverActionsTimeout: 120000,
    },
  },
  httpAgentOptions: {
    keepAlive: true,
  },
  staticPageGenerationTimeout: 120, // Increase timeout for video generation
};

export default nextConfig;
