//@ts-check

const { composePlugins, withNx } = require('@nx/next');
const createNextIntlPlugin = require('next-intl/plugin');
const path = require('path');

const withNextIntl = createNextIntlPlugin('./next-intl.config.ts');

/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
  // Use this to set Nx-specific options
  // See: https://nx.dev/recipes/next/next-config-setup
  nx: {},
  // Transpile shared package for Next.js 16 compatibility
  transpilePackages: ['@shop/shared', 'next-intl'],
  webpack: (config, { isServer, webpack }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@shop/shared': path.resolve(__dirname, '../shared/src/index.ts'),
    };

    // Exclude Node.js modules from client bundle
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false,
        'nestjs-i18n': false, // Exclude nestjs-i18n from client bundle
        '@nestjs/swagger': false, // Exclude @nestjs/swagger from client bundle
        '@nestjs/microservices': false, // Exclude @nestjs/microservices from client bundle
        '@grpc/grpc-js': false, // Exclude gRPC from client bundle
        '@grpc/proto-loader': false, // Exclude gRPC proto loader from client bundle
      };
      
      // Ignore NestJS modules completely in client bundle
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^(nestjs-i18n|@nestjs\/swagger|@nestjs\/microservices|@grpc\/grpc-js|@grpc\/proto-loader)$/,
        })
      );
    }

    return config;
  },
};

const plugins = [
  // Add more Next.js plugins to this list if needed.
  withNextIntl,
  withNx,
];

module.exports = composePlugins(...plugins)(nextConfig);
