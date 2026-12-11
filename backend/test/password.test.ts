import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../src/modules/identity/domain/password.js';

describe('password credential', () => {
  it('never returns plaintext and verifies only the original password', async () => {
    const hash = await hashPassword('CorrectHorseBatteryStaple!9');
    expect(hash).not.toContain('CorrectHorseBatteryStaple!9');
    await expect(verifyPassword('CorrectHorseBatteryStaple!9', hash)).resolves.toBe(true);
    await expect(verifyPassword('incorrect-password', hash)).resolves.toBe(false);
  });

  it('fails closed for invalid hash encodings', async () => {
    await expect(verifyPassword('password', 'not-a-valid-hash')).resolves.toBe(false);
  });
});
