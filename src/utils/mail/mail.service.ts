import { Injectable } from '@nestjs/common';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import nodemailer, { type Transporter } from 'nodemailer';
import { ConfigService } from '../../config/config.service';

@Injectable()
export class MailService {
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: configService.smtpHost,
      port: configService.smtpPort,
      secure: configService.smtpSecure,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
      auth:
        configService.smtpUser && configService.smtpPassword
          ? {
              user: configService.smtpUser,
              pass: configService.smtpPassword,
            }
          : undefined,
    });
  }

  async sendMail(
    emailAddr: string,
    subject: string,
    html: string,
    text: string,
  ): Promise<void> {
    await this.transporter.sendMail({
      from: this.configService.mailFrom,
      to: emailAddr,
      subject,
      html,
      text,
    });
  }

  async renderTemplate(
    fileName: string,
    values: Record<string, string>,
  ): Promise<string> {
    let template = await readFile(await this.findTemplate(fileName), 'utf8');

    for (const [placeholder, value] of Object.entries(values)) {
      template = template.replace(
        new RegExp(`{{${placeholder}}}`, 'g'),
        escapeHtml(value).replace(/\n/g, '<br>'),
      );
    }

    return template;
  }

  private async findTemplate(fileName: string): Promise<string> {
    const candidates = [
      join(__dirname, 'templates', fileName),
      join(process.cwd(), 'src/utils/mail/templates', fileName),
      join(process.cwd(), 'dist/utils/mail/templates', fileName),
      join(process.cwd(), 'dist/src/utils/mail/templates', fileName),
    ];

    for (const candidate of candidates) {
      try {
        await access(candidate);
        return candidate;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
          throw error;
        }
      }
    }

    throw new Error(`Email template "${fileName}" was not found`);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
