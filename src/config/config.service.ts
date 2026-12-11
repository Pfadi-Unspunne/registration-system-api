import { Injectable } from '@nestjs/common';
import 'dotenv/config';

@Injectable()
export class ConfigService {
  get databaseUrl(): string {
    return this.required('DATABASE_URL');
  }

  get shadowDatabaseUrl(): string {
    return this.required('SHADOW_DATABASE_URL');
  }

  get smtpHost(): string {
    return this.required('SMTP_HOST');
  }

  get smtpPort(): number {
    const port = Number(this.required('SMTP_PORT'));

    if (!Number.isInteger(port) || port <= 0) {
      throw new Error('SMTP_PORT must be a positive integer');
    }

    return port;
  }

  get smtpSecure(): boolean {
    return process.env['SMTP_SECURE'] === 'true';
  }

  get smtpUser(): string | undefined {
    return process.env['SMTP_USER'] || undefined;
  }

  get smtpPassword(): string | undefined {
    return process.env['SMTP_PASSWORD'] || undefined;
  }

  get mailFrom(): string {
    return this.required('MAIL_FROM');
  }

  get mailSubject(): string {
    return process.env['MAIL_SUBJECT'] ?? 'Neue Aktivität';
  }

  get mailText(): string | undefined {
    return process.env['MAIL_TEXT'] || undefined;
  }

  get registrationBaseUrl(): string {
    return this.required('REGISTRATION_BASE_URL');
  }

  get jwtSecret(): string {
    return this.required('JWT_SECRET');
  }

  get registrationJwtSecret(): string {
    return this.required('REGISTRATION_JWT_SECRET');
  }

  get jwtExpiresInSeconds(): number {
    const expiresIn = Number(this.required('JWT_EXPIRES_IN_SECONDS'));

    if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
      throw new Error('JWT_EXPIRES_IN_SECONDS must be a positive integer');
    }

    return expiresIn;
  }

  get signupBaseUrl(): string {
    return this.required('SIGNUP_BASE_URL');
  }

  get signupTokenExpiresInSeconds(): number {
    const expiresIn = Number(
      process.env['SIGNUP_TOKEN_EXPIRES_IN_SECONDS'] ?? 7 * 24 * 60 * 60,
    );

    if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
      throw new Error(
        'SIGNUP_TOKEN_EXPIRES_IN_SECONDS must be a positive integer',
      );
    }

    return expiresIn;
  }

  get port(): number {
    const port = Number(process.env['PORT'] ?? 3000);

    if (!Number.isInteger(port) || port <= 0) {
      throw new Error('PORT must be a positive integer');
    }

    return port;
  }

  get frontendUrl(): string {
    return process.env['FRONTEND_URL'] ?? 'https://registration.unspunne.ch';
  }

  private required(name: string): string {
    const value = process.env[name];

    if (!value) {
      throw new Error(`${name} is required`);
    }

    return value;
  }
}
