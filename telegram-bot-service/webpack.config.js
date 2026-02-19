const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { join, resolve } = require('path');
const webpack = require('webpack');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

module.exports = {
  output: {
    path: join(__dirname, '../dist/telegram-bot-service'),
    ...(process.env.NODE_ENV !== 'production' && {
      devtoolModuleFilenameTemplate: '[absolute-resource-path]',
    }),
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
    alias: {
      '@shop/shared': resolve(__dirname, '../shared/src/index.ts'),
      '@shop/shared/server-index': resolve(__dirname, '../shared/src/server-index.ts'),
    },
    plugins: [
      new TsconfigPathsPlugin({
        configFile: join(__dirname, './tsconfig.app.json'),
        baseUrl: resolve(__dirname, '../..'),
      }),
    ],
  },
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ['./src/assets'],
      optimization: false,
      outputHashing: 'none',
      generatePackageJson: true,
      sourceMaps: true,
      exclude: ['**/*.spec.ts', '**/*.test.ts', '**/__tests__/**'],
    }),
    // Use NormalModuleReplacementPlugin as fallback for module resolution
    new webpack.NormalModuleReplacementPlugin(
      /^@shop\/shared$/,
      resolve(__dirname, '../shared/src/index.ts')
    ),
    new webpack.NormalModuleReplacementPlugin(
      /^@shop\/shared\/server-index$/,
      resolve(__dirname, '../shared/src/server-index.ts')
    ),
  ],
};

