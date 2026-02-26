import { config } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config({path: path.join(__dirname, '../.env')});

function requiredEnv(key) {
      const value = process.env[key]

      console.log(value);

      if(!value) {
            throw new Error(`MISSING CONFIG: Environment variable "${key} is required.`)
      }

      return value;
}

export const environmentVariables = {
      node_env: process.env.NODE_ENV || 'development',
      port: parseInt(process.env.PORT, 10) || 3000,
      db_uri: requiredEnv("MONGO_URI"),
      router_host: requiredEnv("MIKROTIK_HOST"),
      router_user: requiredEnv("MIKROTIK_USER"),
      router_password: requiredEnv("MIKROTIK_PASSWORD"),
      frontend_url: requiredEnv('FRONTEND_URL'),
      access_token_secret: requiredEnv('ACCESS_TOKEN_SECRET'),
      refresh_token_secret: requiredEnv('REFRESH_TOKEN_SECRET'),
      consumer_key: requiredEnv('MPESA_CONSUMER_KEY'),
      consumer_secret: requiredEnv('MPESA_CONSUMER_SECRET'),
      pass_key: requiredEnv('MPESA_PASSKEY'),
      callback_url: requiredEnv('MPESA_CALLBACK_URL'),
      short_code: requiredEnv('MPESA_TILL_NUMBER')
}
