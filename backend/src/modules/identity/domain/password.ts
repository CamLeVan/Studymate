import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const keyLength = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = (await scrypt(password, salt, keyLength)) as Buffer;
  return `scrypt$${salt.toString('base64url')}$${derivedKey.toString('base64url')}`;
}

export async function verifyPassword(password: string, encodedHash: string): Promise<boolean> {
  const [algorithm, saltValue, hashValue, ...rest] = encodedHash.split('$');
  if (algorithm !== 'scrypt' || !saltValue || !hashValue || rest.length > 0) return false;

  try {
    const salt = Buffer.from(saltValue, 'base64url');
    const expected = Buffer.from(hashValue, 'base64url');
    if (expected.length !== keyLength) return false;
    const actual = (await scrypt(password, salt, keyLength)) as Buffer;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
