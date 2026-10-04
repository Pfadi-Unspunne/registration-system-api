import 'dotenv/config';
import { Injectable } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly transporter: Transporter;

  constructor() {
    const host = process.env['SMTP_HOST'];
    const port = Number(process.env['SMTP_PORT']);
    const secure = process.env['SMTP_SECURE'] === 'true';
    const user = process.env['SMTP_USER'];
    const password = process.env['SMTP_PASSWORD'];

    if (!host || !Number.isInteger(port) || port <= 0) {
      throw new Error('SMTP_HOST and a valid SMTP_PORT are required');
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
      auth: user && password ? { user, pass: password } : undefined,
    });
  }

  async sendMail(
    emailAddr: string,
    subject: string,
    html: string,
    text: string,
  ): Promise<void> {
    const from = process.env['MAIL_FROM'];

    if (!from) {
      throw new Error('MAIL_FROM is required');
    }

    await this.transporter.sendMail({
      from,
      to: emailAddr,
      subject,
      html,
      text,
    });
  }
}
