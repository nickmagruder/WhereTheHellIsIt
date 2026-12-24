import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { validateEnv } from './env';

const validEnv = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/wthi',
  COGNITO_USER_POOL_ID: 'us-east-1_example',
  COGNITO_CLIENT_ID_WEB: 'web-client',
  COGNITO_CLIENT_ID_MOBILE: 'mobile-client',
  APPSYNC_ENDPOINT: 'https://example.com/graphql',
  APPSYNC_REGION: 'us-east-1',
  S3_PHOTOS_BUCKET: 'photos',
  S3_THUMBNAILS_BUCKET: 'thumbnails',
  CLOUDFRONT_DOMAIN: 'cdn.example.com',
  CLOUDFRONT_KEY_PAIR_ID: 'key-pair',
  CLOUDFRONT_PRIVATE_KEY_SECRET_ARN: 'secret-arn',
};

describe('validateEnv', () => {
  beforeEach(() => {
    for (const [name, value] of Object.entries(validEnv)) vi.stubEnv(name, value);
    vi.stubEnv('AWS_REGION', undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns the validated variables and applies defaults', () => {
    expect(validateEnv()).toMatchObject({ ...validEnv, AWS_REGION: 'us-east-1' });
  });

  it('lists every invalid variable by name in the error', () => {
    vi.stubEnv('DATABASE_URL', 'not-a-url');
    vi.stubEnv('S3_PHOTOS_BUCKET', '');

    expect(() => validateEnv()).toThrow(
      'Invalid environment configuration:\n' +
        '  DATABASE_URL: DATABASE_URL must be a valid PostgreSQL connection URL\n' +
        '  S3_PHOTOS_BUCKET: S3_PHOTOS_BUCKET is required',
    );
  });

  it('names a variable that is not set at all', () => {
    vi.stubEnv('COGNITO_USER_POOL_ID', undefined);

    expect(() => validateEnv()).toThrow(/^ {2}COGNITO_USER_POOL_ID: .+/m);
  });
});
