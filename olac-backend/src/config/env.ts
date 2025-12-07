import dotenv from 'dotenv';

dotenv.config();

export interface Config {
  port: number;
  nodeEnv: string;
  suiRpcUrl: string;
  olacBackendPrivateKey: string;
}

function getConfig(): Config {
  const port = parseInt(process.env.PORT || '4000', 10);
  const nodeEnv = process.env.NODE_ENV || 'development';
  const suiRpcUrl = process.env.SUI_RPC_URL || 'https://fullnode.testnet.sui.io:443';
  const olacBackendPrivateKey = process.env.OLAC_BACKEND_PRIVATE_KEY || '';

  if (!olacBackendPrivateKey && nodeEnv === 'production') {
    throw new Error('OLAC_BACKEND_PRIVATE_KEY is required in production');
  }

  return {
    port,
    nodeEnv,
    suiRpcUrl,
    olacBackendPrivateKey,
  };
}

export const config = getConfig();

