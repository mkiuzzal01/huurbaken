import { SecurityService } from './security.service';

describe('SecurityService', () => {
  let service: SecurityService;

  beforeEach(() => {
    service = new SecurityService();
  });

  it('hashes and verifies passwords correctly', async () => {
    const hash = await service.hashPassword('SecurePass123!');
    expect(hash).not.toBe('SecurePass123!');
    expect(await service.verifyPassword('SecurePass123!', hash)).toBe(true);
    expect(await service.verifyPassword('WrongPass', hash)).toBe(false);
  });

  it('produces deterministic SHA-256 token hashes', () => {
    const token = 'sample-refresh-token';
    const hashA = service.hashToken(token);
    const hashB = service.hashToken(token);
    expect(hashA).toBe(hashB);
    expect(hashA).toHaveLength(64);
    expect(hashA).not.toBe(token);
  });

  it('generates unique token identifiers', () => {
    const idA = service.generateTokenId();
    const idB = service.generateTokenId();
    expect(idA).not.toBe(idB);
  });
});
