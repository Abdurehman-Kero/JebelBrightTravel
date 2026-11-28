import { DEVELOPMENT_DATABASE_URL, validateEnv } from './env.js';

describe('validateEnv', () => {
  it('applies safe defaults for an empty environment', () => {
    const env = validateEnv({});
    expect(env.NODE_ENV).toBe('development');
    expect(env.HOST).toBe('127.0.0.1');
    expect(env.PORT).toBe(4000);
    expect(env.CORS_ORIGINS).toEqual(['http://localhost:3000']);
    expect(env.DATABASE_URL).toBe(DEVELOPMENT_DATABASE_URL);
  });

  it('coerces numbers and splits the origin list', () => {
    const env = validateEnv({
      PORT: '8080',
      CORS_ORIGINS: 'https://a.example, https://b.example ,',
    });
    expect(env.PORT).toBe(8080);
    expect(env.CORS_ORIGINS).toEqual(['https://a.example', 'https://b.example']);
  });

  it('rejects an invalid value with a readable message', () => {
    expect(() => validateEnv({ PORT: '99999' })).toThrow(/PORT/);
    expect(() => validateEnv({ NODE_ENV: 'staging' })).toThrow(/NODE_ENV/);
    expect(() => validateEnv({ DATABASE_URL: 'mysql://localhost/db' })).toThrow(/DATABASE_URL/);
  });

  it('refuses to run in production on the development database', () => {
    expect(() => validateEnv({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL must be set in production/);
    expect(() => validateEnv({ NODE_ENV: 'production', DATABASE_URL: DEVELOPMENT_DATABASE_URL })).toThrow(
      /DATABASE_URL/,
    );
    const env = validateEnv({ NODE_ENV: 'production', DATABASE_URL: 'postgresql://app:secret@db.internal:5432/jebel' });
    expect(env.DATABASE_URL).toBe('postgresql://app:secret@db.internal:5432/jebel');
  });
});
