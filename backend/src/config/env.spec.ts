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
    const env = validateEnv({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://app:secret@db.internal:5432/jebel',
      STAFF_PORTAL_URL: 'https://staff.example.com',
      STORAGE_ROOT: '/var/lib/jebel',
    });
    expect(env.DATABASE_URL).toBe('postgresql://app:secret@db.internal:5432/jebel');
  });

  describe('staff sign-in settings', () => {
    const production = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://app:secret@db.internal:5432/jebel' };

    it('defaults to the Staff Portal on port 3100 and a Secure cookie', () => {
      const env = validateEnv({});
      expect(env.STAFF_ORIGINS).toEqual(['http://localhost:3100']);
      expect(env.AUTH_COOKIE_SECURE).toBe(true);
    });

    it('defaults the portal address for invitation links, trims a trailing slash, and sends no email without SMTP_URL', () => {
      const env = validateEnv({});
      expect(env.STAFF_PORTAL_URL).toBe('http://localhost:3100');
      expect(env.SMTP_URL).toBeUndefined();
      expect(validateEnv({ STAFF_PORTAL_URL: 'https://staff.example.com/' }).STAFF_PORTAL_URL).toBe('https://staff.example.com');
      expect(() => validateEnv({ STAFF_PORTAL_URL: 'not a url' })).toThrow(/STAFF_PORTAL_URL/);
      expect(validateEnv({ SMTP_URL: 'smtp://user:pass@smtp.example.com:587' }).SMTP_URL).toContain('smtp.example.com');
    });

    it('refuses production with invitation links that would point at localhost', () => {
      expect(() => validateEnv(production)).toThrow(/STAFF_PORTAL_URL must be set in production/);
    });

    it('refuses production with an insecure cookie, and needs no encryption key (there are no authenticator secrets to seal)', () => {
      const ready = { ...production, STAFF_PORTAL_URL: 'https://staff.example.com', STORAGE_ROOT: '/var/lib/jebel' };
      expect(validateEnv(ready).AUTH_COOKIE_SECURE).toBe(true);
      expect(() => validateEnv({ ...ready, AUTH_COOKIE_SECURE: 'false' })).toThrow(/AUTH_COOKIE_SECURE/);
      expect(validateEnv({ AUTH_ENCRYPTION_KEYS: 'left-over-setting' })).not.toHaveProperty('AUTH_ENCRYPTION_KEYS');
    });

    it('keeps uploaded photos in a folder in development, and in production needs a persistent folder or a bucket', () => {
      expect(validateEnv({}).STORAGE_DRIVER).toBe('local');
      expect(validateEnv({}).STORAGE_ROOT).toBeUndefined();
      const ready = { ...production, STAFF_PORTAL_URL: 'https://staff.example.com' };
      expect(() => validateEnv(ready)).toThrow(/STORAGE_ROOT/);
      expect(validateEnv({ ...ready, STORAGE_ROOT: '/var/lib/jebel' }).STORAGE_ROOT).toBe('/var/lib/jebel');
      expect(() => validateEnv({ ...ready, STORAGE_DRIVER: 's3' })).toThrow(/S3_BUCKET/);
      const s3 = { ...ready, STORAGE_DRIVER: 's3', S3_BUCKET: 'jebel-photos', S3_REGION: 'auto', S3_ENDPOINT: 'https://acct.r2.cloudflarestorage.com' };
      // Customers' documents never share the public bucket.
      expect(() => validateEnv(s3)).toThrow(/S3_PRIVATE_BUCKET/);
      expect(() => validateEnv({ ...s3, S3_PRIVATE_BUCKET: 'jebel-photos' })).toThrow(/S3_PRIVATE_BUCKET/);
      expect(validateEnv({ ...s3, S3_PRIVATE_BUCKET: 'jebel-documents' }).S3_BUCKET).toBe('jebel-photos');
    });

    it('takes the region and address of Neon Object Storage from its AWS-standard variables', () => {
      const neon = { ...production, STAFF_PORTAL_URL: 'https://staff.example.com', STORAGE_DRIVER: 's3', S3_BUCKET: 'photos', S3_PRIVATE_BUCKET: 'documents', AWS_REGION: 'us-east-2', AWS_ENDPOINT_URL_S3: 'https://storage.example.neon.tech' };
      const env = validateEnv(neon);
      expect(env.S3_REGION).toBe('us-east-2');
      expect(env.S3_ENDPOINT).toBe('https://storage.example.neon.tech');
      // an explicit S3_* value wins
      expect(validateEnv({ ...neon, S3_REGION: 'auto' }).S3_REGION).toBe('auto');
    });

    it('knows where the website is, and keeps its refresh secret optional but long', () => {
      expect(validateEnv({}).FRONTEND_URL).toBe('http://localhost:3000');
      expect(validateEnv({ FRONTEND_URL: 'https://jebelbrighttravel.com/' }).FRONTEND_URL).toBe('https://jebelbrighttravel.com');
      expect(validateEnv({}).REVALIDATE_SECRET).toBeUndefined();
      expect(() => validateEnv({ REVALIDATE_SECRET: 'short' })).toThrow(/REVALIDATE_SECRET/);
    });
  });
});
