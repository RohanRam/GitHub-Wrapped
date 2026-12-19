import crypto from 'node:crypto';
import { env } from '../config/env.js';

function keyBytes() {
  const raw = Buffer.from(env.TOKEN_ENCRYPTION_KEY, 'base64');
  if (raw.length === 32) return raw;
  const utf8 = Buffer.from(env.TOKEN_ENCRYPTION_KEY, 'utf8');
  if (utf8.length === 32) return utf8;
  throw new Error('TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key or exactly 32 UTF-8 bytes.');
}
export function encrypt(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyBytes(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, ciphertext].map(part => part.toString('base64')).join('.');
}
export function decrypt(payload) {
  const [ivText, tagText, cipherText] = payload.split('.');
  if (!ivText || !tagText || !cipherText) throw new Error('Invalid encrypted token payload.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', keyBytes(), Buffer.from(ivText, 'base64'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(cipherText, 'base64')), decipher.final()]).toString('utf8');
}
