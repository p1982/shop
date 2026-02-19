import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

config();

module.exports = async function () {
  // Configure axios for tests to use.
  const configService = new ConfigService();
  const host = configService.get<string>('HOST', 'localhost');
  const port = configService.get<string>('PORT', '4200');
  axios.defaults.baseURL = `http://${host}:${port}`;
};
