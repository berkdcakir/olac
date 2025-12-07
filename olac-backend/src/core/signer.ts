import { config } from '../config/env';
import { createHash } from 'crypto';

/**
 * OLAC backend tarafından üretilen imza
 * Şimdilik deterministic pseudo imza (hash-based)
 * İleride gerçek cryptographic signature implement edilecek
 */
export function signProjectRegistration(
  projectId: string,
  planLevel: number,
  ownerAddress: string
): string {
  // TODO: Gerçek imzalama ileride yapılacak
  // Şimdilik deterministic hash-based pseudo imza
  
  const message = `${projectId}:${planLevel}:${ownerAddress}:${config.olacBackendPrivateKey}`;
  const hash = createHash('sha256').update(message).digest('hex');
  
  // Base64 encode edilmiş hash döndür (signature format'ına benzer)
  return Buffer.from(hash).toString('base64');
}

/**
 * İmza doğrulama fonksiyonu (ileride kullanılabilir)
 */
export function verifyProjectRegistrationSignature(
  projectId: string,
  planLevel: number,
  ownerAddress: string,
  signature: string
): boolean {
  const expectedSignature = signProjectRegistration(projectId, planLevel, ownerAddress);
  return expectedSignature === signature;
}

