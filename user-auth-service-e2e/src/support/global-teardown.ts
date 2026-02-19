import { killPort } from '@nx/node/utils';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

config();

module.exports = async function () {
  // Put clean up logic here (e.g. stopping services, docker-compose, etc.).
  // Hint: `globalThis` is shared between setup and teardown.
  const configService = new ConfigService();
  const port = configService.get<number>('PORT', 3000);
  await killPort(port);
  console.log(globalThis.__TEARDOWN_MESSAGE__);
};
