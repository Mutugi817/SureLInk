import { environmentVariables } from "./env.js"

const { node_env } = environmentVariables; 
const isProduction =  node_env === 'production';

const {short_code, pass_key, callback_url} = environmentVariables;

const mpesaConfig = {
      baseUrl: isProduction ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke',
      authUrl: '/oauth/v1/generate?grant_type-client_credentials',
      stkUrl: '/mpesa/stkpush/v1/processrequest',
      shortCode: short_code,
      passkey: pass_key,
      callbackUrl: callback_url
}

export default mpesaConfig;