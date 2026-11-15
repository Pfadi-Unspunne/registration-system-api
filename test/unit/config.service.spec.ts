import { ConfigService } from '../../src/config/config.service';

describe('ConfigService', () => {
  const originalEnv = process.env;
  let config: ConfigService;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      DATABASE_URL: 'mysql://database',
      SHADOW_DATABASE_URL: 'mysql://shadow',
      SMTP_HOST: 'mailpit',
      SMTP_PORT: '1025',
      SMTP_SECURE: 'true',
      SMTP_USER: 'user',
      SMTP_PASSWORD: 'password',
      MAIL_FROM: 'from@example.com',
      MAIL_SUBJECT: 'Subject',
      MAIL_TEXT: 'Text',
      REGISTRATION_BASE_URL: 'https://example.com/register',
      JWT_SECRET: 'secret',
      JWT_EXPIRES_IN_SECONDS: '3600',
      PORT: '4000',
    };
    config = new ConfigService();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('reads and parses configured values', () => {
    expect(config.databaseUrl).toBe('mysql://database');
    expect(config.shadowDatabaseUrl).toBe('mysql://shadow');
    expect(config.smtpHost).toBe('mailpit');
    expect(config.smtpPort).toBe(1025);
    expect(config.smtpSecure).toBe(true);
    expect(config.smtpUser).toBe('user');
    expect(config.smtpPassword).toBe('password');
    expect(config.mailFrom).toBe('from@example.com');
    expect(config.mailSubject).toBe('Subject');
    expect(config.mailText).toBe('Text');
    expect(config.registrationBaseUrl).toBe('https://example.com/register');
    expect(config.jwtSecret).toBe('secret');
    expect(config.jwtExpiresInSeconds).toBe(3600);
    expect(config.port).toBe(4000);
  });

  it('uses defaults for optional values', () => {
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASSWORD;
    delete process.env.MAIL_TEXT;
    delete process.env.MAIL_SUBJECT;
    delete process.env.PORT;

    expect(config.smtpUser).toBeUndefined();
    expect(config.smtpPassword).toBeUndefined();
    expect(config.mailText).toBeUndefined();
    expect(config.mailSubject).toBe('Neue Aktivität');
    expect(config.port).toBe(3000);
  });

  it.each([
    ['DATABASE_URL', () => config.databaseUrl],
    ['SMTP_HOST', () => config.smtpHost],
    ['MAIL_FROM', () => config.mailFrom],
    ['JWT_SECRET', () => config.jwtSecret],
  ])('requires %s', (name, getter) => {
    delete process.env[name];
    expect(getter).toThrow(`${name} is required`);
  });

  it.each(['0', '-1', 'not-a-number', '1.5'])(
    'rejects invalid SMTP_PORT value %s',
    (value) => {
      process.env.SMTP_PORT = value;
      expect(() => config.smtpPort).toThrow(
        'SMTP_PORT must be a positive integer',
      );
    },
  );

  it.each(['0', '-1', 'not-a-number', '1.5'])(
    'rejects invalid JWT_EXPIRES_IN_SECONDS value %s',
    (value) => {
      process.env.JWT_EXPIRES_IN_SECONDS = value;
      expect(() => config.jwtExpiresInSeconds).toThrow(
        'JWT_EXPIRES_IN_SECONDS must be a positive integer',
      );
    },
  );
});
