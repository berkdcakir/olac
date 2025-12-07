import { SuiClient } from '@mysten/sui.js/client';
import { config } from '../config/env';

let suiClient: SuiClient | null = null;

export function getSuiClient(): SuiClient {
  if (!suiClient) {
    suiClient = new SuiClient({
      url: config.suiRpcUrl,
    });
  }
  return suiClient;
}

