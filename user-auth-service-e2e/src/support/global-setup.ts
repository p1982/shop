import { waitForPortOpen } from '@nx/node/utils';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

config();

/* eslint-disable */
var __TEARDOWN_MESSAGE__: string;

module.exports = async function () {
  // Start services that that the app needs to run (e.g. database, docker-compose, etc.).
  console.log('\nSetting up...\n');

  const configService = new ConfigService();
  const host = configService.get<string>('HOST', 'localhost');
  const port = configService.get<number>('PORT', 3000);
  await waitForPortOpen(port, { host });

  // Hint: Use `globalThis` to pass variables to global teardown.
  globalThis.__TEARDOWN_MESSAGE__ = '\nTearing down...\n';
};
